import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Song } from '@/types/song';
import { useToast } from '@/hooks/use-toast';

export const useSongs = (userId?: string) => {
  return useQuery({
    queryKey: ['songs', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('songs')
        .select('*')
        .eq('user_id', userId || '')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching songs:', error);
        throw error;
      }

      return data as Song[];
    },
    enabled: !!userId,
  });
};

export const useSongMutations = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const updateSongTitle = useMutation({
    mutationFn: async ({ songId, userId, title }: { songId: string; userId: string; title: string }) => {
      const { data, error } = await supabase
        .from('songs')
        .update({ title })
        .eq('id', songId)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['songs'] });
    },
  });

  const deleteSong = useMutation({
    mutationFn: async ({ songId, userId }: { songId: string; userId: string }) => {
      const { error } = await supabase
        .from('songs')
        .delete()
        .eq('id', songId)
        .eq('user_id', userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['songs'] });
    },
  });

  return {
    updateSongTitle: (songId: string, userId: string, title: string) =>
      updateSongTitle.mutateAsync({ songId, userId, title }),
    deleteSong: (songId: string, userId: string) =>
      deleteSong.mutateAsync({ songId, userId }),
    isUpdating: updateSongTitle.isPending,
    isDeleting: deleteSong.isPending,
  };
};