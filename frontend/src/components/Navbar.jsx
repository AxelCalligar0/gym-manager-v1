import React from 'react';
import { UserPlus, CreditCard, Layers, Download, RefreshCw } from 'lucide-react';
import SamuraiIcon from './SamuraiIcon';

export default function Navbar({ onOpenNewMember, onOpenNewPayment, onOpenActivities, onRefresh, onExportCSV, isRefreshing }) {
  return (
    <header className="border-b border-zinc-800 bg-jp-header backdrop-blur sticky top-0 z-30 safe-top">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        {/* Top Row: Brand + Desktop/Tablet Actions + Mobile Utility Icons */}
        <div className="h-14 sm:h-16 flex items-center justify-between gap-2">
          {/* Brand */}
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-9 h-9 sm:w-10 sm:h-10 shrink-0 rounded-none bg-rose-600 flex items-center justify-center border border-rose-500/40 text-white">
              <SamuraiIcon className="w-5 h-5 sm:w-6 sm:h-6 stroke-[2]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-black text-lg sm:text-xl text-white tracking-widest leading-none">MUSASHI</span>
              </div>
              <p className="text-[11px] text-zinc-400 hidden lg:block">Control de Cuotas, Pagos y Vigencias de Gym</p>
            </div>
          </div>

          {/* Mobile Utility Buttons (< md) */}
          <div className="flex md:hidden items-center gap-2 shrink-0">
            <button
              onClick={onExportCSV}
              title="Exportar socios y cuotas a Excel (CSV)"
              aria-label="Exportar CSV"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-none border border-zinc-800 transition-colors"
            >
              <Download className="w-4 h-4 text-zinc-400" />
            </button>

            <button
              onClick={onRefresh}
              title="Actualizar datos"
              aria-label="Actualizar datos"
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-none border border-zinc-800 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
            </button>
          </div>

          {/* Tablet & Desktop Action Buttons (>= md) */}
          <div className="hidden md:flex items-center gap-2 lg:gap-3 shrink-0">
            <button
              onClick={onRefresh}
              title="Actualizar datos"
              aria-label="Actualizar datos"
              className="p-2 min-h-[38px] text-zinc-400 hover:text-white bg-zinc-900 hover:bg-zinc-800 rounded-none border border-zinc-800 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
            </button>

            <button
              onClick={onExportCSV}
              title="Exportar socios y cuotas a Excel (CSV)"
              className="flex items-center gap-1.5 px-2.5 lg:px-3 py-2 min-h-[38px] text-xs font-bold tracking-wider text-zinc-300 bg-zinc-900 hover:bg-zinc-800 rounded-none border border-zinc-800 transition-colors"
            >
              <Download className="w-3.5 h-3.5 text-zinc-400" />
              <span className="hidden xl:inline">EXPORTAR CSV</span>
              <span className="xl:hidden">CSV</span>
            </button>

            <button
              onClick={onOpenActivities}
              className="flex items-center gap-1.5 px-2.5 lg:px-3 py-2 min-h-[38px] text-xs font-bold tracking-wider text-zinc-200 bg-zinc-900 hover:bg-zinc-800 rounded-none border border-zinc-800 hover:border-zinc-700 transition-colors"
            >
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden xl:inline">PLANES & ACTIVIDADES</span>
              <span className="xl:hidden">PLANES</span>
            </button>

            <button
              onClick={onOpenNewMember}
              className="flex items-center gap-1.5 px-2.5 lg:px-3 py-2 min-h-[38px] text-xs font-bold tracking-wider text-zinc-200 bg-zinc-900 hover:bg-zinc-800 rounded-none border border-zinc-800 hover:border-zinc-700 transition-colors"
            >
              <UserPlus className="w-3.5 h-3.5 text-zinc-400" />
              <span>NUEVO SOCIO</span>
            </button>

            <button
              onClick={() => onOpenNewPayment()}
              className="flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-bold tracking-widest text-zinc-950 bg-emerald-400 hover:bg-emerald-300 rounded-none border border-emerald-400 transition-all active:translate-y-px"
            >
              <CreditCard className="w-4 h-4" />
              <span>COBRAR CUOTA</span>
            </button>
          </div>
        </div>

        {/* Mobile Primary Action Bar (< md, optimized for iPhone 15 390px) */}
        <div className="grid grid-cols-3 gap-2 pb-3 pt-1 md:hidden">
          <button
            onClick={onOpenActivities}
            className="min-h-[42px] flex items-center justify-center gap-1.5 px-2 py-2 text-[11px] font-bold tracking-wider text-zinc-200 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-800 rounded-none border border-zinc-800 transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">PLANES</span>
          </button>

          <button
            onClick={onOpenNewMember}
            className="min-h-[42px] flex items-center justify-center gap-1.5 px-2 py-2 text-[11px] font-bold tracking-wider text-zinc-200 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-800 rounded-none border border-zinc-800 transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5 text-zinc-300 shrink-0" />
            <span className="truncate">+ SOCIO</span>
          </button>

          <button
            onClick={() => onOpenNewPayment()}
            className="min-h-[42px] flex items-center justify-center gap-1.5 px-2 py-2 text-[11px] font-bold tracking-wider text-zinc-950 bg-emerald-400 hover:bg-emerald-300 active:bg-emerald-300 rounded-none border border-emerald-400 transition-colors"
          >
            <CreditCard className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">COBRAR</span>
          </button>
        </div>
      </div>
    </header>
  );
}
