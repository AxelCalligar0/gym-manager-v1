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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-md bg-zinc-900 border border-zinc-700 rounded-none shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
        
        {/* Top Control Bar */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b border-zinc-800 bg-zinc-900/60 print:hidden shrink-0">
          <span className="text-xs font-semibold text-zinc-400">Comprobante de Pago</span>
          <button
            onClick={onClose}
            aria-label="Cerrar"
            className="min-w-[38px] min-h-[38px] flex items-center justify-center text-zinc-400 hover:text-white rounded-none border border-transparent hover:border-zinc-700 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Receipt Card */}
        <div id="receipt-card" className="p-4 sm:p-6 overflow-y-auto bg-zinc-950 text-zinc-100 border-b border-zinc-800 print:p-0 print:border-none print:overflow-visible">
          
          {/* Header */}
          <div className="text-center pb-4 border-b border-dashed border-zinc-800">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-none bg-rose-500/10 border border-rose-500/30 text-rose-400 mb-2">
              <SamuraiIcon className="w-7 h-7 stroke-[2]" />
            </div>
            <h2 className="text-xl font-black tracking-widest text-white">MUSASHI GYM</h2>
            <p className="text-[11px] text-zinc-400">Recibo Oficial de Cuota Mensual</p>
            <p className="text-xs text-emerald-400 font-bold mt-1 tracking-wider">#{receiptNo}</p>
          </div>

          {/* Details */}
          <div className="py-4 space-y-3 text-xs border-b border-dashed border-zinc-800">
            <div className="flex justify-between gap-3">
              <span className="text-zinc-400 shrink-0">Socio:</span>
              <span className="font-bold text-sm text-white text-right break-words">{memberName}</span>
            </div>

            {memberDni && (
              <div className="flex justify-between gap-3">
                <span className="text-zinc-400 shrink-0">DNI:</span>
                <span className="text-zinc-200 text-right">{memberDni}</span>
              </div>
            )}

            <div className="flex justify-between gap-3">
              <span className="text-zinc-400 shrink-0">Actividad / Plan:</span>
              <span className="font-semibold text-emerald-300 text-right">{payment.activity_name}</span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-zinc-400 shrink-0">Fecha de Pago:</span>
              <span className="text-zinc-200 text-right">{formatDateDisplay(payment.payment_date)}</span>
            </div>

            <div className="flex justify-between gap-3">
              <span className="text-zinc-400 shrink-0">Medio de Pago:</span>
              <span className="text-zinc-200 text-right">{payment.payment_method}</span>
            </div>

            <div className="p-2.5 rounded-none bg-emerald-950/30 border border-emerald-500/30 space-y-1">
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
            <span className="text-xs uppercase font-bold tracking-wider text-zinc-400">TOTAL ABONADO</span>
            <span className="text-xl font-black text-emerald-400">{formatCurrency(payment.amount)}</span>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="p-3 sm:p-4 bg-zinc-900 flex items-center justify-between gap-2 print:hidden shrink-0">
          <button
            onClick={handlePrint}
            className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-200 bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 rounded-none transition-colors"
          >
            <Printer className="w-4 h-4 text-zinc-400 shrink-0" />
            <span>Imprimir</span>
          </button>

          {memberPhone && (
            <button
              onClick={handleSendWhatsAppReceipt}
              className="flex-1 min-h-[44px] flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-none border border-emerald-400 transition-all"
            >
              <Share2 className="w-4 h-4 shrink-0" />
              <span className="sm:hidden">WhatsApp</span>
              <span className="hidden sm:inline">Enviar por WhatsApp</span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
}
