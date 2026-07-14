'use client';

import { useRef, useState } from 'react';
import { Profile } from '@/lib/models/Profile';

export function ProfileView({
  profile,
  onUpdatePhoto,
  onSignOut,
}: {
  profile: Profile | null;
  onUpdatePhoto: (file: File) => Promise<void>;
  onSignOut: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      await onUpdatePhoto(file);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <h2 className="font-display font-semibold text-xl mb-1">Perfil</h2>
      <p className="text-sm text-inksoft mb-4">Esta foto es la base para armar tus outfits.</p>

      <label className="block w-full max-w-[280px] mx-auto aspect-[3/4] rounded-2xl border-2 border-dashed border-gold bg-card overflow-hidden flex items-center justify-center cursor-pointer mb-4">
        {profile?.photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={profile.photoUrl} alt="Tu foto" className="w-full h-full object-cover" />
        ) : (
          <span className="text-inksoft text-sm text-center px-6">
            📸
            <br />
            Subí una foto de cuerpo entero, de frente
          </span>
        )}
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
      </label>

      <div className="flex justify-center gap-3 mb-10">
        <button
          onClick={() => fileRef.current?.click()}
          disabled={busy}
          className="px-5 py-2.5 rounded-full border-2 border-dashed border-gold text-sm font-semibold disabled:opacity-50"
        >
          {busy ? 'Subiendo…' : profile?.photoUrl ? 'Cambiar foto' : 'Subir foto'}
        </button>
      </div>

      <div className="text-center">
        <button onClick={onSignOut} className="text-sm text-rust font-semibold">
          Cerrar sesión
        </button>
      </div>
    </div>
  );
}
