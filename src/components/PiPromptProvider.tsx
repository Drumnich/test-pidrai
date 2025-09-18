import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { Send, Copy, ExternalLink, Sparkles, ChevronDown, Link2, ClipboardList } from 'lucide-react';
import ChatMessage from './ChatMessage';
import StepCard from '@/components/PiPrompt/StepCard';
import ChatHistorySidebar from '@/components/ChatHistorySidebar';
import { useAuth } from '@/contexts/AuthContext';
import { useParams, useNavigate } from 'react-router-dom';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const PiPromptProvider = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [userInput, setUserInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastGuidance, setLastGuidance] = useState('');
  const [lastUserPrompt, setLastUserPrompt] = useState('');
  const { toast } = useToast();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  
  // Operation management for preventing duplicates
  const busy = useRef(false);
  const latestOp = useRef<string>('');

  const {
    currentSessionId,
    messages,
    addMessage,
    createNewSession,
    loadSession,
  } = useConversationManager('pi-prompt-provider');

  // Load session on mount or when sessionId changes
  useEffect(() => {
    if (sessionId && sessionId !== currentSessionId) {
      loadSession(sessionId);
    }
  }, [sessionId, currentSessionId, loadSession]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    // Only scroll to bottom for new messages if user is already near bottom
    if (isAtBottom && messages.length > 0) {
      setTimeout(() => scrollToBottom(), 100);
    }
  }, [messages, isAtBottom]);

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied!",
        description: "Prompt copied to clipboard",
      });
    } catch (error) {
      toast({
        title: "Copy failed",
        description: "Could not copy to clipboard",
        variant: "destructive",
      });
    }
  };

  type ParsedStep = {
    stepNumber: number;
    title: string;
    description?: string;
    prompt: string;
    toolName?: string;
    toolUrl?: string;
    outcome?: string;
  };

  const parsePiSteps = (content: string): ParsedStep[] => {
    const steps: ParsedStep[] = [];

     // Find step headers like: "Step 1 — Title" (allowing emoji/bold before 'Step')
     const stepHeaderRegex = /(\n|^)[^\n]*?Step\s*(\d+)\s*[—\-:\u2014]\s*(.+)/gi;
    const headers: Array<{ index: number; step: number; title: string }> = [];

    let m: RegExpExecArray | null;
    while ((m = stepHeaderRegex.exec(content)) !== null) {
      headers.push({ index: m.index, step: parseInt(m[2], 10), title: m[3].trim() });
    }

    if (headers.length) {
      for (let i = 0; i < headers.length; i++) {
        const start = headers[i].index;
        const end = i < headers.length - 1 ? headers[i + 1].index : content.length;
        const block = content.slice(start, end);

        // Description = first paragraph after header, before prompt marker
        const descMatch = block
          .replace(/^[^\n]*\n?/, '')
          .match(/([\s\S]*?)(\*\*(?:[\w ]+)?prompt(?:\s+to\s+copy)?:\*\*|$)/i);
        const description = descMatch ? descMatch[1].trim() : undefined;

        // Prompt extraction (supports Detailed/Comprehensive/Integration variants)
        let prompt = '';
        const promptMatchQuoted = block.match(/\*\*(?:[\w ]+)?prompt(?:\s+to\s+copy)?:\*\*[\s\S]*?"([\s\S]*?)"/i);
        if (promptMatchQuoted) {
          prompt = promptMatchQuoted[1].trim();
        } else {
          const promptCodeMatch = block.match(/\*\*(?:[\w ]+)?prompt(?:\s+to\s+copy)?:\*\*[\s\S]*?```([\s\S]*?)```/i);
          if (promptCodeMatch) prompt = promptCodeMatch[1].trim();
        }

        // Tool extraction
        let toolName: string | undefined;
        let toolUrl: string | undefined;
        const toolMatch = block.match(/Use this tool:\*\* \[([^\]]+)[^\]]*\]\(([^)]+)\)/i)
          || block.match(/Open in:\s*\[([^\]]+)\]\(([^)]+)\)/i)
          || block.match(/Tool:\s*\[([^\]]+)\]\(([^)]+)\)/i);
        if (toolMatch) {
          toolName = toolMatch[1].trim();
          toolUrl = toolMatch[2].trim();
        }

        // Outcome extraction (optional)
        const outcomeMatch = block.match(/Outcome:\s*([^\n]+)/i);
        const outcome = outcomeMatch ? outcomeMatch[1].trim() : undefined;

        if (prompt || toolUrl || description) {
          steps.push({
            stepNumber: headers[i].step,
            title: headers[i].title,
            description,
            prompt,
            toolName,
            toolUrl,
            outcome,
          });
        }
      }
    } else {
      // Fallback to simple prompt extraction if no headers found
      const simpleRegex = /\*\*(?:[\w ]+)?prompt(?:\s+to\s+copy)?:\*\*[\s\n]*"([\s\S]*?)"[\s\S]*?Use this tool:\*\* \[([^\]]+) [^\]]*\]\(([^)]+)\)/gi;
      let idx = 1;
      let sm: RegExpExecArray | null;
      while ((sm = simpleRegex.exec(content)) !== null) {
        steps.push({
          stepNumber: idx++,
          title: sm[2],
          description: undefined,
          prompt: sm[1].trim(),
          toolName: sm[2],
          toolUrl: sm[3],
        });
      }
    }

    return steps;
  };
  // Normal chat (guidance only)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!userInput.trim() || busy.current) {
      if (!userInput.trim()) {
        toast({
          title: "Input Required",
          description: "Please describe what you want to create",
          variant: "destructive",
        });
      }
      return;
    }

    const currentInput = userInput.trim();
    setUserInput('');
    setLastUserPrompt(currentInput);
    busy.current = true;
    setIsProcessing(true);
    const op = crypto.randomUUID();
    latestOp.current = op;

    try {
      // Add user message
      const userMessage: Message = {
        id: Date.now(),
        type: 'user',
        content: currentInput,
        timestamp: new Date(),
      };
      addMessage(userMessage);

      // Get last 5 messages for context
      const conversationHistory = messages.slice(-5).map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      const { data, error } = await supabase.functions.invoke('pi-prompt-provider', {
        body: { 
          userRequest: currentInput,
          conversationHistory: conversationHistory,
          autoProject: false // Only get guidance, no project creation
        }
      });

      if (error) throw error;

      // Check if this operation is still the latest
      if (latestOp.current !== op) return;

      if (data.success) {
        const guidance = data.response || data.guidance;
        setLastGuidance(guidance || '');

        const assistantMessage: Message = {
          id: Date.now() + 1,
          type: 'assistant',
          content: guidance,
          timestamp: new Date(),
        };
        addMessage(assistantMessage);

        toast({
          title: "Guidance Generated!",
          description: "Your step-by-step AI guidance is ready",
        });
      } else {
        throw new Error(data.error || 'Failed to generate guidance');
      }
    } catch (error: any) {
      console.error('Error generating guidance:', error);
      if (latestOp.current === op) {
        toast({
          title: "Generation Failed",
          description: error.message || "Failed to generate guidance. Please try again.",
          variant: "destructive",
        });
      }
    } finally {
      if (latestOp.current === op) {
        busy.current = false;
        setIsProcessing(false);
      }
    }
  };

  // Explicit project creation
  const createProjectFromLast = async () => {
    if (!lastUserPrompt || busy.current) return;

    busy.current = true;
    setIsProcessing(true);
    const op = crypto.randomUUID();
    latestOp.current = op;
    const correlationId = crypto.randomUUID();

    try {
      const { data, error } = await supabase.functions.invoke('pi-prompt-provider', {
        body: { 
          userRequest: lastUserPrompt,
          autoProject: true, // Explicitly create project
          correlationId 
        }
      });

      if (error) throw error;

      // Check if this operation is still the latest
      if (latestOp.current !== op) return;

      if (data.success && data.sessionId) {
        toast({
          title: "Project Created!",
          description: "Your project has been created successfully. Redirecting to AI Orchestrator...",
        });
        
        // Small delay to show the toast before navigation
        setTimeout(() => {
          if (latestOp.current === op) {
            navigate(`/ai-orchestrator/${data.sessionId}`);
          }
        }, 1000);
      } else {
        throw new Error(data.error || 'Failed to create project');
      }
    } catch (error: any) {
      console.error('Error creating project:', error);
      if (latestOp.current === op) {
        toast({
          title: "Error",
          description: error.message || "Failed to create project",
          variant: "destructive",
        });
      }
    } finally {
      if (latestOp.current === op) {
        busy.current = false;
        setIsProcessing(false);
      }
    }
  };

  // Welcome message for new users
  const welcomeMessage = messages.length === 0 ? {
    id: 0,
    type: 'assistant' as const,
    content: `🎯 **Welcome to Pidra Optimizer!**

I'm your AI prompt optimization assistant. I'll give you:
- **Optimized prompts** ready to copy and paste
- **Direct tool links** to the best AI platforms
- **Step-by-step workflows** that build upon each other

**Simply tell me what you want to create!**

**Examples:**
- "I want to create a website for my bakery"
- "Help me build a marketing campaign for my startup"  
- "I need to create a presentation about climate change"
- "Generate a logo and brand identity for my coffee shop"

Just describe your project and I'll provide the exact prompts and tools you need! 🚀`,
    timestamp: new Date(),
  } : null;

  const allMessages = welcomeMessage ? [welcomeMessage, ...messages] : messages;

  return (
    <div className="flex h-screen">
      <ChatHistorySidebar
        currentSessionId={currentSessionId}
        onSessionSelect={(sessionId) => {
          navigate(`/pi-prompt-provider/${sessionId}`);
          loadSession?.(sessionId);
        }}
        onNewChat={() => {
          navigate('/pi-prompt-provider');
          createNewSession?.();
        }}
        currentPersona="pi-prompt-provider"
      />
      <div className="flex flex-col flex-1 bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
        {/* Header */}
        <div className="glass-dark border-b border-purple-500/30 p-4">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-600 to-purple-800 rounded-xl flex items-center justify-center overflow-hidden">
                <img src="/lovable-uploads/58d82b52-9355-4e60-ac7f-9663c134c899.png" alt="Pidra Logo" className="h-5 w-5 object-contain" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">Pidra Optimizer</h1>
                <div className="mt-1 flex items-center gap-2 text-xs">
                  <Badge variant="secondary" className="bg-purple-500/20 text-purple-200">Prompts</Badge>
                  <Badge variant="secondary" className="bg-purple-500/20 text-purple-200">Tool links</Badge>
                  <Badge variant="secondary" className="bg-purple-500/20 text-purple-200">Step-by-step</Badge>
                </div>
              </div>
            </div>
            <Button
              variant="outline"
              onClick={() => createNewSession?.()}
              className="border-purple-500/30 hover:bg-purple-500/10"
            >
              New chat
            </Button>
          </div>
        </div>

        {/* Messages */}
        <div ref={scrollContainerRef} onScroll={(e) => {
          const el = e.currentTarget;
          const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
          setIsAtBottom(nearBottom);
        }} className="flex-1 overflow-y-auto p-4">
          <div className="max-w-4xl mx-auto space-y-6">
            {allMessages.map((message) => (
              <div key={message.id}>
                <ChatMessage
                  message={message}
                  workspaceColor="bg-primary"
                  avatarLetter="P"
                  assistantName="Pidra Optimizer"
                  assistantAvatarLetter="P"
                  avatarGradient="bg-gradient-to-r from-primary to-primary/80"
                  bubbleClass="bg-gradient-to-r from-primary to-primary/80 border border-primary/20 text-white rounded-3xl rounded-bl-lg shadow-xl"
                />

                {message.type === 'assistant' && (() => {
                  const steps = parsePiSteps(message.content);
                  if (!steps.length) return null;
                  const allPrompts = steps.map(s => s.prompt).filter(Boolean).join('\n\n');
                  const anyLinks = steps.some(s => !!s.toolUrl);
                  return (
                    <div className="mt-4 space-y-3">
                      <div className="flex items-center gap-2 justify-end">
                        {allPrompts && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard(allPrompts)}
                            aria-label="Copy all prompts"
                            className="border-primary/30 hover:bg-primary/10"
                          >
                            <ClipboardList className="h-4 w-4 mr-1" /> Copy all
                          </Button>
                        )}
                        {anyLinks && (
                          <Button
                            size="sm"
                            onClick={() => {
                              if (window.confirm('Open all tool links in new tabs?')) {
                                steps.forEach(s => s.toolUrl && window.open(s.toolUrl, '_blank'));
                              }
                            }}
                            aria-label="Open all tools"
                            className="btn-cosmic"
                          >
                            <Link2 className="h-4 w-4 mr-1" /> Open all
                          </Button>
                        )}
                      </div>

                      {steps.map((s, index) => (
                        <StepCard
                          key={index}
                          stepNumber={s.stepNumber || index + 1}
                          title={s.title || `Step ${s.stepNumber || index + 1}`}
                          description={s.description}
                          prompt={s.prompt}
                          toolName={s.toolName}
                          toolUrl={s.toolUrl}
                          outcome={s.outcome}
                          onCopy={() => copyToClipboard(s.prompt)}
                          onOpenTool={() => s.toolUrl && window.open(s.toolUrl, '_blank')}
                        />
                      ))}
                    </div>
                  );
                })()}

              </div>
            ))}

            {/* Show Create Project button after guidance is provided */}
            {lastGuidance && !isProcessing && (
              <div className="flex justify-center mt-6 p-4">
                <Button 
                  onClick={createProjectFromLast}
                  className="btn-cosmic px-8 py-3 text-lg"
                  disabled={busy.current}
                >
                  {busy.current ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 mr-2 border-b-2 border-white"></div>
                      Creating Project...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 mr-2" />
                      Create Project from this Guidance
                    </>
                  )}
                </Button>
              </div>
            )}
            
            {isProcessing && (
              <div className="space-y-3">
                {[0,1].map((i) => (
                  <article key={i} className="card-cosmic p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-8 w-8 rounded-full" />
                        <Skeleton className="h-4 w-40" />
                      </div>
                      <Skeleton className="h-4 w-24" />
                    </div>
                    <Skeleton className="h-16 w-full" />
                    <div className="mt-3 flex gap-2">
                      <Skeleton className="h-8 w-24" />
                      <Skeleton className="h-8 w-24" />
                    </div>
                  </article>
                ))}
              </div>
            )}
            
            <div ref={messagesEndRef} />

            {!isAtBottom && (
              <Button
                size="sm"
                onClick={scrollToBottom}
                className="fixed bottom-24 right-6 shadow-lg"
                aria-label="Scroll to bottom"
              >
                <ChevronDown className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        {/* Input Form */}
        <div className="glass-dark border-t border-purple-500/30 p-4">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="flex space-x-3">
              <Textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSubmit(e as any);
                  }
                }}
                placeholder="Describe what you want to create... (e.g., 'I want to build a website for my restaurant')"
                className="flex-1 bg-gray-800/50 border-purple-500/30 text-white placeholder-gray-400 resize-none"
                rows={3}
                disabled={isProcessing}
              />
              <Button
                type="submit"
                disabled={isProcessing || !userInput.trim()}
                className="btn-cosmic px-6"
              >
                {isProcessing ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-1" />
                    Generate
                  </>
                )}
              </Button>
            </form>
            
            <div className="mt-3 flex items-center justify-center space-x-4 text-xs text-purple-300">
              <div className="flex items-center space-x-1">
                <Sparkles className="h-3 w-3" />
                <span>Optimized prompts</span>
              </div>
              <div className="flex items-center space-x-1">
                <ExternalLink className="h-3 w-3" />
                <span>Direct tool links</span>
              </div>
              <div className="flex items-center space-x-1">
                <img src="/lovable-uploads/58d82b52-9355-4e60-ac7f-9663c134c899.png" alt="Pidra" className="h-3 w-3" />
                <span>Step-by-step guidance</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PiPromptProvider;