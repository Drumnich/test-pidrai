import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { 
  Music, Play, Pause, Download, Edit, ThumbsUp, ThumbsDown, 
  Send, ArrowRight, Link, AlertCircle, Volume2, Headphones,
  Mic, Guitar, Piano, Radio, Activity
} from 'lucide-react';
import ConversationMessageRenderer from '@/components/ConversationMessageRenderer';
import { extractImageUrls } from '@/utils/contentImages';
import { isSupabaseStorageUrl } from '@/utils/storageUrl';
import { useDownload } from '@/hooks/useDownload';
import { useToast } from '@/hooks/use-toast';

interface Task {
  id: string;
  type: 'text' | 'image' | 'audio' | 'code' | 'music';
  description: string;
  tool: string;
  prompt: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  result?: any;
  isEditing?: boolean;
  dependsOn?: string[];
  contextInstructions?: string;
  params?: {
    title?: string;
    lyrics?: string;
    lyricsMode?: string;
    songMode?: string;
    styles?: string[];
    excludeStyles?: string[];
    vocalGender?: string;
    weirdness?: number;
    styleInfluence?: number;
    genre?: string;
    tempo?: number;
    mood?: string;
    energy?: number;
  };
}

interface ExecutionResult {
  taskId: string;
  result: any;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  startTime: Date | null;
  endTime: Date | null;
  error?: string;
  feedback?: 'up' | 'down' | null;
  userResponse?: string;
}

interface MusicTaskCardProps {
  task: Task;
  index: number;
  result?: ExecutionResult;
  dependencies: Task[];
  taskReady: boolean;
  isLoading: boolean;
  isEditing: boolean;
  editingPrompt: string;
  resultResponse: string;
  onExecuteTask: (task: Task) => void;
  onEditPrompt: (taskId: string, newPrompt: string) => void;
  onStartEditing: (taskId: string, prompt: string) => void;
  onResultFeedback: (taskId: string, feedback: 'up' | 'down') => void;
  onResultResponse: (taskId: string, response: string) => void;
  onEditingPromptChange: (taskId: string, value: string) => void;
  onResultResponseChange: (taskId: string, value: string) => void;
  currentProject: any;
}

const MusicTaskCard: React.FC<MusicTaskCardProps> = ({
  task,
  index,
  result,
  dependencies,
  taskReady,
  isLoading,
  isEditing,
  editingPrompt,
  resultResponse,
  onExecuteTask,
  onEditPrompt,
  onStartEditing,
  onResultFeedback,
  onResultResponse,
  onEditingPromptChange,
  onResultResponseChange,
  currentProject
}) => {
  const { toast } = useToast();
  const { start, loading, error } = useDownload();
  
  // Music parameters state
  const [lyricsDraft, setLyricsDraft] = useState(task.params?.lyrics || '');
  const [titleDraft, setTitleDraft] = useState(task.params?.title || '');
  const [genreDraft, setGenreDraft] = useState(task.params?.genre || 'pop');
  const [tempoDraft, setTempoDraft] = useState(task.params?.tempo || 120);
  const [moodDraft, setMoodDraft] = useState(task.params?.mood || 'uplifting');
  const [energyDraft, setEnergyDraft] = useState(task.params?.energy || 50);
  const [vocalGenderDraft, setVocalGenderDraft] = useState(task.params?.vocalGender || 'female');
  
  // Audio player state
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const genres = ['pop', 'rock', 'jazz', 'classical', 'electronic', 'hip-hop', 'folk', 'indie', 'country', 'blues'];
  const moods = ['uplifting', 'melancholic', 'energetic', 'calm', 'mysterious', 'romantic', 'aggressive', 'peaceful'];
  const vocalGenders = ['male', 'female', 'mixed', 'none'];

  const getStatusIcon = () => {
    if (result?.status === 'processing' || isLoading) {
      return <Activity className="w-5 h-5 animate-pulse text-blue-400" />;
    }
    if (result?.status === 'completed') {
      return <Music className="w-5 h-5 text-green-400" />;
    }
    return <Music className="w-5 h-5 text-purple-400" />;
  };

  const getStatusMessage = () => {
    if (result?.status === 'processing' || isLoading) {
      return "🎵 Composing your masterpiece...";
    }
    if (result?.status === 'completed') {
      return "🎉 Your song is ready!";
    }
    if (result?.status === 'failed') {
      return "❌ Generation failed";
    }
    return "🎼 Ready to create music";
  };

  const handlePlayPause = () => {
    if (result?.result?.content) {
      // Extract audio URL from result
      const audioUrls = result.result.content.match(/https?:\/\/[^\s<>"]+\.mp3/g);
      if (audioUrls?.[0]) {
        const audio = document.getElementById(`music-audio-${task.id}`) as HTMLAudioElement;
        if (audio) {
          if (isPlaying) {
            audio.pause();
          } else {
            audio.play();
          }
          setIsPlaying(!isPlaying);
        }
      }
    }
  };

  const handleDownloadSong = () => {
    if (result?.result?.content) {
      const audioUrls = result.result.content.match(/https?:\/\/[^\s<>"]+\.mp3/g);
      if (audioUrls?.[0]) {
        const link = document.createElement('a');
        link.href = audioUrls[0];
        link.download = `${titleDraft || 'song'}.mp3`;
        link.click();
        toast({
          title: "Download Started",
          description: "Your song is being downloaded",
        });
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`p-6 border-2 rounded-xl transition-all duration-300 ${
      taskReady 
        ? 'border-purple-500/50 bg-gradient-to-br from-purple-900/20 to-pink-900/20' 
        : 'border-orange-500/50 bg-orange-900/20'
    }`}>
      <div className="flex items-start gap-4">
        {/* Music-themed step indicator */}
        <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white rounded-full flex items-center justify-center font-bold shadow-lg">
          {getStatusIcon()}
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h3 className="text-lg font-semibold text-white">{task.description}</h3>
            <Badge variant="outline" className="bg-purple-800/50 text-purple-200 border-purple-600">
              🎵 Music Generation
            </Badge>
          </div>
          
          <p className="text-sm text-purple-300 mb-4">{getStatusMessage()}</p>
          
          {/* Dependencies */}
          {dependencies.length > 0 && (
            <div className="mb-4 p-3 bg-blue-900/30 rounded-lg border border-blue-700/50">
              <p className="text-sm font-medium text-blue-300 mb-2 flex items-center gap-1">
                <Link className="w-4 h-4" />
                Builds upon:
              </p>
              <div className="flex flex-wrap gap-2">
                {dependencies.map((dep, idx) => (
                  <Badge key={dep.id} variant="outline" className="bg-blue-800/50 text-blue-200 border-blue-600">
                    Step {currentProject.tasks.findIndex((t: any) => t.id === dep.id) + 1}: {dep.description.substring(0, 30)}...
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Music Parameters Panel */}
          <div className="bg-gradient-to-r from-purple-900/40 to-pink-900/40 p-5 rounded-lg mb-4 border border-purple-700/50">
            <div className="flex items-center gap-2 mb-4">
              <Headphones className="w-5 h-5 text-purple-300" />
              <p className="text-sm text-purple-300 font-medium">🎼 Music Creation Studio</p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-4">
              {/* Title */}
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-1">
                  Song Title
                </label>
                <input
                  type="text"
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  placeholder="Enter song title..."
                  className="w-full px-3 py-2 bg-gray-800 border border-purple-600/50 rounded text-white text-sm focus:border-purple-500 focus:outline-none"
                />
              </div>

              {/* Genre */}
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-1">
                  Genre
                </label>
                <select
                  value={genreDraft}
                  onChange={(e) => setGenreDraft(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-purple-600/50 rounded text-white text-sm focus:border-purple-500 focus:outline-none"
                >
                  {genres.map(genre => (
                    <option key={genre} value={genre}>{genre.charAt(0).toUpperCase() + genre.slice(1)}</option>
                  ))}
                </select>
              </div>

              {/* Tempo */}
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-1">
                  Tempo: {tempoDraft} BPM
                </label>
                <Slider
                  value={[tempoDraft]}
                  onValueChange={(value) => setTempoDraft(value[0])}
                  max={200}
                  min={60}
                  step={5}
                  className="w-full"
                />
              </div>

              {/* Energy */}
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-1">
                  Energy Level: {energyDraft}%
                </label>
                <Slider
                  value={[energyDraft]}
                  onValueChange={(value) => setEnergyDraft(value[0])}
                  max={100}
                  min={0}
                  step={10}
                  className="w-full"
                />
              </div>

              {/* Mood */}
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-1">
                  Mood
                </label>
                <select
                  value={moodDraft}
                  onChange={(e) => setMoodDraft(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-purple-600/50 rounded text-white text-sm focus:border-purple-500 focus:outline-none"
                >
                  {moods.map(mood => (
                    <option key={mood} value={mood}>{mood.charAt(0).toUpperCase() + mood.slice(1)}</option>
                  ))}
                </select>
              </div>

              {/* Vocal Style */}
              <div>
                <label className="block text-sm font-medium text-purple-200 mb-1">
                  Vocals
                </label>
                <select
                  value={vocalGenderDraft}
                  onChange={(e) => setVocalGenderDraft(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-purple-600/50 rounded text-white text-sm focus:border-purple-500 focus:outline-none"
                >
                  {vocalGenders.map(gender => (
                    <option key={gender} value={gender}>
                      {gender === 'none' ? 'Instrumental' : gender.charAt(0).toUpperCase() + gender.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Lyrics */}
            <div className="mt-4">
              <label className="block text-sm font-medium text-purple-200 mb-1">
                <Mic className="w-4 h-4 inline mr-1" />
                Lyrics
              </label>
              <Textarea
                value={lyricsDraft}
                onChange={(e) => setLyricsDraft(e.target.value)}
                placeholder="Enter song lyrics or leave empty for instrumental..."
                rows={4}
                className="w-full bg-gray-800 border border-purple-600/50 text-white font-mono text-sm focus:border-purple-500"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mb-4">
            <Button
              onClick={() => {
                const updatedTask = {
                  ...task,
                  params: {
                    ...task.params,
                    title: titleDraft,
                    lyrics: lyricsDraft,
                    genre: genreDraft,
                    tempo: tempoDraft,
                    mood: moodDraft,
                    energy: energyDraft,
                    vocalGender: vocalGenderDraft
                  }
                };
                onExecuteTask(updatedTask);
              }}
              disabled={result?.status === 'processing' || !taskReady || isLoading}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg"
              size="sm"
            >
              <Guitar className="w-4 h-4 mr-2" />
              {isLoading ? 'Composing...' : 'Create Music'}
            </Button>
            
            {!taskReady && (
              <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
                Waiting for dependencies
              </Badge>
            )}
            
            {result?.status === 'completed' && (
              <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
                🎵 Ready to Play
              </Badge>
            )}
            
            {result?.status === 'failed' && (
              <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-300">
                Generation Failed
              </Badge>
            )}
          </div>

          {/* Music Player - Only show if song is completed */}
          {result?.status === 'completed' && result?.result?.content && (() => {
            const audioUrls = result.result.content.match(/https?:\/\/[^\s<>"]+\.mp3/g);
            return audioUrls?.[0] ? (
              <div className="bg-gradient-to-r from-gray-900/80 to-purple-900/80 p-4 rounded-lg mb-4 border border-purple-500/30">
                <div className="flex items-center gap-4 mb-3">
                  <Button
                    onClick={handlePlayPause}
                    size="sm"
                    className="bg-purple-600 hover:bg-purple-700 text-white rounded-full w-12 h-12"
                  >
                    {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  </Button>
                  
                  <div className="flex-1">
                    <p className="text-white font-medium">{titleDraft || 'Generated Song'}</p>
                    <p className="text-gray-400 text-sm">{genreDraft} • {moodDraft}</p>
                  </div>
                  
                  <Button
                    onClick={handleDownloadSong}
                    size="sm"
                    variant="outline"
                    className="bg-transparent border-purple-500 text-purple-300 hover:bg-purple-600 hover:text-white"
                  >
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </Button>
                </div>
                
                {/* Audio element */}
                <audio
                  id={`music-audio-${task.id}`}
                  src={audioUrls[0]}
                  onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                  onEnded={() => setIsPlaying(false)}
                  preload="metadata"
                />
                
                {/* Progress bar */}
                <div className="flex items-center gap-3 text-sm text-gray-400">
                  <span>{formatTime(currentTime)}</span>
                  <div className="flex-1 bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-purple-500 h-2 rounded-full transition-all" 
                      style={{ width: duration ? `${(currentTime / duration) * 100}%` : '0%' }}
                    />
                  </div>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            ) : null;
          })()}

          {/* Prompt Section */}
          <div className="bg-gray-700/50 p-4 rounded-lg mb-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm text-gray-300 font-medium">Optimized Prompt:</p>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  if (isEditing) {
                    onEditPrompt(task.id, editingPrompt);
                  } else {
                    onStartEditing(task.id, task.prompt);
                  }
                }}
              >
                <Edit className="w-4 h-4 mr-1" />
                {isEditing ? 'Save' : 'Edit'}
              </Button>
            </div>
            {isEditing ? (
              <Textarea
                value={editingPrompt}
                onChange={(e) => onEditingPromptChange(task.id, e.target.value)}
                className="w-full min-h-[100px] font-mono text-sm"
              />
            ) : (
              <p className="text-sm text-gray-200 font-mono bg-gray-800 p-3 rounded border border-gray-600">
                {task.prompt}
              </p>
            )}
          </div>

          {/* Execution Result */}
          {result?.result && (
            <div className="mt-4 p-4 bg-blue-900/30 rounded-lg border border-blue-700/50">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-blue-200">Generation Result:</p>
                {result.result.usedPreviousContext && (
                  <Badge variant="outline" className="bg-green-800/50 text-green-200 border-green-600">
                    <ArrowRight className="w-3 h-3 mr-1" />
                    Used Previous Results
                  </Badge>
                )}
              </div>
              <div className="text-sm text-blue-100 mb-4 bg-gray-800/50 p-4 rounded border border-gray-600">
                <ConversationMessageRenderer content={result.result.content || JSON.stringify(result.result, null, 2)} />
              </div>
              
              {/* Feedback Section */}
              <div className="flex items-center gap-4 mb-4">
                <span className="text-sm text-gray-300">Rate this song:</span>
                <Button
                  variant={result.feedback === 'up' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => onResultFeedback(task.id, 'up')}
                >
                  <ThumbsUp className="w-4 h-4" />
                </Button>
                <Button
                  variant={result.feedback === 'down' ? 'destructive' : 'outline'}
                  size="sm"
                  onClick={() => onResultFeedback(task.id, 'down')}
                >
                  <ThumbsDown className="w-4 h-4" />
                </Button>
              </div>

              {/* Response Section */}
              <div className="mt-4 p-4 bg-gray-800/50 rounded-lg border border-gray-600">
                <p className="text-sm font-medium text-gray-200 mb-2">Request changes or variations:</p>
                <div className="flex gap-2">
                  <Textarea
                    value={resultResponse}
                    onChange={(e) => onResultResponseChange(task.id, e.target.value)}
                    placeholder="Ask for style changes, different tempo, or lyric modifications..."
                    className="flex-1 min-h-[80px]"
                  />
                  <Button
                    onClick={() => onResultResponse(task.id, resultResponse)}
                    disabled={!resultResponse?.trim()}
                    className="bg-blue-500 hover:bg-blue-600 text-white"
                  >
                    <Send className="w-4 h-4 mr-1" />
                    Send
                  </Button>
                </div>
                {result.userResponse && (
                  <div className="mt-2 text-xs text-gray-500">
                    Last request: {result.userResponse}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Error Display */}
          {result?.error && (
            <div className="mt-2 p-3 bg-red-50 border border-red-200 text-red-700 rounded-md">
              <AlertCircle className="inline-block w-4 h-4 mr-1 align-text-top" />
              {result.error}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MusicTaskCard;