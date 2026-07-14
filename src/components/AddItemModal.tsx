'use client';

import { useState } from 'react';
import { ClothingCategory } from '@/types/database.types';

export function AddItemModal({
  categories,
  onClose,
  onSave,
}: {
  categories: ClothingCategory[];
  onClose: () => void;
  onSave: (file: File, name: string, category: ClothingCategory) => Promise<void>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ClothingCategory>(categories[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    setPreview(URL.createObjectURL(f));
  }

  async function handleSave() {
    setError(null);
    if (!file) return setError('Agregá una foto de la prenda');
    if (!name.trim()) return setError('Ponele un nombre');
    setBusy(true);
    try {
      await onSave(file, name.trim(), category);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo guardar');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 bg-ink/50 z-50 flex items-end justify-center" onClick={onClose}>
      <div
        className="bg-bone w-full max-w-[520px] rounded-t-[22px] border-t-[3px] border-dashed border-gold p-5 pb-8 max-h-[88vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute right-8 text-xl text-inksoft">
          ✕
        </button>
        <h3 className="font-display font-semibold text-lg mb-4">Nueva prenda</h3>

        <label className="block text-[11px] font-bold uppercase tracking-wide text-inksoft mb-1.5">Foto</label>
        <label className="block border-2 border-dashed border-line rounded-2xl p-4 text-center bg-card cursor-pointer mb-4">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="preview" className="max-h-40 mx-auto rounded-lg" />
          ) : (
            <>
              <div className="text-2xl">📷</div>
              <div className="text-xs text-inksoft mt-1">Tocá para subir una foto</div>
            </>
          )}
          <input type="file" accept="image/*" className="hidden" onChange={handleFile} />
        </label>

        <label className="block text-[11px] font-bold uppercase tracking-wide text-inksoft mb-1.5">Nombre</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ej: Blusa blanca"
          className="w-full px-3 py-2.5 rounded-lg border border-line bg-card text-sm mb-4"
        />

        <label className="block text-[11px] font-bold uppercase tracking-wide text-inksoft mb-1.5">Categoría</label>
        <div className="grid grid-cols-3 gap-2 mb-5">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`py-2 rounded-lg text-xs font-semibold border ${
                category === c ? 'bg-plum border-plum text-bone' : 'bg-card border-line'
              }`}
            >
              {c}
            </button>
          ))}
        </div>

        {error && <p className="text-rust text-xs mb-3">{error}</p>}

        <div className="flex gap-2.5">
          <button
            onClick={handleSave}
            disabled={busy}
            className="flex-1 bg-plum text-bone rounded-full py-2.5 font-semibold text-sm disabled:opacity-50"
          >
            {busy ? 'Guardando…' : 'Guardar'}
          </button>
          <button onClick={onClose} className="flex-1 border-2 border-dashed border-gold rounded-full py-2.5 font-semibold text-sm">
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
}
