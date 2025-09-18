import * as React from 'react';
import { Song } from '@/types/song';
import { useMusicPlayer } from '@/hooks/useMusicPlayer';

const { createContext, useContext, useState, useCallback, useEffect } = React;

interface MusicPlayerContextType {
  // Player state
  currentSong: Song | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  
  // Queue management
  queue: Song[];
  currentIndex: number;
  isShuffled: boolean;
  isLooped: boolean;
  
  // UI state
  isPlayerVisible: boolean;
  isDetailsOpen: boolean;
  selectedSong: Song | null;
  
  // Player controls
  play: (song?: Song) => void;
  pause: () => void;
  stop: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  
  // Queue controls
  playNext: () => void;
  playPrevious: () => void;
  toggleShuffle: () => void;
  toggleLoop: () => void;
  setQueue: (songs: Song[]) => void;
  
  // UI controls
  showPlayer: () => void;
  hidePlayer: () => void;
  openDetails: (song: Song) => void;
  closeDetails: () => void;
}

const MusicPlayerContext = createContext<MusicPlayerContextType | undefined>(undefined);

interface MusicPlayerProviderProps {
  children: React.ReactNode;
}

export const MusicPlayerProvider: React.FC<MusicPlayerProviderProps> = ({ children }) => {
  const musicPlayer = useMusicPlayer();
  const [queue, setQueue] = useState<Song[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isShuffled, setIsShuffled] = useState(false);
  const [isLooped, setIsLooped] = useState(false);
  const [volume, setVolumeState] = useState(1);
  const [isPlayerVisible, setIsPlayerVisible] = useState(false);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [selectedSong, setSelectedSong] = useState<Song | null>(null);

  // Auto-play next song when current ends
  useEffect(() => {
    if (!musicPlayer.isPlaying && musicPlayer.currentSong && musicPlayer.currentTime === 0 && musicPlayer.duration > 0) {
      if (!isLooped) {
        playNext();
      } else {
        musicPlayer.play();
      }
    }
  }, [musicPlayer.isPlaying, musicPlayer.currentTime, musicPlayer.duration]);

  const play = useCallback((song?: Song) => {
    if (song) {
      // Find song in queue and update current index
      const songIndex = queue.findIndex(s => s.id === song.id);
      if (songIndex !== -1) {
        setCurrentIndex(songIndex);
      } else {
        // Add song to queue if not found
        setQueue(prev => [song, ...prev]);
        setCurrentIndex(0);
      }
      setIsPlayerVisible(true);
    }
    musicPlayer.play(song);
  }, [musicPlayer, queue]);

  const pause = useCallback(() => {
    musicPlayer.pause();
  }, [musicPlayer]);

  const stop = useCallback(() => {
    musicPlayer.stop();
    setIsPlayerVisible(false);
  }, [musicPlayer]);

  const seek = useCallback((time: number) => {
    musicPlayer.seek(time);
  }, [musicPlayer]);

  const setVolume = useCallback((vol: number) => {
    setVolumeState(vol);
    musicPlayer.setVolume(vol);
  }, [musicPlayer]);

  const getNextIndex = useCallback(() => {
    if (queue.length === 0) return 0;
    if (isShuffled) {
      return Math.floor(Math.random() * queue.length);
    }
    return (currentIndex + 1) % queue.length;
  }, [queue.length, currentIndex, isShuffled]);

  const getPreviousIndex = useCallback(() => {
    if (queue.length === 0) return 0;
    if (isShuffled) {
      return Math.floor(Math.random() * queue.length);
    }
    return (currentIndex - 1 + queue.length) % queue.length;
  }, [queue.length, currentIndex, isShuffled]);

  const playNext = useCallback(() => {
    if (queue.length === 0) return;
    const nextIndex = getNextIndex();
    setCurrentIndex(nextIndex);
    play(queue[nextIndex]);
  }, [queue, getNextIndex, play]);

  const playPrevious = useCallback(() => {
    if (queue.length === 0) return;
    const prevIndex = getPreviousIndex();
    setCurrentIndex(prevIndex);
    play(queue[prevIndex]);
  }, [queue, getPreviousIndex, play]);

  const toggleShuffle = useCallback(() => {
    setIsShuffled(prev => !prev);
  }, []);

  const toggleLoop = useCallback(() => {
    setIsLooped(prev => !prev);
  }, []);

  const setQueueData = useCallback((songs: Song[]) => {
    setQueue(songs);
    setCurrentIndex(0);
  }, []);

  const showPlayer = useCallback(() => {
    setIsPlayerVisible(true);
  }, []);

  const hidePlayer = useCallback(() => {
    setIsPlayerVisible(false);
  }, []);

  const openDetails = useCallback((song: Song) => {
    setSelectedSong(song);
    setIsDetailsOpen(true);
  }, []);

  const closeDetails = useCallback(() => {
    setIsDetailsOpen(false);
    setSelectedSong(null);
  }, []);

  const value: MusicPlayerContextType = {
    // Player state
    currentSong: musicPlayer.currentSong,
    isPlaying: musicPlayer.isPlaying,
    currentTime: musicPlayer.currentTime,
    duration: musicPlayer.duration,
    volume,
    
    // Queue management
    queue,
    currentIndex,
    isShuffled,
    isLooped,
    
    // UI state
    isPlayerVisible,
    isDetailsOpen,
    selectedSong,
    
    // Player controls
    play,
    pause,
    stop,
    seek,
    setVolume,
    
    // Queue controls
    playNext,
    playPrevious,
    toggleShuffle,
    toggleLoop,
    setQueue: setQueueData,
    
    // UI controls
    showPlayer,
    hidePlayer,
    openDetails,
    closeDetails,
  };

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
    </MusicPlayerContext.Provider>
  );
};

export const useMusicPlayerContext = () => {
  const context = useContext(MusicPlayerContext);
  if (context === undefined) {
    throw new Error('useMusicPlayerContext must be used within a MusicPlayerProvider');
  }
  return context;
};