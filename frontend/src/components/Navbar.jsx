import React from 'react';
import { UserPlus, CreditCard, Layers, Download, RefreshCw } from 'lucide-react';
import SamuraiIcon from './SamuraiIcon';

export default function Navbar({ onOpenNewMember, onOpenNewPayment, onOpenActivities, onRefresh, onExportCSV, isRefreshing }) {
  return (
    <header className="border-b border-zinc-800 bg-zinc-900/80 backdrop-blur sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-rose-500 to-red-400 flex items-center justify-center shadow-lg shadow-rose-500/20 text-zinc-950">
            <SamuraiIcon className="w-6 h-6 stroke-[2]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bebas text-2xl text-white tracking-widest leading-none">MUSASHI</span>
            </div>
            <p className="text-[11px] text-zinc-400 hidden sm:block">Control de Cuotas, Pagos y Vigencias de Gym</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={onRefresh}
            title="Actualizar datos"
            className="p-2 text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
          </button>

          <button
            onClick={onExportCSV}
            title="Exportar socios y cuotas a Excel (CSV)"
            className="hidden md:flex items-center gap-1.5 px-3 py-2 text-xs font-bebas tracking-wider text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-lg border border-zinc-700 transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-zinc-400" />
            <span>EXPORTAR CSV</span>
          </button>

          <button
            onClick={onOpenActivities}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bebas tracking-wider text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-lg border border-zinc-700 transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">PLANES & ACTIVIDADES</span>
            <span className="sm:hidden">PLANES</span>
          </button>

          <button
            onClick={onOpenNewMember}
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-bebas tracking-wider text-zinc-200 bg-zinc-800 hover:bg-zinc-700 rounded-lg border border-zinc-700 transition-colors"
          >
            <UserPlus className="w-3.5 h-3.5 text-gray-400" />
            <span className="hidden sm:inline">NUEVO SOCIO</span>
            <span className="sm:hidden">+ SOCIO</span>
          </button>

          <button
            onClick={() => onOpenNewPayment()}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bebas tracking-widest text-zinc-950 bg-gradient-to-r from-emerald-400 to-teal-300 hover:from-emerald-300 hover:to-teal-200 rounded-lg shadow-md shadow-emerald-500/20 transition-all active:scale-95"
          >
            <CreditCard className="w-4 h-4" />
            <span>COBRAR CUOTA</span>
          </button>
        </div>

      </div>
    </header>
  );
}
