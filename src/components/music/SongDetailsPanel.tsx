import React from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { useMusicPlayerContext } from '@/contexts/MusicPlayerContext';
import { Song } from '@/types/song';
import { Play, Pause, Download, Calendar, Clock, Music, FileText, Mic, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

export const SongDetailsPanel: React.FC = () => {
  const {
    selectedSong,
    isDetailsOpen,
    closeDetails,
    currentSong,
    isPlaying,
    play,
    pause,
  } = useMusicPlayerContext();

  if (!selectedSong || !isDetailsOpen) {
    return null;
  }

  const isCurrentSong = currentSong?.id === selectedSong.id;

  const handlePlayPause = () => {
    if (isCurrentSong) {
      if (isPlaying) {
        pause();
      } else {
        play();
      }
    } else {
      play(selectedSong);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Sheet open={isDetailsOpen} onOpenChange={closeDetails}>
      <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Music className="w-5 h-5" />
            Song Details
          </SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6 pb-6">
          {/* Cover Image */}
          {selectedSong.cover_url && (
            <div className="flex justify-center">
              <img
                src={selectedSong.cover_url}
                alt={selectedSong.title || 'Song cover'}
                className="w-48 h-48 object-cover rounded-lg shadow-lg"
              />
            </div>
          )}

          {/* Basic Info */}
          <div className="space-y-2 text-center">
            <h2 className="text-2xl font-bold">{selectedSong.title || 'Untitled'}</h2>
          </div>

          {/* Play Controls */}
          {selectedSong.status === 'COMPLETE' && selectedSong.audio_url && (
            <div className="flex justify-center">
              <Button onClick={handlePlayPause} size="lg" className="px-8">
                {isCurrentSong && isPlaying ? (
                  <>
                    <Pause className="w-5 h-5 mr-2" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 mr-2" />
                    Play
                  </>
                )}
              </Button>
            </div>
          )}

          <Separator />

          {/* Metadata */}
          <div className="space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Information
            </h3>
            
            <div className="grid grid-cols-2 gap-4 text-sm">
              {selectedSong.duration_seconds && (
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <span>Duration: {formatDuration(selectedSong.duration_seconds)}</span>
                </div>
              )}
              
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-muted-foreground" />
                <span>Created: {formatDate(selectedSong.created_at)}</span>
              </div>
            </div>
          </div>

          {/* Generation Details */}
          {(selectedSong.prompt || selectedSong.generation_params) && (
            <>
              <Separator />
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Mic className="w-4 h-4" />
                  Generation Details
                </h3>

                {selectedSong.prompt && (
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-muted-foreground">Original Prompt</h4>
                    <p className="text-sm bg-muted p-3 rounded-md">{selectedSong.prompt}</p>
                  </div>
                )}

                {selectedSong.generation_params && (
                  <div className="space-y-3">
                    {selectedSong.generation_params.title && (
                      <div className="space-y-1">
                        <h4 className="text-sm font-medium text-muted-foreground">Custom Title</h4>
                        <p className="text-sm">{selectedSong.generation_params.title}</p>
                      </div>
                    )}

                    {selectedSong.generation_params.lyrics && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-medium text-muted-foreground flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          Custom Lyrics
                        </h4>
                        <div className="text-sm bg-muted p-3 rounded-md max-h-32 overflow-y-auto whitespace-pre-wrap">
                          {selectedSong.generation_params.lyrics}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-3 text-xs">
                      {selectedSong.generation_params.instrumental && (
                        <Badge variant="outline">Instrumental</Badge>
                      )}
                      {selectedSong.generation_params.customMode && (
                        <Badge variant="outline">Custom Mode</Badge>
                      )}
                      {selectedSong.generation_params.vocalGender && (
                        <Badge variant="outline">
                          {selectedSong.generation_params.vocalGender === 'm' ? 'Male' : 'Female'} Vocals
                        </Badge>
                      )}
                    </div>

                    {(selectedSong.generation_params.styleWeight !== undefined || selectedSong.generation_params.weirdnessConstraint !== undefined) && (
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        {selectedSong.generation_params.styleWeight !== undefined && (
                          <div>
                            <span className="text-muted-foreground">Style Weight:</span> {selectedSong.generation_params.styleWeight}%
                          </div>
                        )}
                        {selectedSong.generation_params.weirdnessConstraint !== undefined && (
                          <div>
                            <span className="text-muted-foreground">Creativity:</span> {selectedSong.generation_params.weirdnessConstraint}%
                          </div>
                        )}
                      </div>
                    )}

                    {selectedSong.generation_params.negativeTags && (
                      <div className="space-y-1">
                        <h4 className="text-sm font-medium text-muted-foreground">Negative Tags</h4>
                        <p className="text-sm text-muted-foreground">{selectedSong.generation_params.negativeTags}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}

        </div>
      </SheetContent>
    </Sheet>
  );
};