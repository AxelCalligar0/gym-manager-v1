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
      border: 'border-emerald-500/30 hover:border-emerald-500/60',
      activeRing: 'ring-2 ring-emerald-500 bg-emerald-950/20',
      iconBg: 'bg-emerald-500/20 text-emerald-400',
      badgeColor: 'text-emerald-400',
      filterKey: 'VIGENTE'
    },
    {
      id: 'POR_VENCER',
      title: 'Por Vencer (≤ 5 días)',
      value: stats.por_vencer || 0,
      sub: 'Avisar por WhatsApp',
      icon: AlertTriangle,
      border: 'border-amber-500/30 hover:border-amber-500/60',
      activeRing: 'ring-2 ring-amber-500 bg-amber-950/20',
      iconBg: 'bg-amber-500/20 text-amber-400',
      badgeColor: 'text-amber-400',
      filterKey: 'POR_VENCER'
    },
    {
      id: 'NO_VIGENTE',
      title: 'No Vigentes / Vencidas',
      value: stats.total_no_vigentes !== undefined ? stats.total_no_vigentes : ((stats.no_vigentes || 0) + (stats.sin_cuota || 0)),
      sub: stats.sin_cuota ? `${stats.no_vigentes || 0} vencidas • ${stats.sin_cuota} sin cuota` : 'Cobros pendientes',
      icon: XCircle,
      border: 'border-rose-500/30 hover:border-rose-500/60',
      activeRing: 'ring-2 ring-rose-500 bg-rose-950/20',
      iconBg: 'bg-rose-500/20 text-rose-400',
      badgeColor: 'text-rose-400',
      filterKey: 'NO_VIGENTE'
    },
    {
      id: 'RECAUDACION',
      title: 'Ingresos del Mes',
      value: formatCurrency(stats.monthly_income || 0),
      sub: `${stats.income_by_method?.length || 0} medios usados`,
      icon: DollarSign,
      border: 'border-cyan-500/30 hover:border-cyan-500/60',
      activeRing: '',
      iconBg: 'bg-cyan-500/20 text-cyan-400',
      badgeColor: 'text-cyan-400',
      isStatOnly: true
    },
    {
      id: 'TODOS',
      title: 'Total de Socios',
      value: stats.total_members || 0,
      sub: `${stats.total_activos || 0} activos`,
      icon: Users,
      border: 'border-zinc-700 hover:border-zinc-500',
      activeRing: 'ring-2 ring-zinc-400 bg-zinc-800/40',
      iconBg: 'bg-zinc-800 text-zinc-300',
      badgeColor: 'text-zinc-300',
      filterKey: 'ALL'
    }
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3.5 mb-6">
      {cards.map((card) => {
        const Icon = card.icon;
        const isSelected = activeFilter === card.filterKey;

        return (
          <div
            key={card.id}
            onClick={() => {
              if (!card.isStatOnly && onFilterChange && card.filterKey) {
                onFilterChange(card.filterKey);
              }
            }}
            className={`p-4 rounded-xl border bg-zinc-900/70 backdrop-blur-sm transition-all duration-200 ${
              card.border
            } ${!card.isStatOnly ? 'cursor-pointer' : ''} ${
              isSelected ? card.activeRing : ''
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="font-bebas text-sm tracking-wider uppercase text-zinc-300 truncate">{card.title}</span>
              <div className={`p-2 rounded-lg ${card.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-bebas text-white tracking-wider leading-none">{card.value}</div>
            <div className="mt-2 text-xs text-zinc-400 flex items-center justify-between">
              <span>{card.sub}</span>
              {!card.isStatOnly && isSelected && (
                <span className="text-[10px] uppercase font-bold text-zinc-300 bg-zinc-800 px-1.5 py-0.5 rounded">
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
