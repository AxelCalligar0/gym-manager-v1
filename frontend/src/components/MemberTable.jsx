import React from 'react';
import { Search, Phone, MessageSquare, RefreshCw, History, Edit, Trash2, Calendar, AlertCircle } from 'lucide-react';
import StatusBadge from './StatusBadge';
import PaymentMethodBadge from './PaymentMethodBadge';
import { formatCurrency, formatDateDisplay } from '../utils/formatters';
import { openWhatsAppChat } from '../utils/whatsapp';

export default function MemberTable({
  members,
  allMembers,
  activities,
  statusFilter,
  setStatusFilter,
  searchQuery,
  setSearchQuery,
  activityFilter,
  setActivityFilter,
  methodFilter,
  setMethodFilter,
  onRenewPayment,
  onViewHistory,
  onEditMember,
  onDeleteMember
}) {
  const paymentMethods = [
    'Efectivo',
    'Transferencia Bancaria',
    'Tarjeta de Débito',
    'Tarjeta de Crédito',
    'Mercado Pago'
  ];

  const countSource = allMembers || members;
  const countTodos = countSource.length;
  const countVigentes = countSource.filter(m => m.status === 'VIGENTE').length;
  const countPorVencer = countSource.filter(m => m.status === 'POR_VENCER').length;
  const countNoVigentes = countSource.filter(m => m.status === 'NO_VIGENTE' || m.status === 'SIN_CUOTA').length;

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-none overflow-hidden">
      {/* Search and Filters Header */}
      <div className="p-3 sm:p-5 border-b border-zinc-800 space-y-3 sm:space-y-4">
        
        {/* Top row: Status Tabs (2x2 grid on mobile, inline flex on tablet/desktop) */}
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-none text-[11px] sm:text-xs font-bold tracking-wider transition-colors text-center whitespace-nowrap ${
              statusFilter === 'ALL'
                ? 'bg-zinc-800 text-white border border-zinc-700'
                : 'text-zinc-400 hover:text-white hover:bg-zinc-800/60 border border-zinc-800/80 sm:border-transparent'
            }`}
          >
            TODOS ({countTodos})
          </button>
          <button
            onClick={() => setStatusFilter('VIGENTE')}
            className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-none text-[11px] sm:text-xs font-bold tracking-wider transition-colors text-center whitespace-nowrap ${
              statusFilter === 'VIGENTE'
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/40'
                : 'text-zinc-400 hover:text-emerald-300 hover:bg-zinc-800/60 border border-zinc-800/80 sm:border-transparent'
            }`}
          >
            🟢 VIGENTES ({countVigentes})
          </button>
          <button
            onClick={() => setStatusFilter('POR_VENCER')}
            className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-none text-[11px] sm:text-xs font-bold tracking-wider transition-colors text-center whitespace-nowrap ${
              statusFilter === 'POR_VENCER'
                ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40'
                : 'text-zinc-400 hover:text-amber-300 hover:bg-zinc-800/60 border border-zinc-800/80 sm:border-transparent'
            }`}
          >
            🟡 POR VENCER ({countPorVencer})
          </button>
          <button
            onClick={() => setStatusFilter('NO_VIGENTE')}
            className={`min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-none text-[11px] sm:text-xs font-bold tracking-wider transition-colors text-center whitespace-nowrap ${
              statusFilter === 'NO_VIGENTE'
                ? 'bg-rose-500/15 text-rose-300 border border-rose-500/40'
                : 'text-zinc-400 hover:text-rose-300 hover:bg-zinc-800/60 border border-zinc-800/80 sm:border-transparent'
            }`}
          >
            <span className="sm:hidden">🔴 VENCIDOS ({countNoVigentes})</span>
            <span className="hidden sm:inline">🔴 VENCIDOS / NO VIGENTES ({countNoVigentes})</span>
          </button>
        </div>

        {/* Second row: Search & Dropdown Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2.5 sm:gap-3">
          {/* Search */}
          <div className="sm:col-span-2 lg:col-span-6 relative">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Buscar por socio, DNI o teléfono..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[42px] bg-zinc-950 border border-zinc-800 rounded-none pl-9 pr-4 py-2 text-base sm:text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Activity filter */}
          <div className="lg:col-span-3">
            <select
              value={activityFilter}
              onChange={(e) => setActivityFilter(e.target.value)}
              className="w-full min-h-[42px] bg-zinc-950 border border-zinc-800 rounded-none px-3 py-2 text-base sm:text-sm text-zinc-200 focus:outline-none focus:border-zinc-500"
            >
              <option value="ALL">Todas las Actividades</option>
              {activities.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({formatCurrency(a.price)})
                </option>
              ))}
            </select>
          </div>

          {/* Payment method filter */}
          <div className="lg:col-span-3">
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="w-full min-h-[42px] bg-zinc-950 border border-zinc-800 rounded-none px-3 py-2 text-base sm:text-sm text-zinc-200 focus:outline-none focus:border-zinc-500"
            >
              <option value="ALL">Todos los Medios de Pago</option>
              {paymentMethods.map((pm) => (
                <option key={pm} value={pm}>
                  {pm}
                </option>
              ))}
            </select>
          </div>
        </div>

      </div>

      {/* Mobile & Tablet Card View (< lg) */}
      <div className="lg:hidden">
        {members.length === 0 ? (
          <div className="px-4 py-12 text-center text-zinc-500">
            <AlertCircle className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
            <p className="text-base font-medium text-zinc-400">No se encontraron socios con los filtros actuales</p>
            <p className="text-xs mt-1">Prueba cambiando la búsqueda o agregando un nuevo socio</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 p-3 sm:p-4">
            {members.map((member) => {
              const lp = member.latest_payment;

              return (
                <div
                  key={member.id}
                  className="bg-zinc-950/75 border border-zinc-800 rounded-none p-3.5 flex flex-col justify-between gap-3"
                >
                  {/* Card Top: Name + Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-base text-white leading-tight break-words">
                        {member.name}
                      </h3>
                      <div className="text-xs text-zinc-400 flex flex-wrap items-center gap-x-3 gap-y-1 mt-1">
                        {member.dni && <span>DNI: {member.dni}</span>}
                        {member.phone && (
                          <span className="flex items-center gap-1 text-zinc-400">
                            <Phone className="w-3 h-3 text-zinc-500 shrink-0" />
                            {member.phone}
                          </span>
                        )}
                      </div>
                      {member.notes && (
                        <div className="text-[11px] text-amber-300/80 italic mt-1 line-clamp-2">
                          Nota: {member.notes}
                        </div>
                      )}
                    </div>

                    <div className="shrink-0">
                      <StatusBadge
                        status={member.status}
                        label={member.status_label}
                        daysDiff={member.days_diff}
                      />
                    </div>
                  </div>

                  {/* Card Middle: Activity, Amount, Dates, Payment Method */}
                  {lp ? (
                    <div className="bg-zinc-900/70 border border-zinc-800/80 p-2.5 grid grid-cols-2 gap-2 items-center">
                      <div className="min-w-0 space-y-1">
                        <div className="font-semibold text-xs text-zinc-200 truncate">
                          {lp.activity_name || 'Gimnasio'}
                        </div>
                        <div>
                          <PaymentMethodBadge method={lp.payment_method} />
                        </div>
                        <div className="text-[11px] text-zinc-500">
                          Pago: {formatDateDisplay(lp.payment_date)}
                        </div>
                      </div>

                      <div className="text-right space-y-1">
                        <div className="font-black text-lg text-emerald-400 leading-none">
                          {formatCurrency(lp.amount)}
                        </div>
                        {lp.due_date && (
                          <>
                            <div className="flex items-center justify-end gap-1 text-zinc-200 font-medium text-xs pt-0.5">
                              <Calendar className="w-3 h-3 text-zinc-400 shrink-0" />
                              <span>{formatDateDisplay(lp.due_date)}</span>
                            </div>
                            <div className="text-[11px] text-zinc-500">
                              Inicio: {formatDateDisplay(lp.start_date || lp.payment_date)}
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="bg-zinc-900/40 border border-zinc-800/60 px-3 py-2 text-xs text-zinc-500 italic">
                      Sin actividad ni cuota registrada
                    </div>
                  )}

                  {/* Card Bottom: Touch-friendly Actions */}
                  <div className="flex items-center gap-1.5 pt-1 border-t border-zinc-800/70">
                    <button
                      onClick={() => onRenewPayment(member)}
                      title="Cobrar / Renovar cuota (1 mes)"
                      className="flex-1 min-h-[40px] flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold tracking-wider text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 active:bg-emerald-500/30 border border-emerald-500/30 rounded-none transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>RENOVAR</span>
                    </button>

                    {member.phone && (
                      <button
                        onClick={() => openWhatsAppChat(member)}
                        title="Enviar recordatorio / aviso por WhatsApp"
                        aria-label="Enviar WhatsApp"
                        className="min-w-[40px] min-h-[40px] flex items-center justify-center text-emerald-400 hover:text-emerald-300 bg-zinc-900 hover:bg-emerald-500/10 rounded-none border border-zinc-800 hover:border-emerald-500/30 transition-colors"
                      >
                        <MessageSquare className="w-4 h-4" />
                      </button>
                    )}

                    <button
                      onClick={() => onViewHistory(member)}
                      title="Ver historial de pagos y cuotas"
                      aria-label="Ver historial"
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-none border border-zinc-800 hover:border-zinc-700 transition-colors"
                    >
                      <History className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => onEditMember(member)}
                      title="Editar socio"
                      aria-label="Editar socio"
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-none border border-zinc-800 hover:border-zinc-700 transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>

                    <button
                      onClick={() => onDeleteMember(member)}
                      title="Eliminar socio"
                      aria-label="Eliminar socio"
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-400 hover:text-rose-400 bg-zinc-900 hover:bg-rose-500/10 rounded-none border border-zinc-800 hover:border-rose-500/30 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Desktop Table View (>= lg) */}
      <div className="hidden lg:block overflow-x-auto">
        <table className="w-full text-left text-sm text-zinc-300">
          <thead className="bg-zinc-950 text-xs font-bold uppercase text-zinc-400 tracking-wider border-b border-zinc-800">
            <tr>
              <th scope="col" className="px-5 py-3.5">SOCIO</th>
              <th scope="col" className="px-4 py-3.5">ACTIVIDAD / CUOTA</th>
              <th scope="col" className="px-4 py-3.5">MEDIO DE PAGO</th>
              <th scope="col" className="px-4 py-3.5">MONTO</th>
              <th scope="col" className="px-4 py-3.5">VENCIMIENTO</th>
              <th scope="col" className="px-4 py-3.5">ESTADO</th>
              <th scope="col" className="px-5 py-3.5 text-right">ACCIONES</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {members.length === 0 ? (
              <tr>
                <td colSpan="7" className="px-5 py-12 text-center text-zinc-500">
                  <AlertCircle className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
                  <p className="text-base font-medium text-zinc-400">No se encontraron socios con los filtros actuales</p>
                  <p className="text-xs mt-1">Prueba cambiando la búsqueda o agregando un nuevo socio</p>
                </td>
              </tr>
            ) : (
              members.map((member) => {
                const lp = member.latest_payment;

                return (
                  <tr
                    key={member.id}
                    className="hover:bg-zinc-800/40 transition-colors group"
                  >
                    {/* Socio */}
                    <td className="px-5 py-4">
                      <div className="font-bold text-base text-white group-hover:text-emerald-300 transition-colors leading-tight">
                        {member.name}
                      </div>
                      <div className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                        {member.dni && <span>DNI: {member.dni}</span>}
                        {member.phone && (
                          <span className="flex items-center gap-1 text-zinc-400">
                            <Phone className="w-3 h-3 text-zinc-500" />
                            {member.phone}
                          </span>
                        )}
                      </div>
                      {member.notes && (
                        <div className="text-[11px] text-amber-300/80 italic mt-0.5 line-clamp-1">
                          Nota: {member.notes}
                        </div>
                      )}
                    </td>

                    {/* Actividad */}
                    <td className="px-4 py-4">
                      {lp ? (
                        <div>
                          <span className="font-medium text-zinc-200">
                            {lp.activity_name || 'Gimnasio'}
                          </span>
                          <div className="text-[11px] text-zinc-500">
                            Pago: {formatDateDisplay(lp.payment_date)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-500 italic">Sin actividad registrada</span>
                      )}
                    </td>

                    {/* Medio de Pago */}
                    <td className="px-4 py-4">
                      {lp ? (
                        <PaymentMethodBadge method={lp.payment_method} />
                      ) : (
                        <span className="text-xs text-zinc-500">-</span>
                      )}
                    </td>

                    {/* Monto */}
                    <td className="px-4 py-4">
                      {lp ? (
                        <span className="font-extrabold text-base text-zinc-200">
                          {formatCurrency(lp.amount)}
                        </span>
                      ) : (
                        <span className="text-xs text-zinc-500">-</span>
                      )}
                    </td>

                    {/* Vencimiento */}
                    <td className="px-4 py-4">
                      {lp?.due_date ? (
                        <div>
                          <div className="flex items-center gap-1 text-zinc-200 font-medium text-xs">
                            <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                            {formatDateDisplay(lp.due_date)}
                          </div>
                          <div className="text-[11px] text-zinc-500 mt-0.5">
                            Inicio: {formatDateDisplay(lp.start_date || lp.payment_date)}
                          </div>
                        </div>
                      ) : (
                        <span className="text-xs text-zinc-500">-</span>
                      )}
                    </td>

                    {/* Estado de Vigencia */}
                    <td className="px-4 py-4 whitespace-nowrap">
                      <StatusBadge
                        status={member.status}
                        label={member.status_label}
                        daysDiff={member.days_diff}
                      />
                    </td>

                    {/* Acciones */}
                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {/* WhatsApp reminder */}
                        {member.phone && (
                          <button
                            onClick={() => openWhatsAppChat(member)}
                            title="Enviar recordatorio / aviso por WhatsApp"
                            className="p-1.5 text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 rounded-none border border-transparent hover:border-emerald-500/30 transition-colors"
                          >
                            <MessageSquare className="w-4 h-4" />
                          </button>
                        )}

                        {/* Renovar Cuota */}
                        <button
                          onClick={() => onRenewPayment(member)}
                          title="Cobrar / Renovar cuota (1 mes)"
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-bold tracking-wider text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 rounded-none transition-all"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          <span className="hidden lg:inline">RENOVAR</span>
                        </button>

                        {/* Historial */}
                        <button
                          onClick={() => onViewHistory(member)}
                          title="Ver historial de pagos y cuotas"
                          className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-none border border-transparent hover:border-zinc-700 transition-colors"
                        >
                          <History className="w-4 h-4" />
                        </button>

                        {/* Editar */}
                        <button
                          onClick={() => onEditMember(member)}
                          title="Editar socio"
                          className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-none border border-transparent hover:border-zinc-700 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        {/* Eliminar */}
                        <button
                          onClick={() => onDeleteMember(member)}
                          title="Eliminar socio"
                          className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-none border border-transparent hover:border-rose-500/30 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>

                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
