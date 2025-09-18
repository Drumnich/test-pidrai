import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { SongGenerationParams } from '@/types/song';
import { useToast } from '@/hooks/use-toast';

export const useSongGeneration = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const generateSong = async (params: SongGenerationParams): Promise<string> => {
    setIsLoading(true);
    
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error('Authentication required');
      }

      // Call the suno-generate edge function
      const { data, error } = await supabase.functions.invoke('suno-generate', {
        body: params,
      });

      if (error) {
        console.error('Generation error:', error);
        throw new Error(error.message || 'Failed to generate song');
      }

      if (!data?.taskId) {
        throw new Error('No task ID returned from generation');
      }

      toast({
        title: "Generation Started",
        description: "Your song is being generated. You'll be notified when it's ready.",
      });

      return data.taskId;
    } catch (error) {
      console.error('Song generation failed:', error);
      const message = error instanceof Error ? error.message : 'Failed to generate song';
      
      toast({
        title: "Generation Failed",
        description: message,
        variant: "destructive",
      });
      
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    generateSong,
    isLoading,
  };
};