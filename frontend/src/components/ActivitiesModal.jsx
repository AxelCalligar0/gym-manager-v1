import React, { useState } from 'react';
import { X, Layers, Plus, Edit2, Check, DollarSign } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export default function ActivitiesModal({
  isOpen,
  onClose,
  activities,
  onActivityChanged
}) {
  const [editingId, setEditingId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editName, setEditName] = useState('');

  // Form para crear nueva actividad
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleStartEdit = (act) => {
    setEditingId(act.id);
    setEditName(act.name);
    setEditPrice(act.price.toString());
  };

  const handleSaveEdit = async (actId) => {
    if (!editName.trim() || !editPrice) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/activities/${actId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName.trim(),
          price: Number(editPrice)
        })
      });
      if (!res.ok) throw new Error('Error al actualizar actividad');
      setEditingId(null);
      onActivityChanged();
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateActivity = async (e) => {
    e.preventDefault();
    if (!newName.trim() || !newPrice) {
      setError('Nombre y precio mensual son obligatorios');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/activities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          price: Number(newPrice),
          description: newDesc.trim()
        })
      });
      if (!res.ok) throw new Error('Error al crear la actividad');

      setNewName('');
      setNewPrice('');
      setNewDesc('');
      setIsCreating(false);
      onActivityChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteActivity = async (id) => {
    if (!confirm('¿Seguro que deseas desactivar esta actividad?')) return;
    try {
      await fetch(`/api/activities/${id}`, { method: 'DELETE' });
      onActivityChanged();
    } catch (err) {
      alert(err.message);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-xl bg-zinc-900 border border-zinc-700 rounded-2xl shadow-2xl overflow-hidden max-h-[85vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-900/60">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-cyan-500/20 text-cyan-400">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-white text-base">Planes y Actividades del Gimnasio</h3>
              <p className="text-xs text-zinc-400">Todas las cuotas tienen duración mensual (1 mes)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-4">
          
          {/* Top action: Add new */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Actividades Disponibles ({activities.length})
            </span>
            <button
              onClick={() => setIsCreating(!isCreating)}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isCreating ? 'Cancelar' : 'Nueva Actividad'}</span>
            </button>
          </div>

          {/* New Activity Form */}
          {isCreating && (
            <form onSubmit={handleCreateActivity} className="p-4 bg-zinc-950/70 border border-cyan-500/30 rounded-xl space-y-3 animate-fade-in">
              <h4 className="text-xs font-bold text-cyan-400">Agregar Nueva Cuota o Actividad</h4>
              {error && <p className="text-xs text-rose-400">{error}</p>}
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">Nombre</label>
                  <input
                    type="text"
                    placeholder="Ej: Funcional + Musculación"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-zinc-400 mb-1">Monto Mensual ($)</label>
                  <input
                    type="number"
                    min="0"
                    step="100"
                    placeholder="Ej: 26000"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-emerald-400 font-bold focus:outline-none focus:border-cyan-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">Descripción corta (opcional)</label>
                <input
                  type="text"
                  placeholder="Ej: Incluye 3 clases semanales"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-2.5 py-1.5 text-xs text-zinc-300 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-4 py-1.5 text-xs font-semibold text-zinc-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg"
                >
                  {loading ? 'Guardando...' : 'Crear'}
                </button>
              </div>
            </form>
          )}

          {/* List of activities */}
          <div className="divide-y divide-zinc-800/80 border border-zinc-800 rounded-xl overflow-hidden bg-zinc-950/40">
            {activities.map((act) => {
              const isEditing = editingId === act.id;

              return (
                <div key={act.id} className="p-3.5 flex items-center justify-between gap-3 hover:bg-zinc-800/30 transition-colors">
                  
                  {isEditing ? (
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white"
                      />
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                        <input
                          type="number"
                          value={editPrice}
                          onChange={(e) => setEditPrice(e.target.value)}
                          className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-emerald-400 font-bold w-full"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="font-semibold text-sm text-white">{act.name}</div>
                      {act.description && (
                        <div className="text-xs text-zinc-400">{act.description}</div>
                      )}
                      <div className="text-[11px] text-cyan-400/80 mt-0.5">Duración: 1 mes</div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    {!isEditing && (
                      <span className="text-base font-bold text-emerald-400">
                        {formatCurrency(act.price)}
                      </span>
                    )}

                    {isEditing ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleSaveEdit(act.id)}
                          className="p-1.5 text-emerald-400 hover:bg-emerald-500/10 rounded"
                          title="Guardar"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-1.5 text-zinc-400 hover:bg-zinc-800 rounded"
                          title="Cancelar"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleStartEdit(act)}
                          className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors"
                          title="Modificar precio o nombre"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteActivity(act.id)}
                          className="p-1.5 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded transition-colors"
                          title="Desactivar actividad"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                </div>
              );
            })}
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-zinc-800 bg-zinc-900/60 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
          >
            Listo
          </button>
        </div>

      </div>
    </div>
  );
}
