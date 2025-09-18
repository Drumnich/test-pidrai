'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import ChatHistorySidebar from '@/components/ChatHistorySidebar';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { useParams, useNavigate } from 'react-router-dom';
import { RotateCcw, Loader2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import OrchestratorHeader from './orchestrator/OrchestratorHeader';
import WelcomeScreen from './orchestrator/WelcomeScreen';
import ProjectOverview from './orchestrator/ProjectOverview';
import TaskList from './orchestrator/TaskList';

import { createOrRetrieveUserSession, clearUserSessionCache } from '@/services/userSessionService';
import { invokeAIOrchestratorService, getUserFriendlyErrorMessage } from '@/services/aiOrchestratorService';
import { showErrorToast, showSuccessToast } from '@/components/ui/enhanced-toast';
import PlanRecovery from '@/components/PlanRecovery';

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

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  feedback?: 'up' | 'down' | null;
}

interface Task {
  id: string;
  type: 'text' | 'image' | 'audio' | 'code';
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
  };
}

interface Project {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
  status: 'planning' | 'executing' | 'completed';
  sessionId?: string;
}

// Normalized phase names for reliable UI state management
type Phase = 'idle' | 'auth' | 'session' | 'orchestrate' | 'verifying' | 'done' | 'error';

function ProjectTaskOrchestratorComponent() {
  const usePlanQueue = () => {
    const lockRef = useRef<Promise<void> | null>(null);
    return useCallback(async (fn: () => Promise<any>): Promise<any> => {
      // serialize calls
      const prev = lockRef.current || Promise.resolve();
      let release!: () => void;
      lockRef.current = new Promise<void>(res => (release = res));
      try {
        await prev;
        const out = await fn();
        return out;
      } finally {
        release();
        lockRef.current = null;
      }
    }, []);
  };

  // State declarations with operation token pattern
  const latestOp = useRef<string>('');
  const [planning, setPlanning] = useState(false);
  const [phase, setPhase] = useState<Phase>('idle');
  const [planError, setPlanError] = useState<string>('');
  const enqueue = usePlanQueue();
  const { sessionId } = useParams();
  console.log('AIOrchestrator: Current URL sessionId:', sessionId);
  console.log('AIOrchestrator: sessionId type:', typeof sessionId);
  console.log('AIOrchestrator: URL pathname:', window.location.pathname);
  const navigate = useNavigate();
  const { user } = useAuth();
  const [userInput, setUserInput] = useState('');
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isPlanning, setIsPlanning] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  const [loadingTaskId, setLoadingTaskId] = useState<string | null>(null);
  const [currentTaskIndex, setCurrentTaskIndex] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [isWelcomeMode, setIsWelcomeMode] = useState(false);
  const { toast } = useToast();
  const [executionResults, setExecutionResults] = useState<ExecutionResult[]>([]);
  const [isPaused, setIsPaused] = useState(false);
  const [stepFeedback, setStepFeedback] = useState<{[taskId: string]: string}>({});
  const [editingPrompts, setEditingPrompts] = useState<{[taskId: string]: string}>({});
  const [resultResponses, setResultResponses] = useState<{[taskId: string]: string}>({});

  const {
    currentSessionId,
    messages,
    addMessage,
    createNewSession,
    loadSession,
    refreshSessions,
  } = useConversationManager('pi');

  // Session-scoped grace period to mask DB visibility lag
  const [grace, setGrace] = useState(false);
  useEffect(() => {
    if (!currentSessionId) return;
    setGrace(true);
    const t = setTimeout(() => setGrace(false), 10000); // 10s grace
    return () => clearTimeout(t);
  }, [currentSessionId]);

  // Plan verification polling function
  const waitForPlanSave = async (sessionId: string, timeoutMs = 12000, intervalMs = 600) => {
    const end = Date.now() + timeoutMs;
    while (Date.now() < end) {
      const { data } = await supabase
        .from('plans')
        .select('id')
        .eq('session_id', sessionId)
        .limit(1);
      if (data?.length) return true;
      await new Promise(r => setTimeout(r, intervalMs));
    }
    return false;
  };

  // Load session on mount or when sessionId changes
  useEffect(() => {
    console.log('AIOrchestrator: URL sessionId changed to:', sessionId, 'current:', currentSessionId);
    if (sessionId && sessionId !== currentSessionId) {
      console.log('AIOrchestrator: Loading session from URL change');
      setIsWelcomeMode(false); // Clear welcome mode when loading existing session
      loadSession(sessionId);
    } else if (!sessionId) {
      // No session ID in URL, show welcome screen
      setIsWelcomeMode(true);
    }
  }, [sessionId, currentSessionId]);

  // Load project from database when sessionId changes
  useEffect(() => {
    const abortController = new AbortController();
    
    const loadProjectFromDatabase = async () => {
      if (!currentSessionId || currentSessionId.startsWith('local-')) {
        console.log('AIOrchestrator: No valid session to load from database');
        // Only reset state if we don't already have a project in memory
        if (!currentProject) {
          setCurrentProject(null);
          setShowResults(false);
          setExecutionResults([]);
        }
        // Don't clear planning state if we're actively creating a plan
        if (!isPlanning) {
          setIsPlanning(false);
        }
        return;
      }

      // Skip loading if we already have the right project for this session
      if (currentProject && (currentProject as any).sessionId === currentSessionId) {
        console.log('AIOrchestrator: Project already loaded for this session, skipping database load');
        return;
      }

      try {
        console.log('AIOrchestrator: Loading project from database for session:', currentSessionId);
        
        const { data: sessionData, error } = await supabase
          .from('chat_sessions')
          .select('project')
          .eq('id', currentSessionId)
          .abortSignal(abortController.signal)
          .single();

        if (abortController.signal.aborted) {
          console.log('AIOrchestrator: Database load aborted for session:', currentSessionId);
          return;
        }

        if (error) {
          console.error('AIOrchestrator: Error loading session from database:', error);
          // Only reset if we don't have a current project to preserve user's work
          if (!currentProject) {
            setCurrentProject(null);
            setShowResults(false);
            setExecutionResults([]);
          }
          setIsPlanning(false);
          return;
        }

        if (sessionData?.project) {
          console.log('AIOrchestrator: Restoring project from database:', sessionData.project);
          const projectData = sessionData.project as unknown as Project;
          // Mark project with sessionId to enable idempotence check
          (projectData as any).sessionId = currentSessionId;
          setCurrentProject(projectData);
          setShowResults(true);
          
          // Restore execution results if they exist
          const savedResults = (sessionData.project as any)?.executionResults || [];
          setExecutionResults(savedResults);
        } else {
          console.log('AIOrchestrator: No project found in database for session - this chat has no saved project data');
          // Show enhanced empty state with recovery options
          setCurrentProject(null);
          setShowResults(false);
          setExecutionResults([]);
          
        }
        
        // Always clear planning state when loading a session
        setIsPlanning(false);
      } catch (error: any) {
        if (error.name === 'AbortError') {
          console.log('AIOrchestrator: Database load aborted');
          return;
        }
        console.error('AIOrchestrator: Error loading project from database:', error);
        // Only reset if we don't have a current project to preserve user's work
        if (!currentProject) {
          setCurrentProject(null);
          setShowResults(false);
          setExecutionResults([]);
        }
        setIsPlanning(false);
      }
    };

    loadProjectFromDatabase();
    
    return () => {
      abortController.abort();
    };
  }, [currentSessionId]); // Removed currentProject from dependency array to prevent loops

  const executeTask = async (task: Task) => {
    const startTime = new Date();
    setLoadingTaskId(task.id);
    setExecutionResults(prevResults => [
      ...prevResults.filter(r => r.taskId !== task.id),
      {
        taskId: task.id,
        result: null,
        status: 'processing',
        startTime: startTime,
        endTime: null,
        error: undefined,
        feedback: null,
        userResponse: undefined,
      }
    ]);

    try {
      // Ensure we have a valid session ID for task execution
      const ensuredSessionId = await createOrRetrieveUserSession({ userIdRequired: true });
      
      // Enhanced payload construction with guaranteed session ID
      const payload = {
        sessionId: ensuredSessionId, // AUTHORITATIVE session ID
        userRequest: task.prompt,
        mode: 'execute',
        assistantType: task.tool, // e.g. "Suno", "ChatGPT", etc.
        project: { ...currentProject, userId: user?.id },
        task: task, // full Task object
        taskId: task.id, // required by the handler
        previousResult: '',
        executionResults: executionResults,
        userId: user?.id,
        correlationId: crypto.randomUUID()
      };
      
      console.log('[AIOrchestrator] ⚡ executeTask payload constructed:', {
        sessionId: payload.sessionId.slice(0, 8) + '...',
        taskId: task.id,
        tool: task.tool,
        payloadSize: new Blob([JSON.stringify(payload)]).size + ' bytes'
      });

      let res;
      try {
        res = await supabase.functions.invoke('ai-orchestrator', {
          body: payload
        });
      } catch (networkErr: any) {
        console.error('🚨 executeTask network error:', networkErr);
        throw new Error(`Network error: ${networkErr.message}`);
      }

      const { data, error } = res;
      if (error) {
        console.error('🚨 executeTask function error:', error);
        throw new Error(`Edge function error: ${error.message}`);
      }

      if (data.success) {
        const endTime = new Date();
        setExecutionResults(prevResults => {
          const updatedResults = prevResults.map(result =>
            result.taskId === task.id
              ? { ...result, result: data.result, status: 'completed' as const, endTime: endTime }
              : result
          );
          
          // Save execution results to database
          if (currentProject && currentSessionId && !currentSessionId.startsWith('local-')) {
            const updatedProject = {
              ...currentProject,
              executionResults: updatedResults
            };
            supabase
              .from('chat_sessions')
              .update({ project: updatedProject as any })
              .eq('id', currentSessionId)
              .then(({ data, error }) => {
                if (error) {
                  if (error.code === '42501' || error.message?.includes('permission')) {
                    console.warn('Cannot update project tasks: permission denied.')
                  } else {
                    console.error('Error updating project tasks:', error.message)
                  }
                }
              });
          }
          
          return updatedResults;
        });

        const contextNote = data.result.usedPreviousContext ? 
          " (Built upon previous step results)" : "";

        const assistantMessage: Message = {
          id: Date.now(),
          type: 'assistant',
          content: `✅ **${task.description}** - Complete\n\n${data.result?.content || 'Task executed successfully'}`,
          timestamp: new Date(),
          feedback: null
        };
        addMessage(assistantMessage);

      } else {
        throw new Error(data.error || 'Task execution failed');
      }
    } catch (error: any) {
      console.error('Error executing task:', error);
      
      // Handle different types of errors with specific user guidance
      let userFriendlyMessage = error.message;
      if (error.message?.includes('credits')) {
        userFriendlyMessage = 'Insufficient API credits. Please add more credits to your account and try again.';
      } else if (error.message?.includes('authentication') || error.message?.includes('API key')) {
        userFriendlyMessage = 'API authentication failed. Please check your API key configuration.';
      } else if (error.message?.includes('timed out')) {
        userFriendlyMessage = 'Generation is taking longer than expected. The task may still be processing - please try again in a few minutes.';
      } else if (error.message?.includes('Cannot read properties of undefined')) {
        userFriendlyMessage = 'Service temporarily unavailable. Please try again in a moment.';
      }
      const endTime = new Date();
        setExecutionResults(prevResults => {
          const updatedResults = prevResults.map(result =>
            result.taskId === task.id
              ? { ...result, status: 'failed' as const, error: error.message, endTime: endTime }
              : result
          );
          
          // Save execution results to database even on failure
          if (currentProject && currentSessionId && !currentSessionId.startsWith('local-')) {
            const updatedProject = {
              ...currentProject,
              executionResults: updatedResults
            };
            supabase
              .from('chat_sessions')
              .update({ project: updatedProject as any })
              .eq('id', currentSessionId)
              .then(({ data, error }) => {
                if (error) {
                  if (error.code === '42501' || error.message?.includes('permission')) {
                    console.warn('Cannot update project tasks: permission denied.')
                  } else {
                    console.error('Error updating project tasks:', error.message)
                  }
                }
              });
          }
          
          return updatedResults;
        });
      toast({
        title: "Task Failed",
        description: `Task "${task.description}" failed: ${error.message}`,
        variant: "destructive",
      });
    } finally {
      setLoadingTaskId(null);
    }
  };

  const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(String(s));

  const handleCreatePlan = useCallback(() => enqueue(async () => {
    const inputText = userInput;
    if (!inputText.trim()) {
      showErrorToast("Input Required", "Please enter a project description");
      return;
    }

    if (planning) return; // hard lock
    const op = crypto.randomUUID();
    latestOp.current = op;

    setPlanning(true); // set before any async
    setPhase('auth');
    setPlanError('');
    setShowResults(false);

    // Create user message first
    const newMessage: Message = {
      id: Date.now(),
      type: 'user',
      content: inputText,
      timestamp: new Date(),
      feedback: null
    };
    addMessage(newMessage);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.access_token) throw new Error('AUTH_MISSING');

      // Fresh session
      setPhase('session');
      clearUserSessionCache();
      const sid = await createOrRetrieveUserSession({ userIdRequired: true, persona: 'pi' });
      if (!isUuid(sid)) throw new Error('SESSION_ID_INVALID');

      // Navigate before network call
      navigate(`/ai-orchestrator/${sid}`, { replace: true });

      // Orchestrate
      setPhase('orchestrate');
      const correlationId = crypto.randomUUID();
      const plan = await invokeAIOrchestratorService({
        sessionId: sid,
        mode: 'plan',
        assistantType: 'project-planner',
        userRequest: inputText,
        correlationId,
      });

      // Confirm it's persisted before letting empty/fail render
      setPhase('verifying');
      await waitForPlanSave(sid);

      if (latestOp.current === op) {
        setPhase('done');
        const planResponse = plan as any;
        const processedProject: Project = {
          id: planResponse.id || crypto.randomUUID(),
          sessionId: sid,
          name: planResponse.title || `Project: ${inputText.slice(0, 30)}`,
          description: inputText,
          tasks: planResponse.steps?.map((step: any, index: number) => ({
            id: step.id || `task-${index}`,
            type: (step.type as 'text' | 'image' | 'audio' | 'code') || 'text',
            description: step.description || step.content || `Step ${index + 1}`,
            tool: step.tool || step.type || 'ChatGPT',
            prompt: step.prompt || step.content || step.description || '',
            status: 'pending' as const,
            contextInstructions: step.contextInstructions || '',
            dependsOn: step.dependsOn || [],
            params: step.params
          })) || [],
          status: 'planning' as const
        };

        // Save to database
        if (!sid.startsWith('local-')) {
          await supabase
            .from('chat_sessions')
            .update({ project: processedProject as any })
            .eq('id', sid);
        }

        setCurrentProject(processedProject);
        setShowResults(true);
        showSuccessToast("Plan Created", `Created a plan with ${processedProject.tasks.length} tasks`);
        refreshSessions();
      }

    } catch (e: any) {
      if (latestOp.current !== op) return; // stale resolve; ignore
      setPhase('error');
      const friendlyMessage = getUserFriendlyErrorMessage(e?.message || 'Unknown error');
      setPlanError(friendlyMessage);
      showErrorToast("Planning Failed", friendlyMessage);
    } finally {
      if (latestOp.current === op) setPlanning(false);
    }
  }), [userInput, user?.id, addMessage, navigate, refreshSessions, enqueue]);

  const handleEditPrompt = async (taskId: string, newPrompt: string) => {
    setCurrentProject(prevProject => {
      if (!prevProject) return null;
      
      const updatedProject = {
        ...prevProject,
        tasks: prevProject.tasks.map(task =>
          task.id === taskId
            ? { ...task, prompt: newPrompt, isEditing: false }
            : task
        )
      };
      
      // Save updated project to database
      if (currentSessionId && !currentSessionId.startsWith('local-')) {
        supabase
          .from('chat_sessions')
          .update({ project: updatedProject as any })
          .eq('id', currentSessionId)
          .then(({ data, error }) => {
            if (error) {
              if (error.code === '42501' || error.message?.includes('permission')) {
                console.warn('Cannot update project tasks: permission denied.')
              } else {
                console.error('Error updating project tasks:', error.message)
              }
            }
          });
      }
      
      return updatedProject;
    });

    setEditingPrompts(prev => {
      const updated = { ...prev };
      delete updated[taskId];
      return updated;
    });

    toast({
      title: "Prompt Updated",
      description: "Task prompt has been updated successfully.",
    });
  };

  const handleResultFeedback = (taskId: string, feedback: 'up' | 'down') => {
    setExecutionResults(prevResults =>
      prevResults.map(result =>
        result.taskId === taskId
          ? { ...result, feedback: feedback }
          : result
      )
    );

    const task = currentProject?.tasks.find(t => t.id === taskId);
    if (task) {
      const feedbackMessage: Message = {
        id: Date.now(),
        type: 'user',
        content: `${feedback === 'up' ? '👍' : '👎'} Feedback for "${task.description}"`,
        timestamp: new Date(),
        feedback: feedback
      };
      addMessage(feedbackMessage);
    }

    toast({
      title: feedback === 'up' ? "Positive Feedback Recorded" : "Negative Feedback Recorded",
      description: "Thank you for your feedback!",
    });
  };

  const handleResultResponse = async (taskId: string, response: string) => {
    if (!response.trim()) return;

    const task = currentProject?.tasks.find(t => t.id === taskId);
    if (!task) return;

    try {
      const { data, error } = await supabase.functions.invoke('ai-orchestrator', {
        body: {
          project: { ...currentProject, userId: user?.id },
          taskId: taskId,
          mode: 'feedback',
          userRequest: response,
          previousResult: executionResults.find(r => r.taskId === taskId)?.result,
          executionResults: executionResults
        }
      });

      if (error) throw error;

      if (data.success) {
        // Update execution results with refined result
        setExecutionResults(prevResults =>
          prevResults.map(result =>
            result.taskId === taskId
              ? { ...result, result: data.result, userResponse: response }
              : result
          )
        );

        const userMessage: Message = {
          id: Date.now(),
          type: 'user',
          content: response,
          timestamp: new Date(),
          feedback: null
        };
        addMessage(userMessage);

        const contextNote = data.result.usedProjectContext ? 
          " (Refined with project context)" : "";

        const assistantMessage: Message = {
          id: Date.now() + 1,
          type: 'assistant',
          content: `🔄 **${task.description}** - Updated\n\n${data.result?.content || 'Task updated successfully'}`,
          timestamp: new Date(),
          feedback: null
        };
        addMessage(assistantMessage);

        toast({
          title: "Response Applied",
          description: "Task has been updated based on your input.",
        });
      }
    } catch (error) {
      console.error('Error applying response:', error);
      toast({
        title: "Response Failed",
        description: "Failed to apply your response. Please try again.",
        variant: "destructive",
      });
    }

    setResultResponses(prev => ({ ...prev, [taskId]: '' }));
  };

  const handleNewChat = async () => {
    const newSessionId = await createNewSession();
    setCurrentProject(null);
    setShowResults(false);
    setUserInput('');
    setExecutionResults([]);
    setIsExecuting(false);
    setIsPaused(false);
    setStepFeedback({});
    setEditingPrompts({});
    setResultResponses({});
    setIsWelcomeMode(true); // Set welcome mode for new chats
    
    if (newSessionId && !newSessionId.startsWith('local-')) {
      navigate(`/ai-orchestrator/${newSessionId}`, { replace: true });
    } else {
      navigate('/ai-orchestrator', { replace: true });
    }
  };

  const handleSessionSelect = async (sessionId: string) => {
    console.log('AIOrchestrator: Selecting session:', sessionId);
    console.log('AIOrchestrator: Current sessionId before selection:', currentSessionId);
    console.log('AIOrchestrator: Current URL before navigation:', window.location.pathname);
    try {
      // Load the session first
      await loadSession(sessionId);
      console.log('AIOrchestrator: Session loaded, navigating to:', `/ai-orchestrator/${sessionId}`);
      
      // Load project data from database for this session
      try {
        const { data: sessionData, error } = await supabase
          .from('chat_sessions')
          .select('project')
          .eq('id', sessionId)
          .single();

        if (!error && sessionData?.project) {
          console.log('AIOrchestrator: Loading project for selected session:', sessionData.project);
          setCurrentProject(sessionData.project as unknown as Project);
          setShowResults(true);
          setExecutionResults([]);
        } else {
          console.log('AIOrchestrator: No project found for selected session');
          setCurrentProject(null);
          setShowResults(false);
          setExecutionResults([]);
        }
      } catch (error) {
        console.error('AIOrchestrator: Error loading project for session:', error);
        setCurrentProject(null);
        setShowResults(false);
        setExecutionResults([]);
      }
      
      // Navigate to the session
      navigate(`/ai-orchestrator/${sessionId}`, { replace: true });
      console.log('AIOrchestrator: Navigation completed');
    } catch (error) {
      console.error('AIOrchestrator: Error loading session:', error);
    }
  };

  const handleExamplePromptClick = (prompt: string) => {
    setUserInput(prompt);
  };

  const handleStartEditing = (taskId: string, prompt: string) => {
    setEditingPrompts(prev => ({ ...prev, [taskId]: prompt }));
  };

  const handleEditingPromptChange = (taskId: string, value: string) => {
    setEditingPrompts(prev => ({ ...prev, [taskId]: value }));
  };

  const handleResultResponseChange = (taskId: string, value: string) => {
    setResultResponses(prev => ({ ...prev, [taskId]: value }));
  };

  return (
    <div className="h-screen flex bg-gray-900 overflow-hidden">
      {/* Chat History Sidebar */}
      <div className="flex-shrink-0">
              <ChatHistorySidebar
                currentSessionId={currentSessionId}
                onSessionSelect={(sessionId) => {
                  navigate(`/ai-orchestrator/${sessionId}`);
                  handleSessionSelect(sessionId);
                }}
                onNewChat={() => {
                  navigate('/ai-orchestrator');
                  handleNewChat();
                }}
                currentPersona="pi"
              />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full">
        {/* Header */}
        <OrchestratorHeader currentSessionId={currentSessionId} />

        {/* Scrollable Content Area */}
        <div className="flex-1 overflow-y-auto">
          <div className="px-6 py-6">
            {(() => {
              const haveSession = Boolean(currentSessionId || sessionId);
              const haveProject = Boolean(currentProject);
              
              // treat all active phases as creating
              const creating =
                planning ||
                phase === 'auth' ||
                phase === 'session' ||
                phase === 'orchestrate' ||
                phase === 'verifying';

              const showWelcome = !haveSession || isWelcomeMode || (!haveProject && !creating && !grace);

              if (creating) {
                return (
                  <div className="flex flex-col items-center gap-2 py-10">
                    <div className="animate-spin h-5 w-5 rounded-full border-2 border-current border-t-transparent" />
                    <div className="text-sm opacity-75">
                      {phase === 'auth'        ? 'Checking your account…' :
                       phase === 'session'     ? 'Starting a new chat…'   :
                       phase === 'orchestrate' ? 'Generating your plan…'  :
                       phase === 'verifying'   ? 'Saving your plan…'      : 'Working…'}
                    </div>
                  </div>
                );
              } else if (showWelcome) {
                return (
                  <WelcomeScreen
                    userInput={userInput}
                    setUserInput={setUserInput}
                    isPlanning={planning}
                    onCreatePlan={() => handleCreatePlan()}
                    onExamplePromptClick={handleExamplePromptClick}
                  />
                );
              } else {
                return null; // Will show project view below
              }
            })()}
            
            {currentProject && showResults && (
              /* Project Results */
              <div className="space-y-6">
                {/* Project Overview */}
                {currentProject && (
                  <ProjectOverview project={currentProject} />
                )}

                {/* Task List */}
                {currentProject && (
                  <TaskList
                    project={currentProject}
                    executionResults={executionResults}
                    loadingTaskId={loadingTaskId}
                    editingPrompts={editingPrompts}
                    resultResponses={resultResponses}
                    onExecuteTask={executeTask}
                    onEditPrompt={handleEditPrompt}
                    onResultFeedback={handleResultFeedback}
                    onResultResponse={handleResultResponse}
                    onEditingPromptChange={handleEditingPromptChange}
                    onResultResponseChange={handleResultResponseChange}
                    onStartEditing={handleStartEditing}
                  />
                )}

                {/* Simple Action */}
                <div className="text-center">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setCurrentProject(null);
                      setShowResults(false);
                      setExecutionResults([]);
                    }}
                    className="px-6 py-2 bg-gray-700 border-gray-600 text-gray-300 hover:bg-gray-600"
                  >
                    <RotateCcw className="w-4 h-4 mr-2" />
                    New Project
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectTaskOrchestratorComponent;
