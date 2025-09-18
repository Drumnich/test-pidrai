// WorkspaceChatLayout component - Updated to fix template literal syntax
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { MessageCircle, Users, Send, ArrowLeft, Paperclip, X } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import MobileChatLayout from './mobile/MobileChatLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { useToast } from '@/hooks/use-toast';
import ConversationMessageRenderer from '@/components/ConversationMessageRenderer';
import ChatHistorySidebar from '@/components/ChatHistorySidebar';
import ChatMessage from './ChatMessage';
import ChatDownloadButton from './ChatDownloadButton';
import ModelSelector from './ModelSelector';
import { MODEL_CONFIGS } from '@/config/models';
import { supabase } from '@/integrations/supabase/client';
import { sendImageGenerationRequest } from "@/services/aiMessageService";
import { buildDownloadName } from "@/utils/fileNames";
import { extractImageUrls } from "@/utils/contentImages";
import { isSupabaseStorageUrl } from "@/utils/storageUrl";
import { isImageIntent } from "@/utils/imageIntent";

interface WorkspaceChatLayoutProps {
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

const WorkspaceChatLayout: React.FC<WorkspaceChatLayoutProps> = ({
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
  const isMobile = useIsMobile();
  const { hasAccess } = useSubscriptionContext();
  const { toast } = useToast();
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [selectedModel, setSelectedModel] = useState('gpt-5-mini');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Determine persona based on workspace route
  const getPersonaFromRoute = (route: string) => {
    if (route.includes('business')) return 'business';
    if (route.includes('artist')) return 'artist';
    if (route.includes('student')) return 'student';
    if (route.includes('developer')) return 'developer';
    if (route.includes('executive')) return 'executive';
    if (route.includes('analyst')) return 'analyst';
    return 'business'; // default fallback
  };

  const persona = getPersonaFromRoute(workspaceRoute);
  const { messages, addMessage, createNewSession, currentSessionId, loadSession } = useConversationManager(persona);

  // Hydrate selected model from current session (if any)
  useEffect(() => {
    const loadModel = async () => {
      if (!currentSessionId || currentSessionId.startsWith('local-')) return;
      const { data, error } = await supabase
        .from('chat_sessions')
        .select('model')
        .eq('id', currentSessionId)
        .single();
      if (!error && data?.model) setSelectedModel(data.model);
    };
    loadModel();
  }, [currentSessionId]);

  // Persist selected model to session for auditability
  useEffect(() => {
    const saveModel = async () => {
      if (!currentSessionId || currentSessionId.startsWith('local-')) return;
      try {
        await supabase
          .from('chat_sessions')
          .update({ model: selectedModel, updated_at: new Date().toISOString() })
          .eq('id', currentSessionId);
      } catch (e) {
        console.warn('Failed to persist model selection', e);
      }
    };
    saveModel();
  }, [selectedModel, currentSessionId]);

  // Get current model display name
  const getModelDisplayName = () => {
    const model = Object.values(MODEL_CONFIGS).find(m => m.id === selectedModel);
    return model ? model.name : 'ChatGPT (Text)';
  };

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    // Always scroll to bottom when new messages are added
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    // Hide welcome screen when there are user messages
    const userMessages = messages.filter(msg => msg.type === 'user');
    if (userMessages.length > 0) {
      setShowWelcome(false);
    }
  }, [messages]);

  const handleChatClick = () => {
    navigate('/');
  };

  const handleWorkspacesClick = () => {
    navigate('/agents');
  };

  const handleBackClick = () => {
    navigate(workspaceRoute);
  };

  // Fixed session selection to stay in current workspace
  const handleSessionSelect = async (sessionId: string) => {
    await loadSession(sessionId);
    setShowWelcome(false);
  };

  const handleNewChat = async () => {
    await createNewSession();
    setShowWelcome(true);
  };

  const handleFileAttach = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setAttachedFile(file);
      toast({
        title: "File attached",
        description: `${file.name} is ready to send`,
      });
    }
  };

  const removeAttachedFile = () => {
    setAttachedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSendMessage = async () => {
    if ((!inputMessage.trim() && !attachedFile) || isLoading) return;

    // Check subscription access
    if (!hasAccess('assistant')) {
      toast({
        title: "Subscription Required",
        description: "Please upgrade your plan to use AI assistants.",
        variant: "destructive"
      });
      return;
    }

    let messageContent = inputMessage.trim();
    
    // If there's an attached file, add it to the message
    if (attachedFile) {
      messageContent += `\n\n[Attached file: ${attachedFile.name}]`;
    }

    const userMessage = {
      id: Date.now(),
      type: 'user' as const,
      content: messageContent,
      timestamp: new Date()
    };

    console.log('Sending message:', userMessage);
    addMessage(userMessage);
    setInputMessage('');
    setAttachedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsLoading(true);
    setShowWelcome(false);

    try {
      // Don't create a new session here - let addMessage handle session creation
      // This was potentially causing the messages to be cleared

      console.log('Making API call with:', {
        message: messageContent,
        persona,
        assistant,
        workspaceTitle,
        mode
      });

      // Determine if the picker is an image model OR user typed an image intent
      const modelIsImage = /image|dall.?e/i.test(selectedModel || "");
      
      if (modelIsImage || isImageIntent(messageContent)) {
        // Generate image using sendImage function
        const requestId = crypto.randomUUID();
        const { url, path, filename, contentType } = await sendImageGenerationRequest({
          prompt: messageContent,
          size: "1024x1024",
          requestId,
        });

        // Build good filename (sanitized + right extension)
        const niceName = buildDownloadName(filename, contentType, url);

        // Compose assistant message content with the Supabase Storage URL only
        const md = `![Generated Image](${url})`;

        const assistantMessage = {
          id: Date.now() + 1,
          type: 'assistant' as const,
          content: md,
          timestamp: new Date()
        };

        // Sanity check: ensure our extractor sees it
        const urls = extractImageUrls(md).filter(isSupabaseStorageUrl);
        console.log("[ai-chat-stream] embedded URLs:", urls);

        console.log('Adding assistant message:', assistantMessage);
        addMessage(assistantMessage);
        
        // Optional UX toast
        toast({
          title: "Image ready",
          description: "Click the download icon to save the image.",
        });
      } else {
        // Regular text chat
        const { data, error } = await supabase.functions.invoke('ai-chat', {
          body: {
            model: selectedModel,
            message: messageContent,
            conversationHistory: messages.slice(-10).map(msg => ({
              role: msg.type === 'user' ? 'user' : 'assistant',
              content: msg.content
            })),
            persona,
            assistant, // Pass the specific assistant type
            context: `You are ${workspaceTitle}, a specialized AI assistant. ${workspaceDescription}. You are currently in ${mode}.`,
            userId: user?.id // Pass user ID for file generation
          }
        });

        console.log('Edge function response:', { data, error });

        if (error) {
          console.error('Edge function error:', error);
          throw new Error(`Failed to get AI response: ${error.message}`);
        }

        if (!data || !data.response) {
          console.error('Invalid response from edge function:', data);
          throw new Error('Invalid response from AI service');
        }

        const assistantMessage = {
          id: Date.now() + 1,
          type: 'assistant' as const,
          content: data.response,
          timestamp: new Date()
        };

        console.log('Adding assistant message:', assistantMessage);
        addMessage(assistantMessage);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      
      // Add an error message to the chat so the user knows what happened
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

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Use mobile layout if on mobile
  if (isMobile) {
    return (
      <MobileChatLayout
        workspaceTitle={workspaceTitle}
        workspaceDescription={workspaceDescription}
        workspaceIcon={workspaceIcon}
        workspaceColor={workspaceColor}
        workspaceRoute={workspaceRoute}
        avatarLetter={avatarLetter}
        avatarGradient={avatarGradient}
        features={features}
        placeholder={placeholder}
        mode={mode}
      />
    );
  }

  return (
    <div className="h-screen flex bg-gray-900 overflow-hidden">
      {/* Left Icon Sidebar */}
      <div className="w-16 bg-gray-800 flex flex-col items-center py-4 space-y-3 flex-shrink-0">
        {/* Chat Icon - First */}
        <Button variant="ghost" size="icon" onClick={handleChatClick} className="w-10 h-10 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-400 hover:text-gray-300 transition-all duration-200">
          <MessageCircle className="h-5 w-5" />
        </Button>

        {/* Workspaces Icon - Second */}
        <Button variant="ghost" size="icon" onClick={handleWorkspacesClick} className="w-10 h-10 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-400 hover:text-gray-300 transition-all duration-200">
          <Users className="h-5 w-5" />
        </Button>

        <div className="flex-1"></div>
      </div>

      {/* Chat History Sidebar */}
      <div className="flex-shrink-0">
        <ChatHistorySidebar
          currentSessionId={currentSessionId}
          onSessionSelect={handleSessionSelect}
          onNewChat={handleNewChat}
          currentPersona={persona}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="icon"
                onClick={handleBackClick}
                className="w-10 h-10 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-400 hover:text-gray-300 transition-all duration-200"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className={`w-10 h-10 ${workspaceColor} rounded-xl flex items-center justify-center`}>
                <span className="text-white font-semibold">{workspaceIcon}</span>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-white">{workspaceTitle}</h1>
                <p className="text-gray-400 text-sm">{workspaceDescription}</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <ChatDownloadButton messages={messages} workspaceTitle={workspaceTitle} />
              <ModelSelector 
                selectedModel={selectedModel} 
                onModelChange={setSelectedModel}
              />
            </div>
          </div>
        </div>

        {/* Chat Messages or Welcome Screen */}
        <div className="flex-1 flex flex-col min-h-0">
          {showWelcome && messages.filter(msg => msg.type === 'user').length === 0 ? (
            /* Welcome Screen */
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
              {/* Center Icon */}
              <div className={`w-16 h-16 ${workspaceColor} rounded-2xl flex items-center justify-center mb-6`}>
                <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center">
                  <div className={`w-3 h-3 ${workspaceColor} rounded-sm`}></div>
                </div>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-semibold text-white mb-3 text-center">
                Ready to assist with your work
              </h2>

              {/* Subtitle */}
              <p className="text-gray-400 text-base text-center mb-8 max-w-xl">
                {workspaceDescription}
              </p>

              {/* Feature Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 max-w-3xl w-full">
                {features.map((feature, index) => (
                  <div key={index} className="bg-gray-800 border border-gray-700 rounded-xl p-4 hover:bg-gray-750 transition-all duration-200">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className={`h-5 w-5 ${workspaceColor.replace('bg-', 'text-').replace('-600', '-400')} flex items-center justify-center`}>
                        <span className="text-sm">{feature.icon}</span>
                      </div>
                      <h3 className="text-white font-medium">{feature.title}</h3>
                    </div>
                    <p className="text-gray-400 text-sm">{feature.description}</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* Chat Messages */
            <div 
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto px-6 py-6 bg-gradient-to-b from-gray-900 to-gray-800"
            >
              {messages.map((message) => (
              <ChatMessage
                key={message.id}
                message={message}
                workspaceColor={workspaceColor}
                avatarLetter={avatarLetter}
                avatarGradient={avatarGradient}
                onOptionSelect={(option) => {
                    setInputMessage(option);
                    // Use setTimeout to ensure state update completes before sending
                    setTimeout(() => {
                      const messageContent = option;
                      const userMessage = {
                        id: Date.now(),
                        type: 'user' as const,
                        content: messageContent,
                        timestamp: new Date()
                      };
                      addMessage(userMessage);
                      setInputMessage('');
                      setIsLoading(true);
                      setShowWelcome(false);

        // Call AI with the selected option
                       supabase.functions.invoke('ai-chat', {
                         body: {
                           model: selectedModel,
                           message: messageContent,
                          conversationHistory: messages.slice(-10).map(msg => ({
                            role: msg.type === 'user' ? 'user' : 'assistant',
                            content: msg.content
                          })),
                          persona,
                          assistant,
                           context: selectedModel === 'dall-e-3' ? 
                             `You are an AI image generator. When users request images, create them directly using DALL-E 3.` :
                             `You are ${workspaceTitle}, a specialized AI assistant. ${workspaceDescription}. You are currently in ${mode}.`,
                          userId: user?.id
                        }
                      }).then(({ data, error }) => {
                        if (error) {
                          console.error('Edge function error:', error);
                          const errorMessage = {
                            id: Date.now() + 1,
                            type: 'assistant' as const,
                            content: `I apologize, but I encountered an error: ${error.message}`,
                            timestamp: new Date()
                          };
                          addMessage(errorMessage);
                        } else if (data?.response) {
                          const assistantMessage = {
                            id: Date.now() + 1,
                            type: 'assistant' as const,
                            content: data.response,
                            timestamp: new Date()
                          };
                          addMessage(assistantMessage);
                        }
                        setIsLoading(false);
                      });
                    }, 100);
                  }}
                />
              ))}
              {isLoading && (
                <div className="flex justify-start mb-6">
                  <div className="flex items-start space-x-3 max-w-4xl">
                    <div className={`w-10 h-10 ${workspaceColor} rounded-full flex items-center justify-center shadow-lg flex-shrink-0`}>
                      <span className="text-white font-semibold text-sm">D</span>
                    </div>
                    <div className="bg-white border border-gray-200 text-gray-900 rounded-2xl rounded-tl-md shadow-lg px-4 py-3 relative">
                      <div className="absolute left-0 top-0 w-0 h-0 border-r-8 border-r-transparent border-b-8 border-b-white" style={{ transform: 'translateX(-8px)' }} />
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Fixed Input Area at Bottom */}
          <div className="px-6 py-4 border-t border-gray-700 bg-gray-900 flex-shrink-0">
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-4">
              {attachedFile && (
                <div className="flex items-center justify-between p-3 mb-3 bg-gray-700 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Paperclip className="h-4 w-4 text-gray-400" />
                    <span className="text-sm text-gray-300">{attachedFile.name}</span>
                    <span className="text-xs text-gray-500">
                      ({(attachedFile.size / 1024).toFixed(1)} KB)
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={removeAttachedFile}
                    className="text-gray-400 hover:text-gray-300 p-1 h-auto"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              )}
              <div className="flex items-center space-x-3">
                <Input
                  type="text"
                  placeholder={placeholder}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  disabled={isLoading}
                  className="flex-1 bg-transparent border-0 text-white placeholder-gray-400 focus:ring-0 focus:outline-none"
                />
                <Button
                  size="icon"
                  onClick={handleSendMessage}
                  disabled={isLoading || (!inputMessage.trim() && !attachedFile)}
                  className={`${workspaceColor} hover:${workspaceColor.replace('-600', '-700')} text-white rounded-lg w-8 h-8`}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-700">
                <div className="flex items-center space-x-4 text-gray-400 text-sm">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleFileAttach}
                    className="flex items-center space-x-1 text-gray-400 hover:text-gray-300 p-0 h-auto"
                  >
                    <Paperclip className="h-4 w-4" />
                    <span>Attach file</span>
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    onChange={handleFileSelect}
                    accept="image/*,text/*,.pdf,.doc,.docx"
                    className="hidden"
                  />
                </div>
                <span className="text-gray-400 text-sm">{getModelDisplayName()} • {mode}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkspaceChatLayout;
