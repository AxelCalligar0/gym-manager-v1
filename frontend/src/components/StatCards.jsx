import React from 'react';
import { Users, CheckCircle2, AlertTriangle, XCircle, DollarSign } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function StatCards({ stats, activeFilter, onFilterChange }) {
  if (!stats) return null;

  const cards = [
    {
      id: 'VIGENTE',
      title: 'Cuotas Vigentes',
      value: stats.vigentes || 0,
      sub: `${stats.total_members ? Math.round(((stats.vigentes || 0) / stats.total_members) * 100) : 0}% del total`,
      icon: CheckCircle2,
      border: 'border-zinc-800 hover:border-emerald-500/60',
      activeBorder: 'border-emerald-500 bg-emerald-950/20',
      iconBg: 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30',
      badgeColor: 'text-emerald-400',
      filterKey: 'VIGENTE'
    },
    {
      id: 'POR_VENCER',
      title: 'Por Vencer (≤ 5 días)',
      value: stats.por_vencer || 0,
      sub: 'Avisar por WhatsApp',
      icon: AlertTriangle,
      border: 'border-zinc-800 hover:border-amber-500/60',
      activeBorder: 'border-amber-500 bg-amber-950/20',
      iconBg: 'bg-amber-500/10 text-amber-400 border border-amber-500/30',
      badgeColor: 'text-amber-400',
      filterKey: 'POR_VENCER'
    },
    {
      id: 'NO_VIGENTE',
      title: 'No Vigentes / Vencidas',
      value: stats.total_no_vigentes !== undefined ? stats.total_no_vigentes : ((stats.no_vigentes || 0) + (stats.sin_cuota || 0)),
      sub: stats.sin_cuota ? `${stats.no_vigentes || 0} vencidas • ${stats.sin_cuota} sin cuota` : 'Cobros pendientes',
      icon: XCircle,
      border: 'border-zinc-800 hover:border-rose-500/60',
      activeBorder: 'border-rose-500 bg-rose-950/20',
      iconBg: 'bg-rose-500/10 text-rose-400 border border-rose-500/30',
      badgeColor: 'text-rose-400',
      filterKey: 'NO_VIGENTE'
    },
    {
      id: 'RECAUDACION',
      title: 'Ingresos del Mes',
      value: formatCurrency(stats.monthly_income || 0),
      sub: `${stats.income_by_method?.length || 0} medios usados`,
      icon: DollarSign,
      border: 'border-zinc-800 hover:border-cyan-500/60',
      activeBorder: '',
      iconBg: 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30',
      badgeColor: 'text-cyan-400',
      isStatOnly: true
    },
    {
      id: 'TODOS',
      title: 'Total de Socios',
      value: stats.total_members || 0,
      sub: `${stats.total_activos || 0} activos`,
      icon: Users,
      border: 'border-zinc-800 hover:border-zinc-600',
      activeBorder: 'border-zinc-400 bg-zinc-800/40',
      iconBg: 'bg-zinc-800 text-zinc-300 border border-zinc-700',
      badgeColor: 'text-zinc-300',
      filterKey: 'ALL'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2.5 sm:gap-3.5 mb-5 sm:mb-6">
      {cards.map((card, index) => {
        const Icon = card.icon;
        const isSelected = activeFilter === card.filterKey;
        const isLastOddMobile = index === cards.length - 1;

        return (
          <div
            key={card.id}
            onClick={() => {
              if (!card.isStatOnly && onFilterChange && card.filterKey) {
                onFilterChange(card.filterKey);
              }
            }}
            className={`p-3 sm:p-4 rounded-none border bg-zinc-900/80 transition-all duration-150 ${
              isLastOddMobile ? 'col-span-2 md:col-span-1' : ''
            } ${
              isSelected && !card.isStatOnly ? card.activeBorder : card.border
            } ${!card.isStatOnly ? 'cursor-pointer active:scale-[0.99]' : ''}`}
          >
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="font-bold text-[11px] sm:text-xs tracking-wider uppercase text-zinc-300 leading-tight">{card.title}</span>
              <div className={`w-6 h-6 sm:w-7 sm:h-7 shrink-0 rounded-none flex items-center justify-center ${card.iconBg}`}>
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>
            <div className="text-xl sm:text-2xl font-black text-white tracking-tight leading-none break-words">{card.value}</div>
            <div className="mt-2 text-[11px] sm:text-xs text-zinc-400 flex flex-wrap items-center justify-between gap-1">
              <span>{card.sub}</span>
              {!card.isStatOnly && isSelected && (
                <span className="text-[10px] uppercase font-bold text-zinc-200 bg-zinc-800 px-1.5 py-0.5 rounded-none border border-zinc-700">
                  Filtro activo
                </span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
