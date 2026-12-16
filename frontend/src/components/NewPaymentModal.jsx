import React, { useState, useEffect } from 'react';
import { X, Calendar, DollarSign, CreditCard, User, Layers, FileText, CheckCircle2 } from 'lucide-react';
import { getTodayInput, addOneMonth } from '../utils/formatters';

export default function NewPaymentModal({
  isOpen,
  onClose,
  members,
  activities,
  preselectedMember,
  onPaymentSuccess
}) {
  const [memberId, setMemberId] = useState('');
  const [activityId, setActivityId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [paymentDate, setPaymentDate] = useState(getTodayInput());
  const [startDate, setStartDate] = useState(getTodayInput());
  const [dueDate, setDueDate] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Initial state setup whenever modal opens or preselectedMember changes
  useEffect(() => {
    if (!isOpen) return;

    setError('');
    const today = getTodayInput();
    setPaymentDate(today);

    if (preselectedMember) {
      setMemberId(preselectedMember.id.toString());

      // Si el socio ya tenía una actividad previa, sugerirla
      if (preselectedMember.latest_payment?.activity_id) {
        setActivityId(preselectedMember.latest_payment.activity_id.toString());
        setAmount(preselectedMember.latest_payment.amount.toString());
      } else if (activities.length > 0) {
        setActivityId(activities[0].id.toString());
        setAmount(activities[0].price.toString());
      }

      // Si aún tiene cuota activa (Vigente o Por Vencer), extender desde el vencimiento anterior para no perder días
      const hasActiveSub = (preselectedMember.is_vigente || preselectedMember.status === 'VIGENTE' || preselectedMember.status === 'POR_VENCER') && preselectedMember.latest_payment?.due_date;
      if (hasActiveSub) {
        const nextStart = preselectedMember.latest_payment.due_date;
        setStartDate(nextStart);
        setDueDate(addOneMonth(nextStart));
      } else {
        setStartDate(today);
        setDueDate(addOneMonth(today));
      }
      
      // Sugerir método anterior si existe
      if (preselectedMember.latest_payment?.payment_method) {
        setPaymentMethod(preselectedMember.latest_payment.payment_method);
      }
    } else {
      setMemberId(members[0]?.id?.toString() || '');
      if (activities.length > 0) {
        setActivityId(activities[0].id.toString());
        setAmount(activities[0].price.toString());
      }
      setStartDate(today);
      setDueDate(addOneMonth(today));
      setPaymentMethod('Efectivo');
      setNotes('');
    }
  }, [isOpen, preselectedMember, members, activities]);

  // Cuando cambia la actividad, actualizar monto por defecto
  const handleActivityChange = (e) => {
    const actId = e.target.value;
    setActivityId(actId);
    const found = activities.find((a) => a.id.toString() === actId.toString());
    if (found) {
      setAmount(found.price.toString());
    }
  };

  // Cuando cambia la fecha de inicio, recalcular automáticamente 1 mes
  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    setStartDate(newStart);
    if (newStart) {
      setDueDate(addOneMonth(newStart));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!memberId || !activityId || !amount || !paymentMethod || !startDate || !dueDate) {
      setError('Por favor completa todos los campos requeridos');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          member_id: Number(memberId),
          activity_id: Number(activityId),
          amount: Number(amount),
          payment_method: paymentMethod,
          payment_date: paymentDate,
          start_date: startDate,
          due_date: dueDate,
          notes: notes.trim()
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Error al guardar el pago');
      }

      const createdPayment = await res.json();
      onPaymentSuccess(createdPayment);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-zinc-900 border border-zinc-700 rounded-none shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 py-3.5 sm:px-6 sm:py-4 border-b border-zinc-800 bg-zinc-900/60 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 shrink-0 rounded-none flex items-center justify-center bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
              <CreditCard className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-white text-sm sm:text-base truncate">
                {preselectedMember ? `Renovar Cuota: ${preselectedMember.name}` : 'Registrar Nuevo Pago de Cuota'}
              </h3>
              <p className="text-xs text-zinc-400 truncate">Duración mensual estándar (1 mes)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-400 hover:text-white rounded-none border border-transparent hover:border-zinc-700 hover:bg-zinc-800 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-none">
              {error}
            </div>
          )}

          {/* Member Selection */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-zinc-400" />
              Socio / Cliente *
            </label>
            <select
              value={memberId}
              onChange={(e) => setMemberId(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-400"
              required
            >
              <option value="" disabled>Selecciona un socio</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} {m.dni ? `(DNI: ${m.dni})` : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Activity / Plan Selection & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-zinc-400" />
                Cuota / Actividad *
              </label>
              <select
                value={activityId}
                onChange={handleActivityChange}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-3 py-2 text-sm text-zinc-100 focus:outline-none focus:border-zinc-400"
                required
              >
                <option value="" disabled>Seleccionar actividad</option>
                {activities.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-zinc-400" />
                Monto a Cobrar ($) *
              </label>
              <input
                type="number"
                min="0"
                step="100"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-3 py-2 text-sm text-zinc-100 font-bold text-emerald-400 focus:outline-none focus:border-zinc-400"
                required
              />
            </div>
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Medio de Pago *
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {[
                'Efectivo',
                'Transferencia Bancaria',
                'Tarjeta de Débito',
                'Tarjeta de Crédito',
                'Mercado Pago'
              ].map((method) => (
                <button
                  type="button"
                  key={method}
                  onClick={() => setPaymentMethod(method)}
                  className={`min-h-[40px] px-2.5 py-2 text-xs font-medium rounded-none border transition-all text-center ${
                    paymentMethod === method
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
                      : 'bg-zinc-950 text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-zinc-400" />
                Fecha Pago
              </label>
              <input
                type="date"
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-400"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-zinc-400" />
                Fecha Inicio
              </label>
              <input
                type="date"
                value={startDate}
                onChange={handleStartDateChange}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-zinc-400"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1 text-emerald-400">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                Vencimiento (+1 mes)
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full bg-zinc-950 border border-emerald-500/50 rounded-none px-2.5 py-1.5 text-xs text-emerald-300 font-semibold focus:outline-none focus:border-emerald-500"
                required
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-zinc-400" />
              Observaciones / N° Comprobante (opcional)
            </label>
            <input
              type="text"
              placeholder="Ej: Comprobante Mercado Pago #19482, promo amigo, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-3 py-2 text-xs text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-zinc-400"
            />
          </div>

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-2.5 sm:gap-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial min-h-[44px] px-4 py-2 text-xs font-medium text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded-none border border-zinc-700 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 sm:flex-initial min-h-[44px] px-5 py-2 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-none border border-emerald-400 transition-all disabled:opacity-50"
            >
              {loading ? 'Registrando...' : 'Confirmar y Cobrar'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
