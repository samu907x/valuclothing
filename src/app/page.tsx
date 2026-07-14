'use client';

import { useState } from 'react';
import { useAuth, useAppData } from '@/lib/hooks/useAppData';
import { AuthScreen } from '@/components/AuthScreen';
import { TabBar, Tab } from '@/components/TabBar';
import { ClosetView } from '@/components/ClosetView';
import { ProfileView } from '@/components/ProfileView';
import { BuilderView } from '@/components/BuilderView';
import { OutfitsView } from '@/components/OutfitsView';
import { CalendarView } from '@/components/CalendarView';

export default function Home() {
  const { userId, ready, signOut } = useAuth();

  if (!ready) return <CenteredMessage text="Cargando…" />;
  if (!userId) return <AuthScreen />;

  return <AppShell userId={userId} onSignOut={signOut} />;
}

function AppShell({ userId, onSignOut }: { userId: string; onSignOut: () => void }) {
  const [tab, setTab] = useState<Tab>('closet');
  const data = useAppData(userId);

  if (data.loading && data.items.length === 0 && !data.profile) {
    return <CenteredMessage text="Cargando tu clóset…" />;
  }

  const profilePhotoUrl = data.profile?.photoUrl ?? null;

  return (
    <div className="max-w-[520px] mx-auto min-h-screen flex flex-col bg-bone">
      <header className="px-5 pt-5 pb-3.5 border-b-2 border-dashed border-line">
        <div className="font-display italic font-semibold text-2xl text-plum leading-none">Valuclothing</div>
        <div className="text-[10px] uppercase tracking-widest text-inksoft font-semibold mt-1">tu estilo, tu tiempo</div>
      </header>

      <main className="flex-1 px-4 pt-4 pb-24 overflow-y-auto">
        {tab === 'closet' && (
          <ClosetView
            items={data.items}
            onAdd={data.addItem}
            onToggleStatus={data.toggleItemStatus}
            onRemove={data.removeItem}
          />
        )}
        {tab === 'builder' && (
          <BuilderView items={data.items} profilePhotoUrl={profilePhotoUrl} userId={userId} onSave={data.saveOutfit} />
        )}
        {tab === 'outfits' && (
          <OutfitsView
            outfits={data.outfits}
            items={data.items}
            profilePhotoUrl={profilePhotoUrl}
            onRemove={data.removeOutfit}
            onMarkWorn={data.markOutfitWorn}
            onSchedule={data.assignDay}
          />
        )}
        {tab === 'calendar' && (
          <CalendarView
            outfits={data.outfits}
            items={data.items}
            calendar={data.calendar}
            onAssign={data.assignDay}
            onUnassign={data.unassignDay}
          />
        )}
        {tab === 'profile' && (
          <ProfileView profile={data.profile} onUpdatePhoto={data.updateProfilePhoto} onSignOut={onSignOut} />
        )}
      </main>

      <TabBar active={tab} onChange={setTab} />
    </div>
  );
}

function CenteredMessage({ text }: { text: string }) {
  return <div className="min-h-screen flex items-center justify-center text-inksoft text-sm">{text}</div>;
}
