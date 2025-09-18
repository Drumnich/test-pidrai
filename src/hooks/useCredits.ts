import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

export const useCredits = () => {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['suno-credits', user?.id],
    queryFn: async () => {
      if (!user) return { credits: 0 };
      
      const { data, error } = await supabase.functions.invoke('suno-credits');
      
      if (error) {
        console.error('Credits fetch error:', error);
        return { credits: 0 };
      }
      
      const payload = typeof data === 'string' ? JSON.parse(data) : data;
      return { credits: Number(payload?.credits ?? 0) };
    },
    enabled: !!user,
    refetchInterval: 30000, // Refetch every 30 seconds
  });
};