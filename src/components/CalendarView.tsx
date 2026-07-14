'use client';

import { useState } from 'react';
import { Outfit } from '@/lib/models/Outfit';
import { CalendarEntry } from '@/lib/models/CalendarEntry';
import { ClothingItem } from '@/lib/models/ClothingItem';

const DOW = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
const MONTHS = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

function dateKey(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function CalendarView({
  outfits,
  items,
  calendar,
  onAssign,
  onUnassign,
}: {
  outfits: Outfit[];
  items: ClothingItem[];
  calendar: CalendarEntry[];
  onAssign: (date: string, outfitId: string) => void;
  onUnassign: (date: string) => void;
}) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [selected, setSelected] = useState<string | null>(null);

  const byId = new Map(items.map((i) => [i.id, i]));
  const entryByDate = new Map(calendar.map((c) => [c.entryDate, c]));

  const first = new Date(year, month, 1);
  let startDow = first.getDay();
  startDow = startDow === 0 ? 6 : startDow - 1;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayKey = dateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const cells: React.ReactNode[] = [];
  for (let i = 0; i < startDow; i++) cells.push(<div key={`e${i}`} />);
  for (let d = 1; d <= daysInMonth; d++) {
    const key = dateKey(year, month, d);
    const entry = entryByDate.get(key);
    const outfit = entry ? outfits.find((o) => o.id === entry.outfitId) : null;
    const thumbItem = outfit?.layers[0] ? byId.get(outfit.layers[0].itemId) : null;
    const isToday = key === todayKey;
    const isSelected = key === selected;
    cells.push(
      <button
        key={key}
        onClick={() => setSelected(selected === key ? null : key)}
        className={`relative aspect-square rounded-lg border text-[11px] flex items-center justify-center overflow-hidden ${
          isToday ? 'border-plum border-2' : 'border-line'
        } ${isSelected ? 'outline outline-2 outline-plum outline-offset-1' : ''} ${outfit ? '' : 'bg-card'}`}
      >
        {outfit && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={thumbItem?.imageUrl}
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          />
        )}
        <span className={outfit ? 'relative bg-ink/55 text-white px-1 rounded font-bold' : ''}>{d}</span>
      </button>
    );
  }

  const selectedEntry = selected ? entryByDate.get(selected) : null;
  const selectedOutfit = selectedEntry ? outfits.find((o) => o.id === selectedEntry.outfitId) : null;
  const niceDate = selected ? selected.split('-').reverse().join('/') : '';

  return (
    <div>
      <h2 className="font-display font-semibold text-xl mb-1">Calendario</h2>
      <p className="text-sm text-inksoft mb-4">Planificá tus looks con anticipación.</p>

      <div className="flex items-center justify-between mb-3">
        <button
          onClick={() => {
            if (month === 0) { setMonth(11); setYear(year - 1); } else setMonth(month - 1);
            setSelected(null);
          }}
          className="w-8 h-8 rounded-lg border border-line text-plum"
        >
          ‹
        </button>
        <div className="font-display font-semibold">
          {MONTHS[month]} {year}
        </div>
        <button
          onClick={() => {
            if (month === 11) { setMonth(0); setYear(year + 1); } else setMonth(month + 1);
            setSelected(null);
          }}
          className="w-8 h-8 rounded-lg border border-line text-plum"
        >
          ›
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1.5 mb-5">
        {DOW.map((d) => (
          <div key={d} className="text-center text-[9.5px] font-bold uppercase text-inksoft">
            {d}
          </div>
        ))}
        {cells}
      </div>

      {selected && (
        <div className="bg-card border border-line rounded-2xl p-3.5">
          {selectedOutfit ? (
            <>
              <h4 className="text-sm font-bold mb-2.5">
                {niceDate} · {selectedOutfit.name}
              </h4>
              <button
                onClick={() => {
                  onUnassign(selected);
                }}
                className="w-full border-2 border-dashed border-gold rounded-full py-2 text-xs font-semibold"
              >
                Quitar de este día
              </button>
            </>
          ) : outfits.length === 0 ? (
            <>
              <h4 className="text-sm font-bold mb-1.5">{niceDate}</h4>
              <p className="text-xs text-inksoft">
                Todavía no tenés outfits guardados. Armá uno en la pestaña &quot;Armar&quot;.
              </p>
            </>
          ) : (
            <>
              <h4 className="text-sm font-bold mb-2.5">Elegí un outfit para el {niceDate}</h4>
              <div className="flex flex-col gap-2">
                {outfits.map((o) => {
                  const thumbItem = o.layers[0] ? byId.get(o.layers[0].itemId) : null;
                  return (
                    <button
                      key={o.id}
                      onClick={() => onAssign(selected, o.id)}
                      className="flex items-center gap-2.5 p-2 rounded-lg bg-bone"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={thumbItem?.imageUrl} alt="" className="w-10 h-10 rounded-lg object-cover bg-white" />
                      <span className="text-xs font-semibold">{o.name}</span>
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
