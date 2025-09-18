import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Song } from '@/types/song';
import { Play, Pause, Download, Trash2, Edit3, Check, X, Info } from 'lucide-react';
import { useMusicPlayerContext } from '@/contexts/MusicPlayerContext';
import { useSongMutations } from '@/hooks/useSongs';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface SongListProps {
  songs: Song[];
  userId: string;
}

export const SongList: React.FC<SongListProps> = ({ songs, userId }) => {
  const { 
    currentSong, 
    isPlaying, 
    play, 
    pause, 
    stop, 
    setQueue,
    openDetails 
  } = useMusicPlayerContext();
  const { deleteSong, updateSongTitle } = useSongMutations();
  const { toast } = useToast();
  const [editingSongId, setEditingSongId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  // Set queue when songs change
  useEffect(() => {
    setQueue(songs);
  }, [songs, setQueue]);

  const handlePlay = (song: Song) => {
    if (currentSong?.id === song.id) {
      if (isPlaying) {
        pause();
      } else {
        play();
      }
    } else {
      play(song);
    }
  };

  const safeName = (s: string) => {
    return (s || 'track')
      .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-zA-Z0-9-_ ]+/g, '').trim().replace(/\s+/g, '_') + '.mp3';
  };

  const handleDownload = async (song: Song) => {
    console.log('Download clicked for song:', song.id, song.status);
    
    if (song.status !== 'COMPLETE') {
      console.log('Song not complete, showing toast');
      toast({
        title: "Track not ready",
        description: "Track is still generating",
        variant: "destructive",
      });
      return;
    }

    try {
      if (!song.id) {
        console.error('No track id');
        throw new Error("No track id");
      }
      
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) {
        console.log('No session or access token');
        toast({
          title: "Authentication required",
          description: "Please log in to download",
          variant: "destructive",
        });
        return;
      }

      const url = `https://cvxmrgfimsollzuakrfi.supabase.co/functions/v1/download-track/${encodeURIComponent(song.id)}?filename=${encodeURIComponent(safeName(song.title || 'track'))}`;
      console.log('Making download request to:', url);
      
      const response = await fetch(url, {
        headers: { 
          'Authorization': `Bearer ${session.access_token}` 
        }
      });

      console.log('Download response status:', response.status);

      if (!response.ok) {
        const msg = await response.text();
        if (response.status === 409) {
          toast({
            title: "Track not ready",
            description: "Track is still generating",
            variant: "destructive",
          });
        } else if (response.status === 404) {
          toast({
            title: "Track not found",
            description: "The requested track could not be found",
            variant: "destructive",
          });
        } else if (response.status >= 500) {
          toast({
            title: "Download failed",
            description: "Please try again later",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Download failed",
            description: `Download failed (${response.status}): ${msg}`,
            variant: "destructive",
          });
        }
        return;
      }

      const blob = await response.blob();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = safeName(song.title || 'track');
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(a.href);
      
      toast({
        title: "Download completed",
        description: "Your track has been downloaded",
      });
    } catch (error) {
      console.error('Download failed:', error);
      toast({
        title: "Download failed",
        description: "Please try again later",
        variant: "destructive",
      });
    }
  };

  const handleDelete = async (song: Song) => {
    try {
      await deleteSong(song.id, userId);
      if (currentSong?.id === song.id) {
        stop();
      }
      toast({
        title: "Song Deleted",
        description: "Song has been removed from your library",
      });
    } catch (error) {
      toast({
        title: "Delete Failed",
        description: error.message || "Failed to delete song",
        variant: "destructive",
      });
    }
  };

  const handleEditTitle = (song: Song) => {
    setEditingSongId(song.id);
    setEditTitle(song.title || '');
  };

  const handleSaveTitle = async (songId: string) => {
    try {
      await updateSongTitle(songId, userId, editTitle);
      setEditingSongId(null);
      toast({
        title: "Title Updated",
        description: "Song title has been updated",
      });
    } catch (error) {
      toast({
        title: "Update Failed",
        description: error.message || "Failed to update title",
        variant: "destructive",
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingSongId(null);
    setEditTitle('');
  };

  if (songs.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-8">
          <p className="text-muted-foreground">No songs generated yet</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {songs.map((song) => (
        <Card 
          key={song.id} 
          className={cn(
            "overflow-hidden transition-colors cursor-pointer hover:bg-muted/50",
            currentSong?.id === song.id && "ring-2 ring-primary bg-muted/30"
          )}
          onClick={() => handlePlay(song)}
        >
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              {song.cover_url && (
                <img 
                  src={song.cover_url} 
                  alt={song.title || 'Song cover'}
                  className="w-16 h-16 object-cover rounded"
                />
              )}
              
              <div className="flex-1 min-w-0">
                {editingSongId === song.id ? (
                  <div className="flex items-center gap-2 mb-2" onClick={(e) => e.stopPropagation()}>
                    <Input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="flex-1"
                      placeholder="Enter song title"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSaveTitle(song.id);
                        if (e.key === 'Escape') handleCancelEdit();
                      }}
                    />
                    <Button
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSaveTitle(song.id);
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCancelEdit();
                      }}
                      className="h-8 w-8 p-0"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="flex items-center mb-2">
                    <h3 className="font-semibold truncate">
                      {song.title || 'Untitled'}
                    </h3>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleEditTitle(song);
                      }}
                      className="h-5 w-5 p-0 ml-1 opacity-60 hover:opacity-100"
                    >
                      <Edit3 className="w-3 h-3" />
                    </Button>
                  </div>
                )}
                {song.duration_seconds && (
                  <p className="text-sm text-muted-foreground">
                    {Math.floor(song.duration_seconds / 60)}:{String(Math.floor(song.duration_seconds % 60)).padStart(2, '0')}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  Created: {new Date(song.created_at).toLocaleDateString()}
                </p>
              </div>

              <div className="flex items-center gap-2">
                {song.audio_url && song.status === 'COMPLETE' && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlay(song);
                      }}
                    >
                      {currentSong?.id === song.id && isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                    </Button>
                    
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDownload(song);
                      }}
                      disabled={song.status !== 'COMPLETE'}
                      className={song.status !== 'COMPLETE' ? 'cursor-not-allowed opacity-50' : ''}
                      title={song.status !== 'COMPLETE' ? 'Track is still generating' : 'Download track'}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                  </>
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    openDetails(song);
                  }}
                  title="View song details"
                >
                  <Info className="w-4 h-4" />
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(song);
                  }}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>

          </CardContent>
        </Card>
      ))}
    </div>
  );
};