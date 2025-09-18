import { useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type DraftKind = 'chat' | 'coding' | 'music' | 'image';

export function useDraftAutosave<T = any>({
  kind,
  contextId,
  content,
}: {
  kind: DraftKind;
  contextId?: string | null;
  content: T;
}) {
  const [hydrated, setHydrated] = useState<null | T>(null);
  const timer = useRef<number | null>(null);

  // Load existing draft once
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!contextId) return;
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from('drafts')
        .select('content')
        .eq('user_id', user.id)
        .eq('kind', kind)
        .eq('context_id', contextId)
        .maybeSingle();
      if (!cancelled && data?.content) setHydrated(data.content as T);
    })();
    return () => { cancelled = true; };
  }, [kind, contextId]);

  // Debounced autosave
  useEffect(() => {
    if (!contextId) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(async () => {
      try {
        await supabase.functions.invoke('draft-upsert', {
          body: { kind, contextId, content },
        });
      } catch (e) {
        console.warn('draft upsert failed', e);
      }
    }, 600);
    return () => { if (timer.current) window.clearTimeout(timer.current); };
  }, [kind, contextId, JSON.stringify(content)]);

  return { hydratedDraft: hydrated };
}
