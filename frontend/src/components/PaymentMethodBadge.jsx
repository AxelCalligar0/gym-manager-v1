import React from 'react';
import { Banknote, Landmark, CreditCard, Smartphone, HelpCircle } from 'lucide-react';

export default function PaymentMethodBadge({ method }) {
  if (!method) return <span className="text-slate-500 text-xs">-</span>;

  let icon = <HelpCircle className="w-3.5 h-3.5" />;
  let colorStyle = 'bg-slate-800 text-slate-300 border-slate-700';

  if (method.includes('Efectivo')) {
    icon = <Banknote className="w-3.5 h-3.5 text-emerald-400" />;
    colorStyle = 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20';
  } else if (method.includes('Transferencia')) {
    icon = <Landmark className="w-3.5 h-3.5 text-blue-400" />;
    colorStyle = 'bg-blue-500/10 text-blue-300 border-blue-500/20';
  } else if (method.includes('Débito') || method.includes('Crédito') || method.includes('Tarjeta')) {
    icon = <CreditCard className="w-3.5 h-3.5 text-purple-400" />;
    colorStyle = 'bg-purple-500/10 text-purple-300 border-purple-500/20';
  } else if (method.includes('Mercado Pago') || method.includes('Billetera')) {
    icon = <Smartphone className="w-3.5 h-3.5 text-sky-400" />;
    colorStyle = 'bg-sky-500/10 text-sky-300 border-sky-500/20';
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium border ${colorStyle}`}>
      {icon}
      <span>{method}</span>
    </span>
  );
}
