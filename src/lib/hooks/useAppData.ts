'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { getSupabase } from '@/lib/supabase/client';
import { ClothingService } from '@/lib/services/ClothingService';
import { OutfitService } from '@/lib/services/OutfitService';
import { ProfileService } from '@/lib/services/ProfileService';
import { CalendarService } from '@/lib/services/CalendarService';
import { ClothingItem } from '@/lib/models/ClothingItem';
import { Outfit } from '@/lib/models/Outfit';
import { Profile } from '@/lib/models/Profile';
import { CalendarEntry } from '@/lib/models/CalendarEntry';
import { ClothingCategory } from '@/types/database.types';

export function useAppData(userId: string | null) {
  const clothingService = useMemo(() => new ClothingService(), []);
  const outfitService = useMemo(() => new OutfitService(), []);
  const profileService = useMemo(() => new ProfileService(), []);
  const calendarService = useMemo(() => new CalendarService(), []);

  const [loading, setLoading] = useState(true);
  const [items, setItems] = useState<ClothingItem[]>([]);
  const [outfits, setOutfits] = useState<Outfit[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [calendar, setCalendar] = useState<CalendarEntry[]>([]);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const [i, o, p, c] = await Promise.all([
        clothingService.list(),
        outfitService.list(),
        profileService.get(),
        calendarService.listAll(),
      ]);
      setItems(i);
      setOutfits(o);
      setProfile(p);
      setCalendar(c);
    } finally {
      setLoading(false);
    }
  }, [userId, clothingService, outfitService, profileService, calendarService]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // ---- acciones de clóset ----
  const addItem = useCallback(
    async (file: File, name: string, category: ClothingCategory) => {
      const item = await clothingService.add(file, name, category);
      setItems((prev) => [item, ...prev]);
    },
    [clothingService]
  );

  const toggleItemStatus = useCallback(
    async (item: ClothingItem) => {
      const updated = await clothingService.toggleStatus(item);
      setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    },
    [clothingService]
  );

  const removeItem = useCallback(
    async (item: ClothingItem) => {
      await clothingService.remove(item);
      setItems((prev) => prev.filter((i) => i.id !== item.id));
    },
    [clothingService]
  );

  // ---- perfil ----
  const updateProfilePhoto = useCallback(
    async (file: File) => {
      const updated = await profileService.updatePhoto(file);
      setProfile(updated);
    },
    [profileService]
  );

  // ---- outfits ----
  const saveOutfit = useCallback(
    async (outfit: Outfit) => {
      const saved = await outfitService.save(outfit);
      setOutfits((prev) => [saved, ...prev]);
      return saved;
    },
    [outfitService]
  );

  const removeOutfit = useCallback(
    async (outfit: Outfit) => {
      await outfitService.remove(outfit.id);
      setOutfits((prev) => prev.filter((o) => o.id !== outfit.id));
      setCalendar((prev) => prev.filter((c) => c.outfitId !== outfit.id));
    },
    [outfitService]
  );

  const markOutfitWorn = useCallback(
    async (outfit: Outfit) => {
      await clothingService.markManyDirty(outfit.itemIds);
      await refresh();
    },
    [clothingService, refresh]
  );

  // ---- calendario ----
  const assignDay = useCallback(
    async (date: string, outfitId: string) => {
      const entry = await calendarService.assign(date, outfitId);
      setCalendar((prev) => [...prev.filter((c) => c.entryDate !== date), entry]);
    },
    [calendarService]
  );

  const unassignDay = useCallback(
    async (date: string) => {
      await calendarService.unassign(date);
      setCalendar((prev) => prev.filter((c) => c.entryDate !== date));
    },
    [calendarService]
  );

  return {
    loading,
    items,
    outfits,
    profile,
    calendar,
    addItem,
    toggleItemStatus,
    removeItem,
    updateProfilePhoto,
    saveOutfit,
    removeOutfit,
    markOutfitWorn,
    assignDay,
    unassignDay,
    refresh,
  };
}

export function useAuth() {
  const supabase = useMemo(() => getSupabase(), []);
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUserId(data.user?.id ?? null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserId(session?.user?.id ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [supabase]);

  const signIn = useCallback(
    (email: string, password: string) => supabase.auth.signInWithPassword({ email, password }),
    [supabase]
  );
  const signUp = useCallback(
    (email: string, password: string) => supabase.auth.signUp({ email, password }),
    [supabase]
  );
  const signOut = useCallback(() => supabase.auth.signOut(), [supabase]);

  return { userId, ready, signIn, signUp, signOut };
}
