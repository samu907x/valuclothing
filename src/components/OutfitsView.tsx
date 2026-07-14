'use client';

import { useState } from 'react';
import { Outfit } from '@/lib/models/Outfit';
import { ClothingItem } from '@/lib/models/ClothingItem';
import { OutfitPreview } from './OutfitPreview';

export function OutfitsView({
  outfits,
  items,
  profilePhotoUrl,
  onRemove,
  onMarkWorn,
  onSchedule,
}: {
  outfits: Outfit[];
  items: ClothingItem[];
  profilePhotoUrl: string | null;
  onRemove: (outfit: Outfit) => void;
  onMarkWorn: (outfit: Outfit) => void;
  onSchedule: (date: string, outfitId: string) => void;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [date, setDate] = useState('');
  const opened = outfits.find((o) => o.id === openId) ?? null;

  if (outfits.length === 0) {
    return (
      <div>
        <h2 className="font-display font-semibold text-xl mb-1">Mis outfits</h2>
        <div className="text-center py-12 px-4 text-inksoft">
          <div className="font-display italic text-lg text-plum mb-1.5">Todavía no armaste ninguno</div>
          Andá a &quot;Armar&quot; para crear tu primer outfit.
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display font-semibold text-xl mb-1">Mis outfits</h2>
      <p className="text-sm text-inksoft mb-4">
        {outfits.length} guardado{outfits.length === 1 ? '' : 's'}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {outfits.map((o) => (
          <button
            key={o.id}
            onClick={() => setOpenId(o.id)}
            className="bg-card border border-line rounded-2xl overflow-hidden text-left"
          >
            <OutfitPreview outfit={o} items={items} profilePhotoUrl={profilePhotoUrl} />
            <div className="px-2.5 py-2 text-xs font-semibold truncate">{o.name}</div>
          </button>
        ))}
      </div>

      {opened && (
        <div className="fixed inset-0 bg-ink/50 z-50 flex items-end justify-center" onClick={() => setOpenId(null)}>
          <div
            className="bg-bone w-full max-w-[520px] rounded-t-[22px] border-t-[3px] border-dashed border-gold p-5 pb-8 max-h-[88vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setOpenId(null)} className="absolute right-8 text-xl text-inksoft">
              ✕
            </button>
            <h3 className="font-display font-semibold text-lg mb-4">{opened.name}</h3>
            <div className="max-w-[260px] mx-auto mb-4">
              <OutfitPreview outfit={opened} items={items} profilePhotoUrl={profilePhotoUrl} />
            </div>

            <label className="block text-[11px] font-bold uppercase tracking-wide text-inksoft mb-1.5">
              Programar para una fecha
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-line bg-card text-sm mb-3"
            />
            <button
              onClick={() => {
                if (!date) return;
                onSchedule(date, opened.id);
                setOpenId(null);
              }}
              className="w-full border-2 border-dashed border-gold rounded-full py-2.5 font-semibold text-sm mb-3"
            >
              Programar
            </button>

            <button
              onClick={() => {
                onMarkWorn(opened);
                setOpenId(null);
              }}
              className="w-full bg-plum text-bone rounded-full py-2.5 font-semibold text-sm mb-3"
            >
              Marcar como usado hoy
            </button>

            <button
              onClick={() => {
                if (!confirm('¿Eliminar este outfit?')) return;
                onRemove(opened);
                setOpenId(null);
              }}
              className="w-full bg-rust text-bone rounded-full py-2.5 font-semibold text-sm"
            >
              Eliminar outfit
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
