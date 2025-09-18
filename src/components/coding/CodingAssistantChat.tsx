import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Send, User, Bot, Loader2, Check, AlertTriangle, Info } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { runAnalysis } from '@/utils/codeAnalysis';
import { testEdgeFunction } from '@/utils/testEdgeFunction';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { showSuccessToast, showErrorToast } from '@/components/ui/enhanced-toast';
import { detectLineChanges, formatLineChanges } from '@/utils/codeComparison';

function detectGenerationRequest(prompt: string): boolean {
  const generationKeywords = [
    'create', 'generate', 'build', 'make', 'write',
    'develop', 'implement', 'code', 'start', 'begin',
    'new', 'from scratch', 'initial', 'basic', 'add',
    'design', 'setup', 'initialize', 'bootstrap'
  ];
  
  const generationPhrases = [
    'help me', 'can you', 'please', 'i need', 'i want',
    'show me', 'how to', 'example of', 'template for'
  ];
  
  const codingTerms = [
    'code', 'program', 'function', 'class', 'method',
    'script', 'app', 'application', 'component', 'module',
    'algorithm', 'solution', 'project', 'file', 'tool'
  ];
  
  const lowerPrompt = prompt.toLowerCase();
  
  // Check for generation keywords + coding terms
  const hasGenerationKeyword = generationKeywords.some(keyword => 
    lowerPrompt.includes(keyword)
  );
  
  const hasCodingTerm = codingTerms.some(term => 
    lowerPrompt.includes(term)
  );
  
  const hasGenerationPhrase = generationPhrases.some(phrase => 
    lowerPrompt.includes(phrase)
  );
  
  // More flexible detection: any generation keyword OR phrase with coding terms
  return (hasGenerationKeyword && hasCodingTerm) || 
         (hasGenerationPhrase && hasCodingTerm) ||
         lowerPrompt.includes('from scratch') ||
         lowerPrompt.includes('start over') ||
         lowerPrompt.includes('blank');
}

interface EditOp {
  op: 'insert' | 'replace' | 'delete';
  start: { line: number; col: number };
  end?: { line: number; col: number };
  text?: string;
}

interface Edit {
  file_path: string;
  ops: EditOp[];
  summary?: string;
}

interface StudioAction {
  action: 'propose_edits' | 'request_permission' | 'apply_edits' | 'run_checks' | 'notify' | 'ask_user';
  [key: string]: any;
}

interface StudioResponse {
  message: string;
  actions?: StudioAction[];
}

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  studioResponse?: StudioResponse;
  pendingEdits?: Edit[];
  isAutosave?: boolean;
}

interface CodingAssistantChatProps {
  projectId: string;
  code: string;
  language: string;
  onCodeChange: (code: string) => void;
  filePath?: string;
}

const CodingAssistantChat: React.FC<CodingAssistantChatProps> = ({
  projectId,
  code,
  language,
  onCodeChange,
  filePath = 'main.py',
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState('gpt-5-2025-08-07');
  const [pendingEdits, setPendingEdits] = useState<Edit[] | null>(null);
  const { toast } = useToast();
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const sendMessage = useCallback(async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const isGenerationRequest = detectGenerationRequest(input.trim());
      console.log('💬 CodingAssistantChat sending message:', {
        projectId,
        codeLength: code.length,
        language,
        filePath,
        isGenerationRequest,
        userMessage: input.trim().substring(0, 100) + '...',
        timestamp: new Date().toISOString()
      });

      // Create context for the assistant
      const context = {
        project: { id: projectId, name: 'Coding Project' },
        open_file: { path: filePath, content: code || '' },
        file_tree: [filePath],
        model_hint: 'balanced',
        tools: { format: true, lint: true, typecheck: true, test: true },
        request_type: isGenerationRequest ? 'generation' : 'analysis'
      };

      console.log('🎯 Context created:', context);

      const response = await runAnalysis({
        projectId,
        userPrompt: `Context: ${JSON.stringify(context)}\n\nUser message: ${input.trim()}`,
        code: code || '',
        language,
      });

      console.log('📨 runAnalysis response:', {
        hasResponse: !!response,
        responseKeys: response ? Object.keys(response) : [],
        resultLength: response?.result?.length || 0,
        resultPreview: response?.result?.substring(0, 200) || 'no result'
      });

      let studioResponse: StudioResponse;
      let hasAppliedChanges = false;
      
      // Handle the response from OpenAI Assistant
      if (response?.result) {
        try {
          let parsed;
          
          // First check if result is already a parsed object
          if (typeof response.result === 'object') {
            parsed = response.result;
          } else {
            // Try to parse as JSON string
            parsed = JSON.parse(response.result);
          }
          
          // Check if the response contains code changes
          if (parsed && typeof parsed === 'object' && parsed.changes && Array.isArray(parsed.changes)) {
            // Apply code changes automatically
            const relevantChanges = parsed.changes.filter((change: any) => 
              change.path === filePath || change.path === 'main.html' || !change.path
            );
            
            if (relevantChanges.length > 0) {
              const change = relevantChanges[0];
              if (change.content) {
                const oldCode = code || '';
                const newCode = change.content;
                
                // Detect line changes
                const lineChanges = detectLineChanges(oldCode, newCode);
                const lineChangesText = formatLineChanges(lineChanges);
                
                onCodeChange(newCode);
                hasAppliedChanges = true;
                console.log('✅ Applied code changes automatically');
                
                // Create a detailed message with line changes
                const summary = parsed.summary || 'Code changes have been applied';
                const keyPoints = parsed['key-points'] || [];
                let message = `✅ **Changes Applied Successfully**\n\n${summary}`;
                
                if (lineChangesText) {
                  message += `\n\n${lineChangesText}`;
                }
                
                if (keyPoints.length > 0) {
                  message += '\n\n**Key Changes:**\n' + keyPoints.map((point: string) => `• ${point}`).join('\n');
                }
                
                studioResponse = {
                  message,
                  actions: []
                };
              }
            } else {
              // No relevant changes found
              const summary = parsed.summary || 'Response received';
              studioResponse = {
                message: summary,
                actions: []
              };
            }
          } else {
            // Handle other structured responses
            const message = parsed.message || parsed.content || parsed.summary || 'Response received';
            studioResponse = {
              message: typeof message === 'string' ? message : JSON.stringify(parsed, null, 2),
              actions: []
            };
          }
        } catch (parseError) {
          console.log('📝 Response is plain text, using as-is');
          // Fallback to plain text response
          studioResponse = {
            message: String(response.result),
            actions: []
          };
        }
      } else {
        studioResponse = {
          message: 'Analysis completed successfully.',
          actions: []
        };
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: studioResponse.message,
        timestamp: new Date(),
        studioResponse,
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Handle actions
      if (studioResponse.actions) {
        handleStudioActions(studioResponse.actions, assistantMessage.id);
      }
    } catch (error) {
      console.error('💥 CodingAssistantChat error:', {
        error,
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
        timestamp: new Date().toISOString()
      });

      // Provide more helpful error messages
      let errorMessage = 'Something went wrong';
      if (error instanceof Error) {
        if (error.message.includes('timeout') || error.message.includes('Timeout')) {
          errorMessage = 'The request timed out. This usually happens with complex operations. Please try breaking your request into smaller parts or try again.';
        } else if (error.message.includes('No code provided') || (error.message.includes('Missing code') && !code?.trim())) {
          errorMessage = error.message.includes('No code provided') ? error.message : 'No code provided. Please write some code in the editor or ask me to generate code for you (e.g., "Create a simple calculator function").';
        } else if (error.message.includes('Run timeout')) {
          errorMessage = 'The AI assistant is taking longer than expected. This might be due to high demand. Please try again or simplify your request.';
        } else {
          errorMessage = error.message;
        }
      }
      
      toast({
        title: "Error",
        description: `Failed to send message: ${errorMessage}`,
        variant: "destructive",
      });

      // Add error message to chat
      const errorMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: `❌ Error: ${errorMessage}`,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, projectId, code, language, filePath, toast]);

  const handleStudioActions = useCallback((actions: StudioAction[], messageId: string) => {
    actions.forEach(action => {
      switch (action.action) {
        case 'propose_edits':
          setPendingEdits(action.edits);
          setMessages(prev => prev.map(msg => 
            msg.id === messageId 
              ? { ...msg, pendingEdits: action.edits }
              : msg
          ));
          break;
        case 'notify':
          if (action.event === 'autosave') {
            // Show autosave notification
            const autosaveMessage: Message = {
              id: crypto.randomUUID(),
              role: 'assistant',
              content: action.text,
              timestamp: new Date(),
              isAutosave: true,
            };
            setMessages(prev => [...prev, autosaveMessage]);
            
            // Auto-remove after 3 seconds
            setTimeout(() => {
              setMessages(prev => prev.filter(msg => msg.id !== autosaveMessage.id));
            }, 3000);
          }
          break;
      }
    });
  }, []);

  const applyEdits = useCallback((edits: Edit[]) => {
    edits.forEach(edit => {
      if (edit.file_path === filePath) {
        let newCode = code;
        const lines = newCode.split('\n');
        
        // Apply operations in reverse order to maintain line numbers
        const sortedOps = [...edit.ops].sort((a, b) => 
          b.start.line - a.start.line || b.start.col - a.start.col
        );
        
        sortedOps.forEach(op => {
          const startLine = op.start.line - 1; // Convert to 0-based
          const startCol = op.start.col;
          
          switch (op.op) {
            case 'insert':
              if (op.text !== undefined) {
                const line = lines[startLine] || '';
                lines[startLine] = line.slice(0, startCol) + op.text + line.slice(startCol);
              }
              break;
            case 'replace':
              if (op.end && op.text !== undefined) {
                const endLine = op.end.line - 1;
                const endCol = op.end.col;
                
                if (startLine === endLine) {
                  const line = lines[startLine] || '';
                  lines[startLine] = line.slice(0, startCol) + op.text + line.slice(endCol);
                } else {
                  const startPart = (lines[startLine] || '').slice(0, startCol);
                  const endPart = (lines[endLine] || '').slice(endCol);
                  const newLines = [startPart + op.text + endPart];
                  lines.splice(startLine, endLine - startLine + 1, ...newLines);
                }
              }
              break;
            case 'delete':
              if (op.end) {
                const endLine = op.end.line - 1;
                const endCol = op.end.col;
                
                if (startLine === endLine) {
                  const line = lines[startLine] || '';
                  lines[startLine] = line.slice(0, startCol) + line.slice(endCol);
                } else {
                  const startPart = (lines[startLine] || '').slice(0, startCol);
                  const endPart = (lines[endLine] || '').slice(endCol);
                  const newLines = [startPart + endPart];
                  lines.splice(startLine, endLine - startLine + 1, ...newLines);
                }
              }
              break;
          }
        });
        
        newCode = lines.join('\n');
        onCodeChange(newCode);
      }
    });
    
    setPendingEdits(null);
    
    // Show autosave notification
    const autosaveMessage: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: '✅ Applied edits successfully',
      timestamp: new Date(),
      isAutosave: true,
    };
    setMessages(prev => [...prev, autosaveMessage]);
    
    setTimeout(() => {
      setMessages(prev => prev.filter(msg => msg.id !== autosaveMessage.id));
    }, 3000);
  }, [code, filePath, onCodeChange]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const testConnection = useCallback(async () => {
    console.log('🧪 Testing edge function connection...');
    const result = await testEdgeFunction();
    
    const testMessage: Message = {
      id: crypto.randomUUID(),
      role: 'assistant',
      content: result.success 
        ? `✅ ${result.message}\n\nData: ${JSON.stringify(result.data, null, 2)}`
        : `❌ Test failed: ${result.error}`,
      timestamp: new Date(),
    };
    setMessages(prev => [...prev, testMessage]);
  }, []);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }, [sendMessage]);

  return (
    <div className="h-full flex flex-col">
      <Card className="flex-1 flex flex-col">
        <div className="p-4 border-b border-border">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium">Model:</span>
              <Select value={selectedModel} onValueChange={setSelectedModel}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gpt-5-2025-08-07">GPT-5</SelectItem>
                  <SelectItem value="gpt-5-mini-2025-08-07">GPT-5 Mini</SelectItem>
                  <SelectItem value="gpt-4.1-2025-04-14">GPT-4.1</SelectItem>
                  <SelectItem value="o3-2025-04-16">o3 Reasoning</SelectItem>
                  <SelectItem value="o4-mini-2025-08-07">o4 Mini</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={testConnection}
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="h-3 w-3 animate-spin mr-1" /> : '🧪'} Test Connection
            </Button>
          </div>
        </div>

        <ScrollArea ref={scrollAreaRef} className="flex-1 p-4">
          {messages.length === 0 ? (
            <div className="text-center text-muted-foreground">
              <Bot className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>Start a conversation with your AI coding assistant</p>
              <p className="text-xs mt-2">I can help refactor, review, and improve your code</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <div key={message.id}>
                  <div
                    className={`flex items-start gap-3 ${
                      message.role === 'user' ? 'justify-end' : 'justify-start'
                    } ${message.isAutosave ? 'opacity-75' : ''}`}
                  >
                    {message.role === 'assistant' && !message.isAutosave && (
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <Bot className="h-4 w-4 text-primary" />
                      </div>
                    )}
                    {message.isAutosave && (
                      <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center flex-shrink-0">
                        <Check className="h-4 w-4 text-green-500" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-lg p-3 ${
                        message.role === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : message.isAutosave
                          ? 'bg-green-500/10 border border-green-500/20'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                    {message.role === 'user' && (
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </div>
                  
                  {/* Show pending edits */}
                  {message.pendingEdits && (
                    <div className="mt-3 ml-11">
                      <Alert>
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>
                          <div className="flex items-center justify-between">
                            <span>Proposed code changes - Do you want to apply them?</span>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setPendingEdits(null)}
                              >
                                Decline
                              </Button>
                              <Button 
                                size="sm"
                                onClick={() => applyEdits(message.pendingEdits!)}
                              >
                                Apply Changes
                              </Button>
                            </div>
                          </div>
                          <div className="mt-2 text-xs">
                            {message.pendingEdits.map((edit, i) => (
                              <div key={i} className="flex items-center gap-2">
                                <Badge variant="secondary">{edit.file_path}</Badge>
                                <span>{edit.summary || `${edit.ops.length} changes`}</span>
                              </div>
                            ))}
                          </div>
                        </AlertDescription>
                      </Alert>
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </ScrollArea>

        <div className="p-4 border-t border-border">
          <div className="flex gap-2">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask about your code, request refactoring, or get suggestions..."
              className="min-h-[60px] resize-none"
              disabled={isLoading}
            />
            <Button
              onClick={sendMessage}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="self-end"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default CodingAssistantChat;