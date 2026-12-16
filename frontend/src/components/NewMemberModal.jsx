import React, { useState } from 'react';
import { X, UserPlus, CreditCard } from 'lucide-react';
import { getTodayInput, addOneMonth } from '../utils/formatters';

export default function NewMemberModal({ isOpen, onClose, activities, onMemberCreated }) {
  const [name, setName] = useState('');
  const [dni, setDni] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  // Initial payment option
  const [includePayment, setIncludePayment] = useState(true);
  const [activityId, setActivityId] = useState(activities[0]?.id?.toString() || '');
  const [amount, setAmount] = useState(activities[0]?.price?.toString() || '');
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [paymentDate, setPaymentDate] = useState(getTodayInput());

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleActivityChange = (e) => {
    const actId = e.target.value;
    setActivityId(actId);
    const act = activities.find(a => a.id.toString() === actId.toString());
    if (act) {
      setAmount(act.price.toString());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('El nombre del socio es obligatorio');
      return;
    }

    setLoading(true);
    setError('');

    const payload = {
      name: name.trim(),
      dni: dni.trim(),
      phone: phone.trim(),
      email: email.trim(),
      notes: notes.trim()
    };

    if (includePayment && activityId && amount) {
      payload.initial_payment = {
        activity_id: Number(activityId),
        amount: Number(amount),
        payment_method: paymentMethod,
        payment_date: paymentDate,
        start_date: paymentDate,
        due_date: addOneMonth(paymentDate),
        notes: 'Pago de cuota inicial al registrarse'
      };
    }

    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Error al guardar el socio');
      }

      const createdMember = await res.json();
      onMemberCreated(createdMember);
      onClose();
      // Reset form
      setName('');
      setDni('');
      setPhone('');
      setEmail('');
      setNotes('');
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
            <div className="w-8 h-8 shrink-0 rounded-none flex items-center justify-center bg-zinc-800 border border-zinc-700 text-zinc-200">
              <UserPlus className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-bold text-white text-base truncate">Nuevo Socio</h3>
              <p className="text-xs text-zinc-400 truncate">Registrar socio en el sistema</p>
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {error && (
            <div className="p-3 text-xs bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-none">
              {error}
            </div>
          )}

          {/* Member Details */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Nombre Completo *
              </label>
              <input
                type="text"
                placeholder="Ej: Juan Pérez"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  DNI / Documento
                </label>
                <input
                  type="text"
                  placeholder="Ej: 38123456"
                  value={dni}
                  onChange={(e) => setDni(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Teléfono (WhatsApp)
                </label>
                <input
                  type="text"
                  placeholder="Ej: +54 9 11 2345-6789"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Email
              </label>
              <input
                type="email"
                placeholder="juan@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Observaciones / Apto Médico
              </label>
              <input
                type="text"
                placeholder="Ej: Apto físico entregado, etc."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-700 rounded-none px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-zinc-400"
              />
            </div>
          </div>

          {/* Initial Payment Toggle */}
          <div className="pt-2 border-t border-zinc-800">
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={includePayment}
                onChange={(e) => setIncludePayment(e.target.checked)}
                className="w-4 h-4 rounded-none text-emerald-500 focus:ring-0 bg-zinc-950 border-zinc-700"
              />
              <span className="text-sm font-semibold text-emerald-400 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4" />
                Cobrar cuota inicial ahora (Vigencia 1 mes)
              </span>
            </label>
          </div>

          {includePayment && (
            <div className="p-3.5 bg-zinc-950/70 border border-emerald-500/30 rounded-none space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">
                    Actividad / Cuota
                  </label>
                  <select
                    value={activityId}
                    onChange={handleActivityChange}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-none px-2.5 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500"
                  >
                    {activities.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-1">
                    Monto a cobrar ($)
                  </label>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-none px-2.5 py-1.5 text-xs text-emerald-400 font-bold focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1">
                  Medio de Pago
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                  {['Efectivo', 'Transferencia Bancaria', 'Tarjeta de Débito', 'Tarjeta de Crédito', 'Mercado Pago'].map(
                    (m) => (
                      <button
                        type="button"
                        key={m}
                        onClick={() => setPaymentMethod(m)}
                        className={`min-h-[40px] px-2 py-1.5 text-xs sm:text-[11px] rounded-none border transition-colors ${
                          paymentMethod === m
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500'
                            : 'bg-zinc-900 text-zinc-400 border-zinc-800 hover:border-zinc-700'
                        }`}
                      >
                        {m}
                      </button>
                    )
                  )}
                </div>
              </div>
            </div>
          )}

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
              {loading ? 'Guardando...' : 'Crear Socio'}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}
