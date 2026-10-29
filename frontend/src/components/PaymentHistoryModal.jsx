import React, { useState, useEffect } from 'react';
import { X, History, Receipt, Trash2, Calendar, AlertCircle } from 'lucide-react';
import PaymentMethodBadge from './PaymentMethodBadge';
import { formatCurrency, formatDateDisplay } from '../utils/formatters';

export default function PaymentHistoryModal({
  isOpen,
  onClose,
  member,
  onSelectReceipt,
  onPaymentDeleted
}) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !member) return;

    setLoading(true);
    setError('');

    fetch(`/api/payments?member_id=${member.id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Error al cargar historial');
        return res.json();
      })
      .then((data) => {
        setHistory(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [isOpen, member]);

  const handleDeletePayment = async (paymentId) => {
    if (!confirm('¿Seguro que deseas anular/eliminar este registro de pago?')) return;

    try {
      const res = await fetch(`/api/payments/${paymentId}`, {
        method: 'DELETE'
      });
      if (!res.ok) throw new Error('Error al eliminar pago');

      setHistory(prev => prev.filter(p => p.id !== paymentId));
      if (onPaymentDeleted) onPaymentDeleted();
    } catch (err) {
      alert(err.message);
    }
  };

  if (!isOpen || !member) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/60">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Historial de Cuotas y Pagos</h3>
              <p className="text-xs text-zinc-400">Socio: <strong className="text-zinc-200">{member.name}</strong></p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-lg">
              {error}
            </div>
          )}

          {loading ? (
            <div className="py-12 text-center text-zinc-400 text-sm">
              Cargando historial de pagos...
            </div>
          ) : history.length === 0 ? (
            <div className="py-12 text-center text-zinc-500">
              <AlertCircle className="w-8 h-8 mx-auto mb-2 text-zinc-600" />
              <p className="text-sm">No hay pagos registrados para este socio.</p>
            </div>
          ) : (
            <div className="divide-y divide-zinc-800/80 border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950/50">
              {history.map((item) => (
                <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-zinc-800/30 transition-colors">
                  
                  {/* Left: Activity & Dates */}
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white text-sm">{item.activity_name}</span>
                      <PaymentMethodBadge method={item.payment_method} />
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                      <span className="flex items-center gap-1 text-zinc-300">
                        <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                        Abonado: {formatDateDisplay(item.payment_date)}
                      </span>
                      <span>
                        Vigencia: <strong>{formatDateDisplay(item.start_date)}</strong> al <strong>{formatDateDisplay(item.due_date)}</strong>
                      </span>
                    </div>

                    {item.notes && (
                      <p className="text-xs text-zinc-500 italic">
                        Nota: {item.notes}
                      </p>
                    )}
                  </div>

                  {/* Right: Amount & Actions */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-800">
                    <span className="text-base font-bold text-emerald-400">
                      {formatCurrency(item.amount)}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onSelectReceipt(item, member)}
                        title="Ver / Imprimir Comprobante de Pago"
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-lg transition-colors"
                      >
                        <Receipt className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Recibo</span>
                      </button>

                      <button
                        onClick={() => handleDeletePayment(item.id)}
                        title="Anular pago"
                        className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-zinc-800 bg-zinc-900/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
          >
            Cerrar
          </button>
        </div>

      </div>
    </div>
  );
}
