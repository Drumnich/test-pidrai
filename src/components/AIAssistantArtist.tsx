import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, Palette, Lightbulb, Image, FileText, Wand2, Camera } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import ChatHistorySidebar from './ChatHistorySidebar';
import ConversationMessageRenderer from './ConversationMessageRenderer';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { sendImageGenerationRequest } from "@/services/aiMessageService";
import { buildDownloadName } from "@/utils/fileNames";
import { extractImageUrls } from "@/utils/contentImages";
import { isSupabaseStorageUrl } from "@/utils/storageUrl";
import { isImageIntent } from "@/utils/imageIntent";
import { useIsMobile } from '@/hooks/use-mobile';
import MobileChatLayout from './mobile/MobileChatLayout';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const AIAssistantArtist = () => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // Use mobile layout on mobile devices
  if (isMobile) {
    return (
      <MobileChatLayout
        workspaceTitle="Dra Artist"
        workspaceDescription="Your creative AI assistant for artistic projects. I help with concept generation, visual prompts, creative writing, and overcoming artistic challenges."
        workspaceIcon="Palette"
        workspaceColor="purple"
        workspaceRoute="/artist"
        avatarLetter="A"
        avatarGradient="from-purple-500 to-pink-600"
        features={[
          { icon: "Lightbulb", title: "Creative Concept Generation", description: "Generate fresh creative ideas" },
          { icon: "Palette", title: "Visual Prompts & Mood Boards", description: "Create detailed visual descriptions" },
          { icon: "Image", title: "AI Image Generation", description: "Create stunning AI-generated images" },
          { icon: "FileText", title: "Creative Copy Writing", description: "Write compelling bios and captions" },
          { icon: "Wand2", title: "Beat Creative Block", description: "Overcome artistic challenges" }
        ]}
        placeholder="Ask me to create images, generate creative concepts, visual prompts..."
        mode="artist"
      />
    );
  }
  
  const {
    currentSessionId,
    messages,
    setMessages,
    createNewSession,
    loadSession,
    addMessage
  } = useConversationManager('artist');

  const quickActions = [
    {
      icon: Lightbulb,
      title: "Creative Concepts",
      description: "Generate fresh creative ideas and concepts",
      prompt: "I need help generating creative concepts for my project. Can you help me brainstorm some original and innovative ideas?"
    },
    {
      icon: Palette,
      title: "Visual Prompts",
      description: "Create detailed prompts for visual content",
      prompt: "Help me create detailed visual prompts and mood board descriptions for my creative project."
    },
    {
      icon: FileText,
      title: "Creative Copy",
      description: "Write compelling bios, captions, and descriptions",
      prompt: "I need help writing engaging and creative copy for my artistic work. Can you help me craft compelling descriptions?"
    },
    {
      icon: Camera,
      title: "Storyboard Ideas",
      description: "Develop scripts and storyboard concepts",
      prompt: "Help me develop a creative storyboard and script concepts for my visual project."
    },
    {
      icon: Wand2,
      title: "Beat Creative Block",
      description: "Overcome creative challenges and find inspiration",
      prompt: "I'm experiencing creative block. Can you help me find new perspectives and overcome this creative challenge?"
    },
    {
      icon: Image,
      title: "Generate Image",
      description: "Create stunning AI-generated images",
      prompt: "Create an image of a beautiful sunset over a calm ocean with vibrant colors"
    }
  ];

  const handleQuickAction = (prompt: string) => {
    setMessage(prompt);
  };

  const handleSendMessage = async () => {
    if (!message.trim() || isLoading) return;

    let sessionId = currentSessionId;
    if (!sessionId) {
      sessionId = await createNewSession();
      if (!sessionId) return;
    }

    const userMessageContent = message.trim();
    const newUserMessage: Message = {
      id: Date.now(),
      type: 'user',
      content: userMessageContent,
      timestamp: new Date()
    };

    console.log('Adding user message:', newUserMessage);
    
    // Add the user message immediately to the UI
    addMessage(newUserMessage);
    
    // Clear the input
    setMessage('');
    setIsLoading(true);

    try {
      console.log('Sending message to AI service with artist persona...');
      
      // Include the new user message in the conversation history
      // conversation history not required by stream endpoint

      // Use the centralized image intent detector
      if (isImageIntent(userMessageContent)) {
        // Generate image using sendImage function
        const requestId = crypto.randomUUID();
        const { url, path, filename, contentType } = await sendImageGenerationRequest({
          prompt: userMessageContent,
          size: "1024x1024",
          requestId,
        });

        // Build good filename (sanitized + right extension)
        const niceName = buildDownloadName(filename, contentType, url);

        // Compose assistant message content with the Supabase Storage URL only
        const md = `![Generated Image](${url})`;

        const assistantMsg: Message = {
          id: Date.now() + 1,
          type: 'assistant',
          content: md,
          timestamp: new Date()
        };

        // Sanity check: ensure our extractor sees it
        const urls = extractImageUrls(md).filter(isSupabaseStorageUrl);
        console.log("[ai-chat-stream] embedded URLs:", urls);

        addMessage(assistantMsg);
        
        // Optional UX toast
        toast({
          title: "Image ready",
          description: "Click the download icon to save the image.",
        });
      } else {
        // Regular text chat (stream endpoint; conversation history handled server-side)

        const { data: { session } } = await supabase.auth.getSession();
        const accessToken = session?.access_token;
        if (!accessToken) throw new Error('Not authenticated');

        const response = await fetch(`https://cvxmrgfimsollzuakrfi.supabase.co/functions/v1/ai-chat-stream`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${accessToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            message: userMessageContent,
            modelId: 'gpt-5-mini',
            persona: 'artist',
            enableWebSearch: true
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
              if (parsed.type === 'error') throw new Error(parsed.error?.message || 'Stream error');
              const piece = parsed?.output?.content ?? parsed?.content ?? parsed?.delta ?? parsed?.text ?? '';
              if (typeof piece === 'string' && piece) fullResponse += piece;
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }

        console.log('Received AI response:', fullResponse);

        const aiResponse: Message = {
          id: Date.now() + 1,
          type: 'assistant',
          content: fullResponse,
          timestamp: new Date()
        };

        console.log('Adding AI response:', aiResponse);
        addMessage(aiResponse);
      }

    } catch (error) {
      console.error('Error getting AI response:', error);
      toast({
        title: "Error",
        description: "Failed to get AI response. Please try again.",
        variant: "destructive"
      });

      const errorMessage: Message = {
        id: Date.now() + 1,
        type: 'assistant',
        content: "I apologize, but I'm having trouble connecting to my AI service right now. Please try again in a moment.",
        timestamp: new Date()
      };
      addMessage(errorMessage);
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

  return (
    <div className="space-y-6">
      {/* Quick Actions for Artists */}
      {false && messages.length === 1 && (
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-black mb-4 flex items-center">
            <Palette className="h-5 w-5 mr-2 text-purple-600" />
            Creative Assistant for Artists
          </h3>
          <p className="text-gray-600 mb-6">
            I'm Dra Artist, specialized in helping creative professionals with concept generation, visual prompts, 
            creative writing, and overcoming artistic challenges. Choose a quick action below or ask me anything!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleQuickAction(action.prompt)}
                className="p-4 text-left border border-gray-200 rounded-lg hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 group"
              >
                <div className="flex items-center space-x-3 mb-2">
                  <action.icon className="h-5 w-5 text-purple-600 group-hover:text-purple-700" />
                  <h4 className="font-medium text-black group-hover:text-purple-800">{action.title}</h4>
                </div>
                <p className="text-sm text-gray-600 group-hover:text-purple-700">{action.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat Interface */}
      <div className="h-[600px] flex bg-white border border-gray-300 rounded-lg overflow-hidden">
        <ChatHistorySidebar
          currentSessionId={currentSessionId}
          onSessionSelect={handleSessionSelect}
          onNewChat={handleNewChat}
          currentPersona="artist"
        />

        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-300 bg-gradient-to-r from-purple-50 to-pink-50">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-purple-200">
                <Palette className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <h3 className="font-semibold text-black">Dra Artist</h3>
                <p className="text-sm text-gray-700">
                  {isLoading ? 'Creating...' : 'Ready to spark your creativity!'}
                </p>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg) => (
              <div
                key={`${msg.id}-${msg.timestamp.getTime()}`}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] ${
                  msg.type === 'user'
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg rounded-br-sm'
                    : 'bg-white text-black border border-gray-300 rounded-lg rounded-bl-sm'
                } p-4`}>
                  {msg.type === 'assistant' && (
                    <div className="flex items-center space-x-2 mb-3">
                      <Palette className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-semibold text-black">Dra Artist</span>
                    </div>
                  )}
                  {msg.type === 'assistant' ? (
                    <ConversationMessageRenderer content={msg.content} />
                  ) : (
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                  )}
                  <p className={`text-xs mt-3 pt-2 border-t ${
                    msg.type === 'user' 
                      ? 'text-purple-100 border-purple-400' 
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
                    <Palette className="h-4 w-4 text-purple-600" />
                    <span className="text-sm font-semibold text-black">Dra Artist</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin text-purple-600" />
                    <span className="text-sm">Creating something amazing...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gray-300 bg-white">
            <div className="flex space-x-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask me to create images, generate creative concepts, visual prompts, artistic inspiration..."
                className="flex-1 border-gray-300 focus:border-purple-500 focus:ring-purple-500"
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!message.trim() || isLoading}
                size="icon"
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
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
    </div>
  );
};

export default AIAssistantArtist;
