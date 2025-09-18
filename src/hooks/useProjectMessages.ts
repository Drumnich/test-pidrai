import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export type CodeMessage = {
  id: string;
  project_id: string | null;
  role: "user" | "assistant" | "system" | string;
  content: any;
  created_at: string;
};

export function useProjectMessages(projectId?: string) {
  const [messages, setMessages] = useState<CodeMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const refreshMessages = async () => {
    if (!projectId) return;
    
    const { data, error } = await supabase
      .from("code_messages")
      .select("*")
      .eq("project_id", projectId)
      .order("created_at", { ascending: true });
    
    if (!error) {
      setMessages((data as any) || []);
    }
  };

  useEffect(() => {
    if (!projectId) return;
    let mounted = true;
    setLoading(true);

    (async () => {
      const { data, error } = await supabase
        .from("code_messages")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", { ascending: true });
      if (!mounted) return;
      if (!error) setMessages((data as any) || []);
      setLoading(false);
    })();

    const channel = supabase
      .channel(`code_messages:${projectId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "code_messages", filter: `project_id=eq.${projectId}` },
        (payload) => {
          console.log('New message received via subscription:', payload.new);
          setMessages((prev) => {
            // Check if message already exists to prevent duplicates
            const exists = prev.some(msg => msg.id === payload.new.id);
            if (exists) return prev;
            return [...prev, payload.new as CodeMessage];
          });
        }
      )
      .subscribe();

    console.log('Subscribed to channel:', `code_messages:${projectId}`);

    return () => {
      mounted = false;
      supabase.removeChannel(channel);
    };
  }, [projectId]);

  return { messages, loading, refreshMessages };
}
