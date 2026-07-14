'use client';

export type Tab = 'closet' | 'builder' | 'outfits' | 'calendar' | 'profile';

const TABS: { key: Tab; label: string }[] = [
  { key: 'closet', label: 'Clóset' },
  { key: 'builder', label: 'Armar' },
  { key: 'outfits', label: 'Outfits' },
  { key: 'calendar', label: 'Calendario' },
  { key: 'profile', label: 'Perfil' },
];

export function TabBar({ active, onChange }: { active: Tab; onChange: (t: Tab) => void }) {
  return (
    <nav className="sticky bottom-0 bg-card border-t-2 border-dashed border-gold flex px-1.5 pt-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
      {TABS.map((t) => (
        <button
          key={t.key}
          onClick={() => onChange(t.key)}
          className={`flex-1 text-[10px] font-medium py-1.5 rounded-xl tracking-wide ${
            active === t.key ? 'text-plum bg-plum/10' : 'text-inksoft'
          }`}
        >
          {t.label}
        </button>
      ))}
    </nav>
  );
}
