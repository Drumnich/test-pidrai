import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Loader2, Bot, Menu, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import ConversationMessageRenderer from '../ConversationMessageRenderer';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const MobileAIAssistant = () => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
  const { toast } = useToast();
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);
  
  const {
    currentSessionId,
    messages,
    setMessages,
    createNewSession,
    loadSession,
    saveMessage,
    updateSessionTitle
  } = useConversationManager('general');

  // Auto-resize textarea on input
  const handleInputResize = () => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const max = 128; // cap height (~5 lines)
    el.style.height = Math.min(el.scrollHeight, max) + 'px';
  };

  const handleSendMessage = async () => {
    if (!message.trim() || isLoading) return;

    let sessionId = currentSessionId;
    if (!sessionId) {
      sessionId = await createNewSession();
      if (!sessionId) return;
    }

    const newUserMessage: Message = {
      id: messages.length + 1,
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMessage]);
    await saveMessage(newUserMessage);
    
    const isFirstUserMessage = messages.filter(m => m.type === 'user').length === 0;
    if (isFirstUserMessage) {
      await updateSessionTitle(message);
    }

    const currentMessage = message;
    setMessage('');
    setIsLoading(true);

    try {
      const conversationHistory = [...messages, newUserMessage].map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: currentMessage,
          conversationHistory: conversationHistory,
          persona: 'general'
        }
      });

      if (error) throw new Error(error.message || 'Failed to get AI response');
      if (!data.success) throw new Error(data.error || 'AI service returned an error');

      const aiResponse: Message = {
        id: messages.length + 2,
        type: 'assistant',
        content: data.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiResponse]);
      await saveMessage(aiResponse);

    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive"
      });

      const errorMessage: Message = {
        id: messages.length + 2,
        type: 'assistant',
        content: "I apologize, but I'm having trouble connecting right now. Please try again in a moment.",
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
    setShowMenu(false);
  };

  const handleCopy = async (content: string, messageId: number) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedMessageId(messageId);
      setTimeout(() => setCopiedMessageId(null), 2000);
      toast({
        title: "Copied to clipboard",
        description: "Message copied successfully",
      });
    } catch (error) {
      toast({
        title: "Failed to copy",
        description: "Could not copy message to clipboard",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="flex flex-col min-h-[100dvh] h-[100dvh] bg-background overflow-hidden">
      {/* Mobile Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-card sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
            <Bot className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-card-foreground">Pidra AI</h1>
            <p className="text-sm text-muted-foreground">
              {isLoading ? 'Thinking...' : 'Ready to help!'}
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowMenu(!showMenu)}
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      {/* Menu Overlay */}
      {showMenu && (
        <div className="absolute inset-0 bg-background z-50 flex flex-col">
          <div className="flex items-center justify-between p-4 border-b border-border">
            <h2 className="font-semibold">Menu</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setShowMenu(false)}
            >
              ×
            </Button>
          </div>
          <div className="p-4 space-y-4">
            <Button
              onClick={handleNewChat}
              className="w-full justify-start"
              variant="outline"
            >
              New Chat
            </Button>
          </div>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-28">
        {messages.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Bot className="h-8 w-8 text-primary-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">How can I help you today?</h2>
            <p className="text-muted-foreground">Ask me anything you'd like to know!</p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[85%] ${
              msg.type === 'user'
                ? 'bg-primary text-primary-foreground rounded-2xl rounded-br-md'
                : 'bg-card text-card-foreground border border-border rounded-2xl rounded-bl-md'
            } px-4 py-3 relative group`}>
              {msg.type === 'assistant' && (
                <div className="flex items-center space-x-2 mb-2">
                  <Bot className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">Pidra AI</span>
                </div>
              )}
              {msg.type === 'assistant' ? (
                <ConversationMessageRenderer content={msg.content} />
              ) : (
                <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
              )}
              
              {msg.type === 'assistant' && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6"
                  onClick={() => handleCopy(msg.content, msg.id)}
                >
                  <Copy className="h-3 w-3" />
                </Button>
              )}
              
              {copiedMessageId === msg.id && (
                <div className="absolute -top-8 right-2 bg-foreground text-background text-xs px-2 py-1 rounded">
                  Copied!
                </div>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-card text-card-foreground border border-border rounded-2xl rounded-bl-md px-4 py-3 max-w-[85%]">
              <div className="flex items-center space-x-2 mb-2">
                <Bot className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">Pidra AI</span>
              </div>
              <div className="flex items-center space-x-2">
                <Loader2 className="h-4 w-4 animate-spin text-primary" />
                <span className="text-sm">Thinking...</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-card p-3 pb-[env(safe-area-inset-bottom)]">
        <div className="flex space-x-2">
          <Textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => { setMessage(e.target.value); handleInputResize(); }}
            onInput={handleInputResize}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage();
              }
            }}
            placeholder="Message Pidra AI..."
            className="flex-1 min-h-[48px] max-h-32 resize-none border-border focus-visible:ring-primary text-base rounded-md"
            disabled={isLoading}
            rows={1}
          />
          <Button
            onClick={handleSendMessage}
            disabled={!message.trim() || isLoading}
            size="icon"
            className="min-w-[48px] h-12 bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <Send className="h-5 w-5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default MobileAIAssistant;