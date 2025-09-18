import React, { useState, useCallback, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Send, Loader2, X, Clock, DollarSign, MapPin, Package, Phone, Star, Copy, Check, ArrowLeft } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useIsMobile } from '@/hooks/use-mobile';
import EnhancedChatMessage from '../EnhancedChatMessage';
import { TypingIndicator } from '../ui/typing-indicator';
import { ScrollToBottom } from '../ui/scroll-to-bottom';
import { useAutoScroll } from '@/hooks/useAutoScroll';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

/**
 * Props for the MobileStreamingChatInterface component
 */
interface MobileStreamingChatInterfaceProps {
  isOpen: boolean;
  onToggle: () => void;
}

/**
 * Mobile-optimized streaming chat interface component
 * Provides a full-screen chat experience for mobile devices
 * 
 * @param {MobileStreamingChatInterfaceProps} props - Component configuration
 * @param {boolean} props.isOpen - Controls the visibility of the mobile chat interface
 * @param {() => void} props.onToggle - Callback function to toggle chat visibility
 * 
 * @returns {JSX.Element} Mobile-optimized streaming chat interface
 */
const MobileStreamingChatInterface: React.FC<MobileStreamingChatInterfaceProps> = ({ isOpen, onToggle }) => {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showQuickQuestions, setShowQuickQuestions] = useState(true);
  const { toast } = useToast();
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
  const isMobile = useIsMobile();
  
  // Enhanced auto-scroll for mobile
  const {
    containerRef: messagesContainerRef,
    showScrollButton,
    newMessageCount,
    scrollToBottom,
    scrollToBottomInstant
  } = useAutoScroll([messages, isLoading]);

  const quickTopics = [
    { icon: DollarSign, text: "Pricing", color: "text-blue-600" },
    { icon: Clock, text: "AI Features", color: "text-green-600" },
    { icon: MapPin, text: "Getting Started", color: "text-purple-600" },
    { icon: Package, text: "Tool Directory", color: "text-orange-600" },
    { icon: Phone, text: "Contact Us", color: "text-pink-600" },
    { icon: Star, text: "Premium Plans", color: "text-yellow-600" }
  ];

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

  const handleSendMessage = async (messageText?: string) => {
    const textToSend = messageText || message;
    if (!textToSend.trim() || isLoading) return;

    const newUserMessage: Message = {
      id: messages.length + 1,
      type: 'user',
      content: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, newUserMessage]);
    setMessage('');
    setIsLoading(true);
    setShowQuickQuestions(false);

    try {
      const conversationHistory = messages.map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: textToSend,
          conversationHistory: conversationHistory,
          persona: 'pidrai-chatbot'
        }
      });

      if (error) {
        throw new Error(error.message || 'Failed to get AI response');
      }

      if (!data.success) {
        throw new Error(data.error || 'AI service returned an error');
      }

      const aiResponse: Message = {
        id: messages.length + 2,
        type: 'assistant',
        content: data.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiResponse]);

    } catch (error) {
      console.error('Error getting AI response:', error);
      toast({
        title: "Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive"
      });

      const errorMessage: Message = {
        id: messages.length + 2,
        type: 'assistant',
        content: "I apologize, but I'm having trouble connecting to my AI service right now. Please try again in a moment.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Message action handlers
  const handleRetry = useCallback((messageId: number | string) => {
    const messageIndex = messages.findIndex(m => m.id === messageId);
    if (messageIndex > 0) {
      const userMessage = messages[messageIndex - 1];
      if (userMessage.type === 'user') {
        handleSendMessage(userMessage.content);
      }
    }
  }, [messages]);

  const handleRegenerate = useCallback((messageId: number | string) => {
    handleRetry(messageId);
  }, [handleRetry]);

  const handleDeleteMessage = useCallback((messageId: number | string) => {
    setMessages(prev => prev.filter(m => m.id !== messageId));
  }, []);

  const handleQuickTopicClick = (topic: string) => {
    let prompt = "";
    switch(topic) {
      case "Pricing":
        prompt = "What are your pricing plans and what's included?";
        break;
      case "AI Features":
        prompt = "What AI features and tools do you offer?";
        break;
      case "Getting Started":
        prompt = "How do I get started with Pidrai?";
        break;
      case "Tool Directory":
        prompt = "Show me your AI tools directory";
        break;
      case "Contact Us":
        prompt = "How can I contact support?";
        break;
      case "Premium Plans":
        prompt = "Tell me about your premium subscription plans";
        break;
      default:
        prompt = topic;
    }
    handleSendMessage(prompt);
  };

  // Desktop version
  if (!isMobile) {
    if (!isOpen) {
      return (
        <div className="fixed bottom-6 right-6 z-50">
          <Button
            onClick={onToggle}
            className="bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white rounded-full w-14 h-14 shadow-lg p-0 animate-glow-pulse"
          >
            <img 
              src="/lovable-uploads/58d82b52-9355-4e60-ac7f-9663c134c899.png" 
              alt="Chat" 
              className="w-8 h-8 object-contain"
            />
          </Button>
        </div>
      );
    }

    return (
      <div className="fixed bottom-6 right-6 z-50 w-96 h-[600px] bg-white rounded-xl shadow-2xl border border-gray-200 flex flex-col overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-4 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
              <img 
                src="/lovable-uploads/58d82b52-9355-4e60-ac7f-9663c134c899.png" 
                alt="Pidrai" 
                className="w-5 h-5 object-contain"
              />
            </div>
            <div>
              <h3 className="font-semibold">Pidrai Assistant</h3>
              <p className="text-sm opacity-90">Your AI guide</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="text-white hover:bg-white/20 h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Messages */}
        <div className="relative flex-1 overflow-hidden">
          <div ref={messagesContainerRef} className="h-full overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <EnhancedChatMessage
                key={msg.id}
                message={msg}
                persona="pidrai"
                onRetry={handleRetry}
                onRegenerate={handleRegenerate}
                onDelete={handleDeleteMessage}
              />
            ))}

            {/* Quick Topics */}
            {showQuickQuestions && messages.length === 0 && (
              <div className="mt-4">
                <p className="text-sm text-gray-600 font-medium mb-3">Quick topics to get you started:</p>
                <div className="grid grid-cols-2 gap-2">
                  {quickTopics.map((topic, index) => (
                    <Button
                      key={index}
                      variant="outline"
                      onClick={() => handleQuickTopicClick(topic.text)}
                      className="flex items-center justify-start space-x-2 p-2 h-auto bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 rounded-md text-xs"
                    >
                      <topic.icon className={`w-3 h-3 ${topic.color}`} />
                      <span className="font-medium">{topic.text}</span>
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {/* Typing Indicator */}
            {isLoading && (
              <TypingIndicator 
                showPersonaBadge={true}
                personaName="PIDRAI"
                personaEmoji="🔮"
              />
            )}
          </div>
          
          {/* Scroll to Bottom Button */}
          <ScrollToBottom
            onClick={scrollToBottomInstant}
            visible={showScrollButton}
            unreadCount={newMessageCount}
          />
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-end space-x-2">
            <div className="flex-1 relative">
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ask me anything about PIDRAI..."
                className="min-h-[40px] max-h-[100px] resize-none pr-10 text-sm"
                disabled={isLoading}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
              />
              <Button
                onClick={() => handleSendMessage()}
                disabled={!message.trim() || isLoading}
                size="icon"
                className="absolute bottom-1 right-1 h-8 w-8"
              >
                {isLoading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Send className="h-3 w-3" />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Mobile version - full screen
  if (!isOpen) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={onToggle}
          className="bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white rounded-full w-14 h-14 shadow-lg p-0"
        >
          <img 
            src="/lovable-uploads/58d82b52-9355-4e60-ac7f-9663c134c899.png" 
            alt="Chat" 
            className="w-8 h-8 object-contain"
          />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      {/* Mobile Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-4 flex items-center space-x-3">
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggle}
          className="text-white hover:bg-white/20 h-10 w-10"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
          <img 
            src="/lovable-uploads/58d82b52-9355-4e60-ac7f-9663c134c899.png" 
            alt="Pidrai" 
            className="w-5 h-5 object-contain"
          />
        </div>
        <div>
          <h3 className="font-semibold text-lg">Pidrai Assistant</h3>
          <p className="text-sm opacity-90">Your AI guide</p>
        </div>
      </div>

      {/* Messages Area */}
      <div className="relative flex-1 overflow-hidden">
        <div ref={messagesContainerRef} className="h-full overflow-y-auto p-4 space-y-4">
          {messages.map((msg) => (
            <EnhancedChatMessage
              key={msg.id}
              message={msg}
              persona="pidrai"
              onRetry={handleRetry}
              onRegenerate={handleRegenerate}
              onDelete={handleDeleteMessage}
            />
          ))}

          {/* Quick Topics */}
          {showQuickQuestions && messages.length === 0 && (
            <div className="mt-4 px-1">
              <p className="text-base text-foreground font-medium mb-4">Quick topics to get you started:</p>
              <div className="grid grid-cols-1 gap-3">
                {quickTopics.map((topic, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    onClick={() => handleQuickTopicClick(topic.text)}
                    className="flex items-center justify-start space-x-3 p-4 h-auto bg-card hover:bg-muted border border-border text-foreground rounded-lg transition-colors"
                  >
                    <topic.icon className={`w-5 h-5 ${topic.color}`} />
                    <span className="font-medium text-base">{topic.text}</span>
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* Typing Indicator */}
          {isLoading && (
            <TypingIndicator 
              showPersonaBadge={true}
              personaName="PIDRAI"
              personaEmoji="🔮"
            />
          )}
        </div>
        
        {/* Scroll to Bottom Button */}
        <ScrollToBottom
          onClick={scrollToBottomInstant}
          visible={showScrollButton}
          unreadCount={newMessageCount}
        />
      </div>

      {/* Mobile Input Area */}
      <div className="p-4 bg-card border-t border-border safe-area-inset-bottom">
        <div className="flex items-end space-x-3">
          <div className="flex-1 relative">
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask me anything about PIDRAI..."
              className="min-h-[48px] max-h-[120px] resize-none pr-12 text-base"
              disabled={isLoading}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <Button
              onClick={() => handleSendMessage()}
              disabled={!message.trim() || isLoading}
              size="icon"
              className="absolute bottom-1 right-1 h-10 w-10"
            >
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MobileStreamingChatInterface;
