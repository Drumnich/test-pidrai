import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send, Paperclip, X, Menu, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { useToast } from '@/hooks/use-toast';
import { useIsMobile } from '@/hooks/use-mobile';
import ChatMessage from '../ChatMessage';
import ModelSelector from '../ModelSelector';
import { MODEL_CONFIGS } from '@/config/models';
import { supabase } from '@/integrations/supabase/client';
import { sendImageGenerationRequest } from "@/services/aiMessageService";
import { buildDownloadName } from "@/utils/fileNames";
import { extractImageUrls } from "@/utils/contentImages";
import { isSupabaseStorageUrl } from "@/utils/storageUrl";
import { isImageIntent } from "@/utils/imageIntent";

interface MobileChatLayoutProps {
  workspaceTitle: string;
  workspaceDescription: string;
  workspaceIcon: string;
  workspaceColor: string;
  workspaceRoute: string;
  avatarLetter: string;
  avatarGradient: string;
  features: Array<{
    icon: string;
    title: string;
    description: string;
  }>;
  placeholder: string;
  mode: string;
}

const MobileChatLayout: React.FC<MobileChatLayoutProps> = ({
  workspaceTitle,
  workspaceDescription,
  workspaceIcon,
  workspaceColor,
  workspaceRoute,
  avatarLetter,
  avatarGradient,
  features,
  placeholder,
  mode
}) => {
  const navigate = useNavigate();
  const { assistant } = useParams();
  const { user } = useAuth();
  const { hasAccess } = useSubscriptionContext();
  const { toast } = useToast();
  const isMobile = useIsMobile();
  
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [selectedModel, setSelectedModel] = useState('gpt-5-mini');
  const [showMenu, setShowMenu] = useState(false);
  const [inputHeight, setInputHeight] = useState(56); // Dynamic input height
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  
  // Get persona from route
  const getPersonaFromRoute = (route: string) => {
    if (route.includes('business')) return 'business';
    if (route.includes('artist')) return 'artist';
    if (route.includes('student')) return 'student';
    if (route.includes('developer')) return 'developer';
    if (route.includes('executive')) return 'executive';
    if (route.includes('analyst')) return 'analyst';
    return 'business';
  };

  const persona = getPersonaFromRoute(workspaceRoute);
  const { messages, addMessage, createNewSession, currentSessionId } = useConversationManager(persona);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    const userMessages = messages.filter(msg => msg.type === 'user');
    if (userMessages.length > 0) {
      setShowWelcome(false);
    }
  }, [messages]);

  // Auto-resize textarea
  const handleInputResize = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      const maxHeight = 120; // Max 5 lines
      const newHeight = Math.min(scrollHeight, maxHeight);
      textarea.style.height = `${newHeight}px`;
      setInputHeight(newHeight);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputMessage(e.target.value);
    handleInputResize();
  };

  const handleSendMessage = async () => {
    if ((!inputMessage.trim() && !attachedFile) || isLoading) return;

    if (!hasAccess('assistant')) {
      toast({
        title: "Subscription Required",
        description: "Please upgrade your plan to use AI assistants.",
        variant: "destructive"
      });
      return;
    }

    let messageContent = inputMessage.trim();
    
    if (attachedFile) {
      messageContent += `\n\n[Attached file: ${attachedFile.name}]`;
    }

    const userMessage = {
      id: Date.now(),
      type: 'user' as const,
      content: messageContent,
      timestamp: new Date()
    };

    addMessage(userMessage);
    setInputMessage('');
    setAttachedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      setInputHeight(56);
    }
    setIsLoading(true);
    setShowWelcome(false);

    try {
      const modelIsImage = /image|dall.?e/i.test(selectedModel || "");
      
      if (modelIsImage || isImageIntent(messageContent)) {
        const requestId = crypto.randomUUID();
        const { url } = await sendImageGenerationRequest({
          prompt: messageContent,
          size: "1024x1024",
          requestId,
        });

        const md = `![Generated Image](${url})`;

        const assistantMessage = {
          id: Date.now() + 1,
          type: 'assistant' as const,
          content: md,
          timestamp: new Date()
        };

        addMessage(assistantMessage);
        
        toast({
          title: "Image ready",
          description: "Your image has been generated successfully.",
        });
      } else {
        const { data, error } = await supabase.functions.invoke('ai-chat', {
          body: {
            model: selectedModel,
            message: messageContent,
            conversationHistory: messages.slice(-10).map(msg => ({
              role: msg.type === 'user' ? 'user' : 'assistant',
              content: msg.content
            })),
            persona,
            assistant,
            context: `You are ${workspaceTitle}, a specialized AI assistant. ${workspaceDescription}. You are currently in ${mode}.`,
            userId: user?.id
          }
        });

        if (error) {
          throw new Error(`Failed to get AI response: ${error.message}`);
        }

        if (!data || !data.response) {
          throw new Error('Invalid response from AI service');
        }

        const assistantMessage = {
          id: Date.now() + 1,
          type: 'assistant' as const,
          content: data.response,
          timestamp: new Date()
        };

        addMessage(assistantMessage);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      const errorMessage = {
        id: Date.now() + 1,
        type: 'assistant' as const,
        content: `I apologize, but I encountered an error while processing your message: ${error.message}. Please try again.`,
        timestamp: new Date()
      };
      
      addMessage(errorMessage);
      
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Use desktop layout if not mobile
  if (!isMobile) {
    return null; // Let desktop component handle this
  }

  return (
    <div className="flex flex-col min-h-[100dvh] h-[100dvh] bg-background overflow-hidden">
      {/* Mobile Header */}
      <div className="bg-card border-b border-border px-4 py-3 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(workspaceRoute)}
            className="h-9 w-9"
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className={`w-8 h-8 ${workspaceColor} rounded-lg flex items-center justify-center`}>
            <span className="text-white font-semibold text-sm">{workspaceIcon}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="font-semibold text-foreground truncate">{workspaceTitle}</h1>
            <p className="text-xs text-muted-foreground truncate">{workspaceDescription}</p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowMenu(!showMenu)}
          className="h-9 w-9"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </div>

      {/* Mobile Menu Overlay */}
      {showMenu && (
        <div className="bg-card border-b border-border p-4 space-y-2">
          <ModelSelector 
            selectedModel={selectedModel} 
            onModelChange={setSelectedModel}
          />
          <Button
            variant="outline"
            onClick={createNewSession}
            className="w-full justify-start"
            size="sm"
          >
            New Chat
          </Button>
        </div>
      )}

      {/* Messages Area */}
      <div className="flex-1 overflow-hidden">
        {showWelcome && messages.filter(msg => msg.type === 'user').length === 0 ? (
          /* Welcome Screen */
          <div className="flex flex-col h-full items-center justify-center px-6 py-8 space-y-6">
            <div className={`w-16 h-16 ${workspaceColor} rounded-2xl flex items-center justify-center`}>
              <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center">
                <div className={`w-3 h-3 ${workspaceColor} rounded-sm`}></div>
              </div>
            </div>

            <div className="text-center space-y-2">
              <h2 className="text-xl font-semibold text-foreground">
                Ready to assist
              </h2>
              <p className="text-muted-foreground text-sm max-w-sm">
                {workspaceDescription}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 w-full max-w-sm">
              {features.slice(0, 3).map((feature, index) => (
                <div key={index} className="bg-card border border-border rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-sm">{feature.icon}</span>
                    <h3 className="font-medium text-sm text-foreground">{feature.title}</h3>
                  </div>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        ) : (
          /* Chat Messages */
          <div 
            ref={chatContainerRef}
            className="h-full overflow-y-auto px-4 py-4 space-y-4 pb-28"
          >
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                workspaceColor={workspaceColor}
                avatarLetter={avatarLetter}
                avatarGradient={avatarGradient}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Mobile Input Area */}
      <div className="fixed bottom-0 inset-x-0 z-20 bg-card border-t border-border px-4 py-3 pb-[env(safe-area-inset-bottom)]">
        {attachedFile && (
          <div className="mb-3 p-2 bg-muted rounded-lg flex items-center justify-between">
            <span className="text-sm text-foreground truncate max-w-[70%]">{attachedFile.name}</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setAttachedFile(null)}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        )}

        <div className="flex items-end space-x-2">
          <Button
            variant="outline"
            size="icon"
            onClick={() => fileInputRef.current?.click()}
            disabled={isLoading}
            className="h-10 w-10 flex-shrink-0"
          >
            <Paperclip className="h-4 w-4" />
          </Button>

          <div className="flex-1 relative">
            <Textarea
              ref={textareaRef}
              value={inputMessage}
              onChange={handleInputChange}
              placeholder={placeholder || "Type your message..."}
              disabled={isLoading}
              className="min-h-[44px] max-h-[120px] resize-none pr-12 text-base"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <Button
              onClick={handleSendMessage}
              disabled={isLoading || (!inputMessage.trim() && !attachedFile)}
              size="icon"
              className="absolute bottom-1 right-1 h-10 w-10"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              setAttachedFile(file);
              toast({
                title: "File attached",
                description: `${file.name} is ready to send`,
              });
            }
          }}
        />
      </div>
    </div>
  );
};

export default MobileChatLayout;