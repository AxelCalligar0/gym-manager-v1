import React from 'react';
import { X, Printer, Share2, CheckCircle2 } from 'lucide-react';
import SamuraiIcon from './SamuraiIcon';
import { formatCurrency, formatDateDisplay } from '../utils/formatters';
import { cleanPhoneNumber } from '../utils/whatsapp';

export default function ReceiptModal({ isOpen, onClose, payment, member }) {
  if (!isOpen || !payment) return null;

  const memberName = member?.name || payment.member_name || 'Socio';
  const memberDni = member?.dni || '';
  const memberPhone = member?.phone || payment.member_phone || '';
  const receiptNo = `REC-${String(payment.id).padStart(5, '0')}`;

  const handlePrint = () => {
    window.print();
  };

  const handleSendWhatsAppReceipt = () => {
    const cleanPhone = cleanPhoneNumber(memberPhone);
    if (!cleanPhone) {
      alert('El socio no tiene un teléfono registrado para enviar WhatsApp.');
      return;
    }

    const text = encodeURIComponent(
      `🏋️ *COMPROBANTE DE PAGO - GIMNASIO*\n` +
      `-----------------------------------------\n` +
      `📄 *Recibo:* #${receiptNo}\n` +
      `👤 *Socio:* ${memberName}\n` +
      `🥊 *Actividad:* ${payment.activity_name}\n` +
      `💰 *Monto:* ${formatCurrency(payment.amount)}\n` +
      `💳 *Medio de Pago:* ${payment.payment_method}\n` +
      `📅 *Fecha de Pago:* ${formatDateDisplay(payment.payment_date)}\n` +
      `🗓️ *Período de Vigencia:* del ${formatDateDisplay(payment.start_date || payment.payment_date)} al *${formatDateDisplay(payment.due_date)}*\n` +
      `-----------------------------------------\n` +
      `¡Muchas gracias por entrenar con nosotros! 💪`
    );

    window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Top Control Bar */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-900/60 print:hidden">
          <span className="text-xs font-semibold text-slate-400">Comprobante de Pago</span>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Receipt Card */}
        <div id="receipt-card" className="p-6 bg-slate-950 text-slate-100 font-sans border-b border-slate-800 print:p-0 print:border-none">
          
          {/* Header */}
          <div className="text-center pb-4 border-b border-dashed border-zinc-800">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-rose-500/20 text-rose-400 mb-2">
              <SamuraiIcon className="w-7 h-7 stroke-[2]" />
            </div>
            <h2 className="text-2xl font-bebas tracking-widest text-white">MUSASHI GYM</h2>
            <p className="text-[11px] text-zinc-400">Recibo Oficial de Cuota Mensual</p>
            <p className="text-xs font-mono text-emerald-400 font-semibold mt-1">#{receiptNo}</p>
          </div>

          {/* Details */}
          <div className="py-4 space-y-3 text-xs border-b border-dashed border-zinc-800">
            <div className="flex justify-between">
              <span className="text-zinc-400">Socio:</span>
              <span className="font-bebas text-base tracking-wide text-white">{memberName}</span>
            </div>

            {memberDni && (
              <div className="flex justify-between">
                <span className="text-zinc-400">DNI:</span>
                <span className="text-zinc-200">{memberDni}</span>
              </div>
            )}

            <div className="flex justify-between">
              <span className="text-zinc-400">Actividad / Plan:</span>
              <span className="font-semibold text-emerald-300">{payment.activity_name}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-zinc-400">Fecha de Pago:</span>
              <span className="text-zinc-200">{formatDateDisplay(payment.payment_date)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-zinc-400">Medio de Pago:</span>
              <span className="text-zinc-200">{payment.payment_method}</span>
            </div>

            <div className="p-2.5 rounded-lg bg-emerald-950/30 border border-emerald-500/30 space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold text-emerald-400">
                <span className="flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Período Vigente:
                </span>
                <span>{formatDateDisplay(payment.due_date)}</span>
              </div>
              <div className="text-[11px] text-emerald-300/80 flex justify-between">
                <span>Desde: {formatDateDisplay(payment.start_date || payment.payment_date)}</span>
                <span>Hasta: {formatDateDisplay(payment.due_date)}</span>
              </div>
            </div>

            {payment.notes && (
              <div className="text-[11px] text-zinc-400 pt-1">
                <span className="text-zinc-500">Nota:</span> {payment.notes}
              </div>
            )}
          </div>

          {/* Total Amount */}
          <div className="pt-4 flex items-center justify-between">
            <span className="text-xs uppercase font-bebas tracking-wider text-zinc-400">TOTAL ABONADO</span>
            <span className="text-2xl font-bebas tracking-wider text-emerald-400">{formatCurrency(payment.amount)}</span>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-slate-900 flex items-center justify-between gap-2 print:hidden">
          <button
            onClick={handlePrint}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-400" />
            <span>Imprimir</span>
          </button>

          {memberPhone && (
            <button
              onClick={handleSendWhatsAppReceipt}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-950 bg-emerald-400 hover:bg-emerald-300 rounded-lg shadow-md shadow-emerald-500/20 transition-all"
            >
              <Share2 className="w-4 h-4" />
              <span>Enviar por WhatsApp</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
