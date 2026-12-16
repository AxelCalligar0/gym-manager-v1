import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Navbar from './components/Navbar';
import StatCards from './components/StatCards';
import MemberTable from './components/MemberTable';
import NewPaymentModal from './components/NewPaymentModal';
import NewMemberModal from './components/NewMemberModal';
import EditMemberModal from './components/EditMemberModal';
import PaymentHistoryModal from './components/PaymentHistoryModal';
import ActivitiesModal from './components/ActivitiesModal';
import ReceiptModal from './components/ReceiptModal';
import { formatDateDisplay } from './utils/formatters';

export default function App() {
  const [members, setMembers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Filters
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [activityFilter, setActivityFilter] = useState('ALL');
  const [methodFilter, setMethodFilter] = useState('ALL');

  // Modals
  const [isNewMemberOpen, setIsNewMemberOpen] = useState(false);
  const [isNewPaymentOpen, setIsNewPaymentOpen] = useState(false);
  const [preselectedMember, setPreselectedMember] = useState(null);

  const [isEditMemberOpen, setIsEditMemberOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historyMember, setHistoryMember] = useState(null);

  const [isActivitiesOpen, setIsActivitiesOpen] = useState(false);

  const [isReceiptOpen, setIsReceiptOpen] = useState(false);
  const [receiptPayment, setReceiptPayment] = useState(null);
  const [receiptMember, setReceiptMember] = useState(null);

  // Fetch data
  const fetchData = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const [membersRes, activitiesRes, statsRes] = await Promise.all([
        fetch('/api/members'),
        fetch('/api/activities'),
        fetch('/api/stats')
      ]);

      if (membersRes.ok) {
        const membersData = await membersRes.json();
        setMembers(membersData);
      }

      if (activitiesRes.ok) {
        const activitiesData = await activitiesRes.json();
        setActivities(activitiesData);
      }

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (err) {
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Handlers
  const handleOpenNewPayment = (member = null) => {
    setPreselectedMember(member);
    setIsNewPaymentOpen(true);
  };

  const handleOpenEditMember = (member) => {
    setEditingMember(member);
    setIsEditMemberOpen(true);
  };

  const handleOpenHistory = (member) => {
    setHistoryMember(member);
    setIsHistoryOpen(true);
  };

  const handleOpenReceipt = (payment, member) => {
    setReceiptPayment(payment);
    setReceiptMember(member);
    setIsReceiptOpen(true);
  };

  const handleDeleteMember = async (member) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar al socio "${member.name}" y todo su historial de pagos?`)) {
      return;
    }

    try {
      const res = await fetch(`/api/members/${member.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar el socio');
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handlePaymentSuccess = (payment) => {
    fetchData();
    // Ofrecer recibo digital
    const member = members.find((m) => m.id === payment.member_id) || preselectedMember;
    handleOpenReceipt(payment, member);
  };

  // Exportar a CSV
  const handleExportCSV = () => {
    if (members.length === 0) {
      alert('No hay socios para exportar');
      return;
    }

    const headers = [
      'Nombre',
      'DNI',
      'Teléfono',
      'Email',
      'Actividad/Cuota',
      'Monto Abonado',
      'Medio de Pago',
      'Fecha Pago',
      'Fecha Vencimiento',
      'Estado Vigencia',
      'Días Restantes/Vencidos'
    ];

    const rows = filteredMembers.map((m) => [
      `"${m.name || ''}"`,
      `"${m.dni || ''}"`,
      `"${m.phone || ''}"`,
      `"${m.email || ''}"`,
      `"${m.latest_payment?.activity_name || 'Sin Actividad'}"`,
      m.latest_payment?.amount || 0,
      `"${m.latest_payment?.payment_method || '-'}"`,
      m.latest_payment?.payment_date ? formatDateDisplay(m.latest_payment.payment_date) : '-',
      m.latest_payment?.due_date ? formatDateDisplay(m.latest_payment.due_date) : '-',
      `"${m.status_label || m.status}"`,
      m.days_diff !== null ? m.days_diff : '-'
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `socios_gym_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filtered members list
  const filteredMembers = useMemo(() => {
    return members.filter((member) => {
      // Status filter: si se filtra por NO_VIGENTE se incluyen tanto los vencidos como los que no tienen cuota
      if (statusFilter === 'NO_VIGENTE') {
        if (member.status !== 'NO_VIGENTE' && member.status !== 'SIN_CUOTA') {
          return false;
        }
      } else if (statusFilter !== 'ALL' && member.status !== statusFilter) {
        return false;
      }

      // Search query (name, dni, phone)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchName = member.name?.toLowerCase().includes(query);
        const matchDni = member.dni?.toLowerCase().includes(query);
        const matchPhone = member.phone?.toLowerCase().includes(query);
        if (!matchName && !matchDni && !matchPhone) return false;
      }

      // Activity filter
      if (activityFilter !== 'ALL') {
        if (!member.latest_payment || member.latest_payment.activity_id.toString() !== activityFilter.toString()) {
          return false;
        }
      }

      // Payment method filter
      if (methodFilter !== 'ALL') {
        if (!member.latest_payment || member.latest_payment.payment_method !== methodFilter) {
          return false;
        }
      }

      return true;
    });
  }, [members, statusFilter, searchQuery, activityFilter, methodFilter]);

  return (
    <div className="min-h-dvh bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Top Navigation */}
      <Navbar
        onOpenNewMember={() => setIsNewMemberOpen(true)}
        onOpenNewPayment={() => handleOpenNewPayment(null)}
        onOpenActivities={() => setIsActivitiesOpen(true)}
        onRefresh={fetchData}
        onExportCSV={handleExportCSV}
        isRefreshing={isRefreshing}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
        
        {/* Metric Cards & Filter Shortcuts */}
        <StatCards
          stats={stats}
          activeFilter={statusFilter}
          onFilterChange={(newFilter) => setStatusFilter(newFilter)}
        />

        {/* Core Member Tracking Table */}
        <MemberTable
          members={filteredMembers}
          allMembers={members}
          activities={activities}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          activityFilter={activityFilter}
          setActivityFilter={setActivityFilter}
          methodFilter={methodFilter}
          setMethodFilter={setMethodFilter}
          onRenewPayment={handleOpenNewPayment}
          onViewHistory={handleOpenHistory}
          onEditMember={handleOpenEditMember}
          onDeleteMember={handleDeleteMember}
        />

      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 bg-zinc-950/80 px-4 py-4 safe-bottom text-center text-[11px] sm:text-xs text-zinc-500">
        Musashi &bull; Gestión Inteligente de Cuotas de Gimnasio &bull; Períodos Mensuales &bull; Base de Datos SQLite Integrada
      </footer>

      {/* Modals */}
      <NewMemberModal
        isOpen={isNewMemberOpen}
        onClose={() => setIsNewMemberOpen(false)}
        activities={activities}
        onMemberCreated={fetchData}
      />

      <NewPaymentModal
        isOpen={isNewPaymentOpen}
        onClose={() => {
          setIsNewPaymentOpen(false);
          setPreselectedMember(null);
        }}
        members={members}
        activities={activities}
        preselectedMember={preselectedMember}
        onPaymentSuccess={handlePaymentSuccess}
      />

      <EditMemberModal
        isOpen={isEditMemberOpen}
        onClose={() => {
          setIsEditMemberOpen(false);
          setEditingMember(null);
        }}
        member={editingMember}
        onMemberUpdated={fetchData}
      />

      <PaymentHistoryModal
        isOpen={isHistoryOpen}
        onClose={() => {
          setIsHistoryOpen(false);
          setHistoryMember(null);
        }}
        member={historyMember}
        onSelectReceipt={(p, m) => handleOpenReceipt(p, m)}
        onPaymentDeleted={fetchData}
      />

      <ActivitiesModal
        isOpen={isActivitiesOpen}
        onClose={() => setIsActivitiesOpen(false)}
        activities={activities}
        onActivityChanged={fetchData}
      />

      <ReceiptModal
        isOpen={isReceiptOpen}
        onClose={() => {
          setIsReceiptOpen(false);
          setReceiptPayment(null);
          setReceiptMember(null);
        }}
        payment={receiptPayment}
        member={receiptMember}
      />

    </div>
  );
}
