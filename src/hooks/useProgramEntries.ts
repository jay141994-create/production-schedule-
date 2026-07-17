import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { ProgramEntry } from '../types';

/**
 * Loads all program_entries and keeps them live via a Supabase realtime
 * subscription, so the Production Schedule and Weekly Schedule views reflect
 * daily-entry-driven status/progress changes immediately.
 */
export function useProgramEntries() {
  const [entries, setEntries] = useState<ProgramEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function load() {
      setLoading(true);
      const { data, error } = await supabase
        .from('program_entries')
        .select('*')
        .order('target_finish_date', { ascending: true });

      if (!isMounted) return;
      if (error) setError(error.message);
      else setEntries(data ?? []);
      setLoading(false);
    }

    load();

    const channel = supabase
      .channel('program_entries_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'program_entries' }, () => {
        load();
      })
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  return { entries, loading, error };
}
