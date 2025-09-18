
import React, { useState } from 'react';
import ConversationMessageRenderer from '@/components/ConversationMessageRenderer';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Play, Edit, ThumbsUp, ThumbsDown, Send, ArrowRight, Link, AlertCircle, Download as DownloadIcon } from 'lucide-react';
import { extractImageUrls } from '@/utils/contentImages';
import { isSupabaseStorageUrl } from '@/utils/storageUrl';
import { buildDownloadName } from '@/utils/fileNames';
import { useDownload } from '@/hooks/useDownload';
import { useToast } from '@/hooks/use-toast';
import MusicTaskCard from './MusicTaskCard';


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

interface TaskCardProps {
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

const TaskCard: React.FC<TaskCardProps> = ({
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
  
  // Lyrics state for Suno tasks
  const [lyricsDraft, setLyricsDraft] = useState(task.params?.lyrics || '');
  const [titleDraft, setTitleDraft] = useState(task.params?.title || '');

  const handleDownload = async (imageUrl: string, imageName: string) => {
    try {
      const name = buildDownloadName(imageName, undefined, imageUrl);
      await start(imageUrl, name);
      toast({
        title: "Success",
        description: "Image downloaded successfully",
      });
    } catch (err) {
      toast({
        title: "Error",
        description: error || "Failed to download image",
        variant: "destructive",
      });
    }
  };

  // Use Music-specific card for Suno tasks
  if (task.tool === 'Suno' || task.type === 'music') {
    return (
      <MusicTaskCard
        task={task}
        index={index}
        result={result}
        dependencies={dependencies}
        taskReady={taskReady}
        isLoading={isLoading}
        isEditing={isEditing}
        editingPrompt={editingPrompt}
        resultResponse={resultResponse}
        onExecuteTask={onExecuteTask}
        onEditPrompt={onEditPrompt}
        onStartEditing={onStartEditing}
        onResultFeedback={onResultFeedback}
        onResultResponse={onResultResponse}
        onEditingPromptChange={onEditingPromptChange}
        onResultResponseChange={onResultResponseChange}
        currentProject={currentProject}
      />
    );
  }

  return (
    <>
      
      <div
        className={`p-6 border-2 rounded-xl transition-colors ${
          taskReady ? 'border-gray-600 bg-gray-800/50' : 'border-orange-500/50 bg-orange-900/20'
        }`}
      >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-8 h-8 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-full flex items-center justify-center font-bold">
          {index + 1}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-white mb-2">{task.description}</h3>
          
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

          {/* Context Instructions */}
          {task.contextInstructions && (
            <div className="mb-4 p-3 bg-green-900/30 rounded-lg border border-green-700/50">
              <p className="text-sm font-medium text-green-300 mb-1">Integration Instructions:</p>
              <p className="text-sm text-green-200">{task.contextInstructions}</p>
            </div>
          )}

            <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-gray-400">Tool</p>
              <Badge variant="outline" className="mt-1 bg-gray-700 text-gray-200 border-gray-600">{task.tool}</Badge>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={() => {
                  // Pass updated params for Suno tasks
                  if (task.tool === 'Suno') {
                    const updatedTask = {
                      ...task,
                      params: {
                        ...task.params,
                        title: titleDraft,
                        lyrics: lyricsDraft
                      }
                    };
                    onExecuteTask(updatedTask);
                  } else {
                    onExecuteTask(task);
                  }
                }}
                disabled={result?.status === 'processing' || !taskReady || isLoading}
                className="bg-green-500 hover:bg-green-600 text-white"
                size="sm"
              >
                <Play className="w-4 h-4 mr-1" />
                {isLoading ? 'Generating...' : 'Execute Step'}
              </Button>
              {!taskReady && (
                <Badge variant="outline" className="bg-orange-100 text-orange-800 border-orange-300">
                  Waiting for dependencies
                </Badge>
              )}
              {result?.status === 'completed' && (
                <Badge variant="outline" className="bg-green-100 text-green-800 border-green-300">
                  Completed
                </Badge>
              )}
              {result?.status === 'failed' && (
                <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-300">
                  Failed
                </Badge>
              )}
            </div>
          </div>
          
          {/* Suno Lyrics Editor */}
          {task.tool === 'Suno' && (
            <div className="bg-purple-900/30 p-4 rounded-lg mb-4 border border-purple-700/50">
              <p className="text-sm text-purple-300 font-medium mb-3">🎵 Music Parameters</p>
              <div className="space-y-3">
                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-1">
                    Song Title
                  </label>
                  <input
                    type="text"
                    value={titleDraft}
                    onChange={(e) => setTitleDraft(e.target.value)}
                    placeholder="Enter song title..."
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white text-sm focus:border-purple-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-purple-200 mb-1">
                    Lyrics
                  </label>
                  <Textarea
                    value={lyricsDraft}
                    onChange={(e) => setLyricsDraft(e.target.value)}
                    placeholder="Enter song lyrics or leave empty for instrumental..."
                    rows={6}
                    className="w-full bg-gray-800 border border-gray-600 text-white font-mono text-sm focus:border-purple-500"
                  />
                </div>
              </div>
            </div>
          )}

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
                <p className="text-sm font-medium text-blue-200">Execution Result:</p>
                {result.result.usedPreviousContext && (
                  <Badge variant="outline" className="bg-green-800/50 text-green-200 border-green-600">
                    <ArrowRight className="w-3 h-3 mr-1" />
                    Used Previous Results
                  </Badge>
                )}
              </div>
              <div className="text-sm text-blue-100 mb-4 bg-gray-800/50 p-4 rounded border border-gray-600">
                {result.result.content ? (() => {
                  const html = result.result.content;
                  const imageUrls = extractImageUrls(html).filter(isSupabaseStorageUrl);
                  
                  return (
                    <div className="relative group">
                      {/* Use MessageRenderer so bold, headers, italics, etc. all work */}
                      <ConversationMessageRenderer content={html} />

                      {/* Download buttons for each Storage URL image */}
                      {imageUrls.map((url, idx) => (
                        <Button
                          key={url + idx}
                          size="sm"
                          variant="outline"
                          className="absolute top-2 opacity-0 group-hover:opacity-100"
                          style={{ right: `${8 + idx * 40}px` }}
                          onClick={() => handleDownload(url, `image-${Date.now()}-${idx}.png`)}
                          disabled={loading}
                        >
                          {loading ? (
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          ) : (
                            <DownloadIcon className="h-4 w-4" />
                          )}
                        </Button>
                      ))}
                    </div>
                  );
                })() : (
                  <pre className="text-sm overflow-x-auto">
                    {JSON.stringify(result.result, null, 2)}
                  </pre>
                )}

                {loading && (
                  <div className="mt-3 space-y-2">
                    <div className="h-4 w-full bg-gray-200 rounded-full animate-pulse">
                      <div className="h-4 bg-blue-600 rounded-full animate-[pulse_1s_ease-in-out_infinite]" style={{ width: '50%' }}></div>
                    </div>
                    <p className="text-sm text-muted-foreground">Downloading...</p>
                  </div>
                )}

                {error && (
                  <p className="text-sm text-destructive mt-2">{error}</p>
                )}
              </div>
              
              {/* Feedback Section */}
              <div className="flex items-center gap-4 mb-4">
                <span className="text-sm text-gray-300">Rate this result:</span>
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

              {/* Response/Details Section */}
              <div className="mt-4 p-4 bg-gray-800/50 rounded-lg border border-gray-600">
                <p className="text-sm font-medium text-gray-200 mb-2">Add details or ask for changes:</p>
                <div className="flex gap-2">
                  <Textarea
                    value={resultResponse}
                    onChange={(e) => onResultResponseChange(task.id, e.target.value)}
                    placeholder="Ask for more details, suggest changes, or provide additional context..."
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
                    Last response: {result.userResponse}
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
    </>
  );
};

export default TaskCard;
