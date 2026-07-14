'use client';

import { useState } from 'react';
import { ClothingItem } from '@/lib/models/ClothingItem';
import { ClothingCategory } from '@/types/database.types';
import { AddItemModal } from './AddItemModal';

const CATEGORIES: ClothingCategory[] = [
  'Tops',
  'Pantalones',
  'Vestidos',
  'Faldas',
  'Abrigos',
  'Zapatos',
  'Accesorios',
];

export function ClosetView({
  items,
  onAdd,
  onToggleStatus,
  onRemove,
}: {
  items: ClothingItem[];
  onAdd: (file: File, name: string, category: ClothingCategory) => Promise<void>;
  onToggleStatus: (item: ClothingItem) => void;
  onRemove: (item: ClothingItem) => void;
}) {
  const [filterCat, setFilterCat] = useState<ClothingCategory | 'Todas'>('Todas');
  const [onlyClean, setOnlyClean] = useState(false);
  const [showModal, setShowModal] = useState(false);

  let filtered = items;
  if (filterCat !== 'Todas') filtered = filtered.filter((i) => i.category === filterCat);
  if (onlyClean) filtered = filtered.filter((i) => i.isClean);

  const cats = filterCat === 'Todas' ? CATEGORIES : [filterCat];

  return (
    <div>
      <h2 className="font-display font-semibold text-xl mb-1">Mi clóset</h2>
      <p className="text-sm text-inksoft mb-4">
        {items.length} prenda{items.length === 1 ? '' : 's'} guardadas
      </p>

      <div className="flex gap-2 mb-4">
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 rounded-full bg-plum text-bone text-sm font-semibold"
        >
          + Agregar prenda
        </button>
        <button
          onClick={() => setOnlyClean(!onlyClean)}
          className="px-4 py-2.5 rounded-full border-2 border-dashed border-gold text-sm font-semibold"
        >
          {onlyClean ? '✓ ' : ''}Solo limpias
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        <Chip active={filterCat === 'Todas'} onClick={() => setFilterCat('Todas')}>
          Todas
        </Chip>
        {CATEGORIES.map((c) => (
          <Chip key={c} active={filterCat === c} onClick={() => setFilterCat(c)}>
            {c}
          </Chip>
        ))}
      </div>

      {items.length === 0 && (
        <Empty title="Tu clóset está vacío" subtitle="Agregá tu primera prenda para empezar a armar outfits." />
      )}
      {items.length > 0 && filtered.length === 0 && <Empty title="Nada por acá" subtitle="Probá otro filtro." />}

      {cats.map((cat) => {
        const list = filtered.filter((i) => i.category === cat);
        if (list.length === 0) return null;
        return (
          <div key={cat} className="mb-6">
            <div className="text-[11px] uppercase tracking-wider font-bold text-inksoft mb-2">
              {cat} · {list.length}
            </div>
            <div className="rack-line mb-3" />
            <div className="grid grid-cols-3 gap-2.5">
              {list.map((item) => (
                <GarmentCard key={item.id} item={item} onToggleStatus={onToggleStatus} onRemove={onRemove} />
              ))}
            </div>
          </div>
        );
      })}

      {showModal && (
        <AddItemModal
          categories={CATEGORIES}
          onClose={() => setShowModal(false)}
          onSave={async (file, name, category) => {
            await onAdd(file, name, category);
            setShowModal(false);
          }}
        />
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex-none px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border ${
        active ? 'bg-plum border-plum text-bone' : 'bg-card border-line text-inksoft'
      }`}
    >
      {children}
    </button>
  );
}

function Empty({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="text-center py-12 px-4 text-inksoft">
      <div className="font-display italic text-lg text-plum mb-1.5">{title}</div>
      {subtitle}
    </div>
  );
}

function GarmentCard({
  item,
  onToggleStatus,
  onRemove,
}: {
  item: ClothingItem;
  onToggleStatus: (item: ClothingItem) => void;
  onRemove: (item: ClothingItem) => void;
}) {
  return (
    <div className="relative bg-card border border-line rounded-xl p-1.5">
      <button
        onClick={() => {
          if (confirm('¿Eliminar esta prenda del clóset?')) onRemove(item);
        }}
        className="absolute top-1.5 left-1.5 w-5 h-5 rounded-full bg-ink/55 text-white text-[10px] flex items-center justify-center z-10"
      >
        ✕
      </button>
      <button
        onClick={() => onToggleStatus(item)}
        className={`absolute top-1.5 right-1.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full z-10 ${
          item.isClean ? 'bg-moss/15 text-moss' : 'bg-rust/15 text-rust'
        }`}
      >
        {item.isClean ? 'Limpia' : 'Sucia'}
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={item.imageUrl} alt={item.name} className="w-full aspect-square object-cover rounded-lg bg-white" />
      <div className="text-[11.5px] font-semibold mt-1.5 leading-tight truncate">{item.name}</div>
    </div>
  );
}
