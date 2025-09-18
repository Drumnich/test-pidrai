

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { useMusicPlayerContext } from '@/contexts/MusicPlayerContext';
import { 
  Play, 
  Pause, 
  SkipBack, 
  SkipForward, 
  Volume2, 
  VolumeX, 
  Repeat, 
  Shuffle,
  ChevronUp,
  Info
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface BottomMusicPlayerProps {
  className?: string;
}

export const BottomMusicPlayer: React.FC<BottomMusicPlayerProps> = ({ className }) => {
  const {
    currentSong,
    isPlaying,
    currentTime,
    duration,
    volume,
    isShuffled,
    isLooped,
    isPlayerVisible,
    play,
    pause,
    seek,
    setVolume,
    playNext,
    playPrevious,
    toggleShuffle,
    toggleLoop,
    hidePlayer,
    openDetails
  } = useMusicPlayerContext();

  if (!isPlayerVisible || !currentSong) {
    return null;
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleProgressChange = (value: number[]) => {
    seek(value[0]);
  };

  const handleVolumeChange = (value: number[]) => {
    setVolume(value[0] / 100);
  };

  const toggleMute = () => {
    setVolume(volume > 0 ? 0 : 1);
  };

  const progressPercentage = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <Card className={cn(
      "fixed bottom-0 left-0 right-0 z-50 rounded-none border-t border-l-0 border-r-0 border-b-0 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60",
      className
    )}>
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          {/* Song info */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            {currentSong.cover_url && (
              <img 
                src={currentSong.cover_url} 
                alt={currentSong.title || 'Song cover'}
                className="w-12 h-12 object-cover rounded cursor-pointer"
                onClick={() => openDetails(currentSong)}
              />
            )}
            <div className="min-w-0 flex-1">
              <h4 
                className="font-medium truncate cursor-pointer hover:text-primary"
                onClick={() => openDetails(currentSong)}
              >
                {currentSong.title || 'Untitled'}
              </h4>
              <p className="text-sm text-muted-foreground truncate">
                AI Generated
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => openDetails(currentSong)}
              className="shrink-0"
            >
              <Info className="w-4 h-4" />
            </Button>
          </div>

          {/* Player controls */}
          <div className="flex items-center gap-2 mx-6">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleShuffle}
              className={cn(isShuffled && "text-primary")}
            >
              <Shuffle className="w-4 h-4" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={playPrevious}
            >
              <SkipBack className="w-5 h-5" />
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={isPlaying ? pause : () => play()}
              className="w-10 h-10 rounded-full"
            >
              {isPlaying ? (
                <Pause className="w-5 h-5" />
              ) : (
                <Play className="w-5 h-5 ml-0.5" />
              )}
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={playNext}
            >
              <SkipForward className="w-5 h-5" />
            </Button>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleLoop}
              className={cn(isLooped && "text-primary")}
            >
              <Repeat className="w-4 h-4" />
            </Button>
          </div>

          {/* Volume and minimize */}
          <div className="flex items-center gap-2 min-w-0 flex-1 justify-end">
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleMute}
              >
                {volume === 0 ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </Button>
              <Slider
                value={[volume * 100]}
                onValueChange={handleVolumeChange}
                max={100}
                step={1}
                className="w-20"
              />
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={hidePlayer}
            >
              <ChevronUp className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Seek bar */}
        <div className="mt-4">
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground min-w-[40px]">
              {formatTime(currentTime)}
            </span>
            <Slider
              value={[currentTime]}
              onValueChange={handleProgressChange}
              max={duration || 0}
              step={1}
              className="flex-1"
            />
            <span className="text-xs text-muted-foreground min-w-[40px]">
              {formatTime(duration)}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};

