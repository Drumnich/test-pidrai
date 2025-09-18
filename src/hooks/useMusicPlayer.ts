import * as React from 'react';
import { Song } from '@/types/song';
import toast from 'react-hot-toast';

const { useState, useRef, useCallback, useEffect } = React;

export const useMusicPlayer = () => {
  const [currentSong, setCurrentSong] = useState<Song | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Initialize audio element
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      
      const audio = audioRef.current;

      audio.addEventListener('loadedmetadata', () => {
        setDuration(audio.duration);
      });

      audio.addEventListener('timeupdate', () => {
        setCurrentTime(audio.currentTime);
      });

      audio.addEventListener('ended', () => {
        setIsPlaying(false);
        setCurrentTime(0);
      });

      audio.addEventListener('play', () => {
        setIsPlaying(true);
      });

      audio.addEventListener('pause', () => {
        setIsPlaying(false);
      });
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  const play = useCallback(async (song?: Song) => {
    if (!audioRef.current) return;

    if (song && song !== currentSong) {
      // Load new song
      setCurrentSong(song);
      
      // Get audio path - prefer audio_path, fallback to audio_url
      const audioPath = song.audio_path;
      const fallbackUrl = song.audio_url;
      
      if (!audioPath && !fallbackUrl) {
        console.error('No audio path or URL provided for song:', song.title);
        toast.error(`No audio available for "${song.title}".`);
        return;
      }

      try {
        let audioUrl: string;
        
        if (audioPath) {
          // Use direct Supabase storage URL
          const normalizedPath = audioPath.replace(/(^|\/)songs\/songs\//, "$1songs/");
          audioUrl = `https://cvxmrgfimsollzuakrfi.supabase.co/storage/v1/object/public/songs/${normalizedPath}`;
          console.log('Using direct storage URL:', audioUrl);
        } else if (fallbackUrl) {
          // Use fallback URL directly
          audioUrl = fallbackUrl;
          console.log('Using fallback URL:', audioUrl);
        } else {
          console.error('No audio source available for:', song.title);
          toast.error(`No audio available for "${song.title}".`);
          return;
        }
        
        audioRef.current.src = audioUrl;
        audioRef.current.crossOrigin = 'anonymous';
        audioRef.current.load();
        
        // Handle load errors with fallback
        const handleError = (error: Event) => {
          console.error('Audio load error:', error);
          if (audioPath && fallbackUrl && audioRef.current?.src.includes('supabase.co')) {
            console.log('Storage URL failed, trying fallback URL:', fallbackUrl);
            audioRef.current!.src = fallbackUrl;
            audioRef.current!.load();
          } else {
            console.error('All audio sources failed for:', song.title);
            toast.error(`Failed to load "${song.title}". Please check the audio file.`);
          }
        };
        
        audioRef.current.addEventListener('error', handleError, { once: true });
        
      } catch (error) {
        console.error('Failed to load audio:', error);
        toast.error(`Failed to load "${song.title}". Please try again.`);
        return;
      }
    }

    try {
      await audioRef.current.play();
    } catch (error) {
      console.error('Failed to play audio:', error);
      toast.error('Failed to play audio. Please check your connection.');
    }
  }, [currentSong]);

  const pause = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
  }, []);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
    }
    setIsPlaying(false);
  }, []);

  const seek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  }, []);

  const setVolume = useCallback((volume: number) => {
    if (audioRef.current) {
      audioRef.current.volume = Math.max(0, Math.min(1, volume));
    }
  }, []);

  return {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    play,
    pause,
    stop,
    seek,
    setVolume,
  };
};