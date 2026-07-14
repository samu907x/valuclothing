'use client';

import { useRef, useState } from 'react';
import { ClothingItem } from '@/lib/models/ClothingItem';
import { Outfit } from '@/lib/models/Outfit';
import { OutfitLayer } from '@/lib/models/OutfitLayer';

export function BuilderView({
  items,
  profilePhotoUrl,
  userId,
  onSave,
}: {
  items: ClothingItem[];
  profilePhotoUrl: string | null;
  userId: string;
  onSave: (outfit: Outfit) => Promise<Outfit>;
}) {
  const [outfit, setOutfit] = useState(
    () => new Outfit({ id: 'draft', userId, name: '' })
  );
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [saving, setSaving] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ id: string; startX: number; startY: number; moved: boolean } | null>(null);

  const selected = outfit.layers.find((l) => l.id === selectedId) ?? null;

  function addLayer(itemId: string) {
    const layer = new OutfitLayer({ id: crypto.randomUUID(), itemId, z: outfit.nextZIndex });
    const updated = cloneOutfit(outfit);
    updated.addLayer(layer);
    setOutfit(updated);
    setSelectedId(layer.id);
  }

  function updateLayer(id: string, mutate: (l: OutfitLayer) => void) {
    const updated = cloneOutfit(outfit);
    const layer = updated.layers.find((l) => l.id === id);
    if (layer) mutate(layer);
    setOutfit(updated);
  }

  function removeLayer(id: string) {
    const updated = cloneOutfit(outfit);
    updated.removeLayer(id);
    setOutfit(updated);
    setSelectedId(null);
  }

  function onPointerDown(e: React.PointerEvent, layerId: string) {
    e.stopPropagation();
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragState.current = { id: layerId, startX: e.clientX, startY: e.clientY, moved: false };
    const layer = outfit.layers.find((l) => l.id === layerId);
    if (!layer) return;
    const startX = layer.x;
    const startY = layer.y;
    const el = e.currentTarget as HTMLElement;

    function move(ev: PointerEvent) {
      if (!dragState.current) return;
      const dx = ((ev.clientX - dragState.current.startX) / rect!.width) * 100;
      const dy = ((ev.clientY - dragState.current.startY) / rect!.height) * 100;
      if (Math.abs(dx) > 1 || Math.abs(dy) > 1) dragState.current.moved = true;
      const nx = Math.max(0, Math.min(100, startX + dx));
      const ny = Math.max(0, Math.min(100, startY + dy));
      el.style.left = `${nx}%`;
      el.style.top = `${ny}%`;
      el.dataset.nx = String(nx);
      el.dataset.ny = String(ny);
    }
    function up() {
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      if (dragState.current?.moved) {
        const nx = parseFloat(el.dataset.nx ?? String(startX));
        const ny = parseFloat(el.dataset.ny ?? String(startY));
        updateLayer(layerId, (l) => l.moveTo(nx, ny));
      }
      setSelectedId(layerId);
      dragState.current = null;
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerup', up);
  }

  async function handleSave() {
    if (outfit.isEmpty) return;
    setSaving(true);
    try {
      const toSave = cloneOutfit(outfit);
      toSave.name = name.trim() || 'Outfit sin nombre';
      await onSave(toSave);
      setOutfit(new Outfit({ id: 'draft', userId, name: '' }));
      setName('');
      setSelectedId(null);
    } finally {
      setSaving(false);
    }
  }

  const byId = new Map(items.map((i) => [i.id, i]));

  return (
    <div>
      <h2 className="font-display font-semibold text-xl mb-1">Armar outfit</h2>
      <p className="text-sm text-inksoft mb-4">Tocá una prenda para agregarla, arrastrala para acomodarla.</p>

      <div
        ref={canvasRef}
        className="relative w-full max-w-[420px] mx-auto aspect-[3/4] bg-card border-2 border-dashed border-gold rounded-2xl overflow-hidden mb-4"
        onPointerDown={() => setSelectedId(null)}
      >
        {profilePhotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profilePhotoUrl} alt="" className="absolute inset-0 w-full h-full object-contain pointer-events-none" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center text-center text-sm text-inksoft px-6">
            Subí tu foto en <b>&nbsp;Perfil&nbsp;</b> para ver el resultado acá
          </div>
        )}
        {outfit.layers
          .slice()
          .sort((a, b) => a.z - b.z)
          .map((l) => {
            const item = byId.get(l.itemId);
            if (!item) return null;
            return (
              <div
                key={l.id}
                onPointerDown={(e) => onPointerDown(e, l.id)}
                className={`absolute cursor-grab ${selectedId === l.id ? 'outline outline-2 outline-dashed outline-plum outline-offset-4' : ''}`}
                style={{
                  left: `${l.x}%`,
                  top: `${l.y}%`,
                  width: `${42 * l.scale}%`,
                  zIndex: l.z,
                  transform: `translate(-50%,-50%) rotate(${l.rot}deg)`,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.imageUrl} alt={item.name} className="w-full block pointer-events-none drop-shadow-lg" />
              </div>
            );
          })}
      </div>

      {selected && (
        <div className="bg-card border border-line rounded-2xl p-3.5 mb-4">
          <div className="flex items-center gap-2.5 mb-2">
            <label className="text-xs font-semibold text-inksoft w-14">Tamaño</label>
            <input
              type="range"
              min={20}
              max={200}
              value={Math.round(selected.scale * 100)}
              onChange={(e) => updateLayer(selected.id, (l) => l.resize(Number(e.target.value) / 100))}
              className="flex-1"
            />
          </div>
          <div className="flex items-center gap-2.5 mb-3">
            <label className="text-xs font-semibold text-inksoft w-14">Rotar</label>
            <input
              type="range"
              min={-45}
              max={45}
              value={selected.rot}
              onChange={(e) => updateLayer(selected.id, (l) => l.rotate(Number(e.target.value)))}
              className="flex-1"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => updateLayer(selected.id, (l) => l.bringToFront(outfit.nextZIndex))}
              className="flex-1 border-2 border-dashed border-gold rounded-full py-2 text-xs font-semibold"
            >
              Traer al frente
            </button>
            <button
              onClick={() => removeLayer(selected.id)}
              className="flex-1 bg-rust text-bone rounded-full py-2 text-xs font-semibold"
            >
              Quitar
            </button>
          </div>
        </div>
      )}

      <div className="flex gap-2.5 overflow-x-auto pb-2 mb-4">
        {items.length === 0 && <p className="text-sm text-inksoft">Agregá prendas en tu clóset primero</p>}
        {items.map((i) => (
          <button key={i.id} onClick={() => addLayer(i.id)} className="flex-none w-16 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={i.imageUrl} alt={i.name} className="w-16 h-16 object-cover rounded-lg border border-line bg-white" />
            <div className="text-[9.5px] text-inksoft mt-1 truncate">{i.name}</div>
          </button>
        ))}
      </div>

      <label className="block text-[11px] font-bold uppercase tracking-wide text-inksoft mb-1.5">
        Nombre del outfit
      </label>
      <input
        type="text"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Ej: Cita del viernes"
        className="w-full px-3 py-2.5 rounded-lg border border-line bg-card text-sm mb-4"
      />

      <div className="flex gap-2.5">
        <button
          onClick={handleSave}
          disabled={outfit.isEmpty || saving}
          className="flex-1 bg-plum text-bone rounded-full py-2.5 font-semibold text-sm disabled:opacity-40"
        >
          {saving ? 'Guardando…' : 'Guardar outfit'}
        </button>
        <button
          onClick={() => {
            if (outfit.layers.length && !confirm('¿Limpiar el outfit actual?')) return;
            setOutfit(new Outfit({ id: 'draft', userId, name: '' }));
            setSelectedId(null);
          }}
          className="flex-1 border-2 border-dashed border-gold rounded-full py-2.5 font-semibold text-sm"
        >
          Limpiar
        </button>
      </div>
    </div>
  );
}

function cloneOutfit(o: Outfit): Outfit {
  const copy = new Outfit({ id: o.id, userId: o.userId, name: o.name });
  copy.layers = o.layers.map(
    (l) => new OutfitLayer({ id: l.id, itemId: l.itemId, x: l.x, y: l.y, scale: l.scale, rot: l.rot, z: l.z })
  );
  return copy;
}
