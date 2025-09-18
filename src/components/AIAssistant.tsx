
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, Bot, Copy, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import ChatHistorySidebar from './ChatHistorySidebar';
import ConversationMessageRenderer, { parseDraSteps } from './ConversationMessageRenderer';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import ModelSelector from './ModelSelector';
import { useIsMobile } from '@/hooks/use-mobile';
import MobileAIAssistant from './mobile/MobileAIAssistant';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const DEBUG = false;

const AIAssistant = () => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
  const [selectedModel, setSelectedModel] = useState('gpt-4o-mini');
  const [customAssistantId, setCustomAssistantId] = useState('asst_PSc1m4gh93gXbLYmK0WFHotH');
  const [enableWebSearch, setEnableWebSearch] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // Use mobile layout on mobile devices
  if (isMobile) {
    return <MobileAIAssistant />;
  }
  
  const {
    currentSessionId,
    messages,
    setMessages,
    createNewSession,
    loadSession,
    saveMessage,
    updateSessionTitle
  } = useConversationManager('original');

  const handleCopy = async (messageContent: string, messageId: number) => {
    try {
      await navigator.clipboard.writeText(messageContent);
      setCopiedMessageId(messageId);
      toast({
        title: "Copied!",
        description: "Message copied to clipboard",
      });
      setTimeout(() => setCopiedMessageId(null), 2000);
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Failed to copy message to clipboard",
        variant: "destructive"
      });
    }
  };

  const handleSendMessage = async () => {
    if (!message.trim() || isLoading) return;

    // Create new session if none exists
    let sessionId = currentSessionId;
    if (!sessionId) {
      sessionId = await createNewSession();
      if (!sessionId) return;
    }

    // Check if last AI message is in the new format
    const lastAiMsg = [...messages].reverse().find(m => m.type === 'assistant');
    let userMessageContent = message;
    if (lastAiMsg && !parseDraSteps(lastAiMsg.content)) {
      userMessageContent += '\n\n(Please answer ONLY in the strict step-by-step format: for each step, give the step name, best AI tool, why this tool, and a copy-paste prompt. Do NOT add extra sections or summaries.)';
    }

    const newUserMessage: Message = {
      id: messages.length + 1,
      type: 'user',
      content: userMessageContent,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMessage]);
    // Extra logging for type
    if (newUserMessage.type !== 'user' && newUserMessage.type !== 'assistant') {
      console.error('Invalid message type:', newUserMessage.type);
      return;
    }
    await saveMessage(newUserMessage);
    
    // Update session title if this is the first user message
    const isFirstUserMessage = messages.filter(m => m.type === 'user').length === 0;
    if (isFirstUserMessage) {
      await updateSessionTitle(message);
    }

    setMessage('');
    setIsLoading(true);

    try {
      console.log('Sending message to AI service...');
      
      // Prepare conversation history for the AI
      // conversation history not required by stream endpoint

      const { data: { session } } = await supabase.auth.getSession();
      const accessToken = session?.access_token;
      if (!accessToken) {
        throw new Error('Not authenticated');
      }

      const response = await fetch(`https://cvxmrgfimsollzuakrfi.supabase.co/functions/v1/ai-chat-stream`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessageContent,
          modelId: selectedModel,
          persona: 'original',
          enableWebSearch: enableWebSearch,
          systemInstruction: undefined
        })
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      let fullResponse = '';
      const decoder = new TextDecoder();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split('\n');
        
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue;
          const data = line.slice(6);
          if (!data || data === '[DONE]') continue;
          try {
            const parsed = JSON.parse(data);
            if (parsed.type === 'error') {
              throw new Error(parsed.error?.message || 'Stream error');
            }
            const piece = parsed?.output?.content ?? parsed?.content ?? parsed?.delta ?? parsed?.text ?? '';
            if (typeof piece === 'string' && piece) fullResponse += piece;
          } catch (e) {
            // Ignore malformed lines
          }
        }
      }

      console.log('Received AI response:', fullResponse);

      const aiResponse: Message = {
        id: messages.length + 2,
        type: 'assistant',
        content: fullResponse,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiResponse]);
      // Extra logging for type
      if (aiResponse.type !== 'user' && aiResponse.type !== 'assistant') {
        console.error('Invalid message type:', aiResponse.type);
        return;
      }
      await saveMessage(aiResponse);

    } catch (error) {
      console.error('Error getting AI response:', error);
      toast({
        title: "Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive"
      });

      // Add error message to chat
      const errorMessage: Message = {
        id: messages.length + 2,
        type: 'assistant',
        content: "I apologize, but I'm having trouble connecting to my AI service right now. Please try again in a moment.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      await saveMessage(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleNewChat = async () => {
    await createNewSession();
  };

  const handleSessionSelect = async (sessionId: string) => {
    await loadSession(sessionId);
  };

  // In the render, show a warning if the last AI message is not in the new format
  const lastAiMsgForWarning = [...messages].reverse().find(m => m.type === 'assistant');
  const draSteps = lastAiMsgForWarning ? parseDraSteps(lastAiMsgForWarning.content) : null;

  return (
    <div className="min-h-[80vh] h-[80vh] max-h-[90vh] flex bg-white border border-gray-300 rounded-lg overflow-hidden">
      {/* Chat History Sidebar */}
      <ChatHistorySidebar
        currentSessionId={currentSessionId}
        onSessionSelect={handleSessionSelect}
        onNewChat={handleNewChat}
        currentPersona="original"
      />

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Chat Header */}
        <div className="p-4 border-b border-gray-300 bg-light-blue">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-gray-200">
              <img 
                src="/lovable-uploads/f82410b3-beee-42db-a29a-e56e6ab3c3a3.png" 
                alt="Pidra AI Assistant" 
                className="h-6 w-6 object-contain"
              />
            </div>
            <div>
              <h3 className="font-semibold text-black">Pidra AI Assistant</h3>
              <p className="text-sm text-gray-700">
                {isLoading ? 'Thinking...' : 'Online and ready to help!'}
              </p>
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 space-y-4 bg-gray-50">
          {DEBUG && !draSteps && lastAiMsgForWarning && (
            <div className="mb-4 p-4 bg-yellow-100 border-l-4 border-yellow-500 text-yellow-900 rounded">
              <strong>Warning:</strong> Dra's answer is not in the new step-by-step format. Please try rephrasing your question or click send again.
            </div>
          )}
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] relative group ${
                msg.type === 'user'
                  ? 'bg-black text-white rounded-lg rounded-br-sm'
                  : 'bg-white text-black border border-gray-300 rounded-lg rounded-bl-sm'
              } p-4`}>
                {msg.type === 'assistant' && (
                  <>
                    <div className="flex items-center space-x-2 mb-3">
                      <img 
                        src="/lovable-uploads/f82410b3-beee-42db-a29a-e56e6ab3c3a3.png" 
                        alt="Pidra AI Assistant" 
                        className="h-5 w-5 object-contain"
                      />
                      <span className="text-sm font-semibold text-black">Pidra AI Assistant</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleCopy(msg.content, msg.id)}
                      className="absolute top-2 right-2 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-gray-100 text-gray-500 hover:text-gray-700"
                    >
                      {copiedMessageId === msg.id ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    </Button>
                  </>
                )}
                {msg.type === 'assistant' ? (
                  <ConversationMessageRenderer content={msg.content} />
                ) : (
                  <div className="text-sm leading-relaxed whitespace-pre-wrap">
                    {msg.content.replace(/\(Please answer ONLY in the strict step-by-step format:[\s\S]*?\)/g, '').trim()}
                  </div>
                )}
                <p className={`text-xs mt-3 pt-2 border-t ${
                  msg.type === 'user' 
                    ? 'text-gray-300 border-gray-600' 
                    : 'text-gray-500 border-gray-200'
                }`}>
                  {msg.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white text-black border border-gray-300 rounded-lg rounded-bl-sm p-4 max-w-[85%]">
                <div className="flex items-center space-x-2 mb-3">
                  <img 
                    src="/lovable-uploads/f82410b3-beee-42db-a29a-e56e6ab3c3a3.png" 
                    alt="Pidra AI Assistant" 
                    className="h-5 w-5 object-contain"
                  />
                  <span className="text-sm font-semibold text-black">Pidra AI Assistant</span>
                </div>
                <div className="flex items-center space-x-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span className="text-sm">Thinking...</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 border-t border-gray-300 bg-white">
          <div className="flex space-x-2 mb-2">
            <Input
              value={customAssistantId}
              onChange={(e) => setCustomAssistantId(e.target.value)}
              placeholder="Custom Assistant ID (optional)"
              className="flex-1 border-gray-300 focus:border-black focus:ring-black text-xs"
            />
            <label className="flex items-center space-x-2 text-sm">
              <input
                type="checkbox"
                checked={enableWebSearch}
                onChange={(e) => setEnableWebSearch(e.target.checked)}
                className="rounded"
              />
              <span>Web Search</span>
            </label>
          </div>
          <div className="flex space-x-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Ask me anything about AI tools, building projects, or getting started..."
              className="flex-1 border-gray-300 focus:border-black focus:ring-black"
              disabled={isLoading}
            />
            <ModelSelector 
              selectedModel={selectedModel} 
              onModelChange={setSelectedModel} 
            />
            <Button
              onClick={handleSendMessage}
              disabled={!message.trim() || isLoading}
              size="icon"
              className="bg-black hover:bg-gray-800 text-white"
            >
              {isLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIAssistant;
