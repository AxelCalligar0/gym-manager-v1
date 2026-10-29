import React from 'react';
import { CheckCircle2, AlertTriangle, XCircle, Clock } from 'lucide-react';

export default function StatusBadge({ status, label, daysDiff }) {
  if (status === 'VIGENTE') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
        <span>Vigente</span>
        {daysDiff !== null && (
          <span className="text-emerald-400/80 font-normal">({daysDiff}d)</span>
        )}
      </span>
    );
  }

  if (status === 'POR_VENCER') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30 animate-pulse">
        <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
        <span>Por Vencer</span>
        {daysDiff !== null && (
          <span className="text-amber-300 font-bold">({daysDiff === 0 ? '¡Hoy!' : `${daysDiff}d`})</span>
        )}
      </span>
    );
  }

  if (status === 'NO_VIGENTE') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/30">
        <XCircle className="w-3.5 h-3.5 text-rose-400" />
        <span>Vencido</span>
        {daysDiff !== null && (
          <span className="text-rose-400/80 font-normal">({Math.abs(daysDiff)}d)</span>
        )}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-zinc-800 text-zinc-400 border border-zinc-700">
      <Clock className="w-3.5 h-3.5" />
      <span>Sin cuota</span>
    </span>
  );
}
