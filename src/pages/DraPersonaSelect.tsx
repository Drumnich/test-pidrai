import React, { useState, useEffect, useRef } from 'react';
import { flushSync } from 'react-dom';
import { useNavigate, useParams } from 'react-router-dom';
import { Send, Paperclip, Download, X, Copy, Check, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import NavigationSidebar from '@/components/NavigationSidebar';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import ModelSelector from '@/components/ModelSelector';
import ConversationMessageRenderer from '@/components/ConversationMessageRenderer';
import ChatHistorySidebar from '@/components/ChatHistorySidebar';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import SubscriptionGate from '@/components/SubscriptionGate';
import LoadingScreen from '@/components/ui/LoadingScreen';
import ConfirmDownloadDialog from '@/components/ConfirmDownloadDialog';
import { downloadImage } from '@/utils/downloadImage';
import { extractImageUrls } from '@/utils/contentImages';
import { isSupabaseStorageUrl } from '@/utils/storageUrl';
import { buildDownloadName } from '@/utils/fileNames';
import { isImageIntent } from '@/utils/imageIntent';
import { sendImageGenerationRequest } from '@/services/aiMessageService';
import PageMeta from '@/ui/PageMeta';
import AIThinkingLoader from '@/components/ui/ai-thinking-loader';

// Using the direct path to the uploaded logo
const logo = '/lovable-uploads/d84c517e-7623-439d-ae42-ffc741e015da.png';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  model?: string;
  url?: string;
  filename?: string;
  contentType?: string;
  // NEW
  streaming?: boolean;           // render as "typing…"
  responseId?: string | null;    // Responses API id for continuity
}

const DraPersonaSelect = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { sessionId } = useParams();
  const { user } = useAuth();
  const { loading: subscriptionLoading, hasAccess, subscription_tier, checkSubscription } = useSubscriptionContext();
  const [selectedModel, setSelectedModel] = useState('gpt-4o-mini');
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [copiedMessageId, setCopiedMessageId] = useState<number | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDownloadUrl, setPendingDownloadUrl] = useState<string | null>(null);
  const [streamingMsg, setStreamingMsg] = useState<Message | null>(null);
  const [showThinkingLoader, setShowThinkingLoader] = useState(false);
  const [errorBanner, setErrorBanner] = useState<{ message: string; correlationId?: string } | null>(null);
  const streamingRef = useRef<Message | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { 
    messages, 
    addMessage, 
    createNewSession, 
    currentSessionId, 
    loadSession 
  } = useConversationManager('dra', () => {
    // Handle session not found - redirect to new chat
    navigate('/');
  });

  // Helper function to update session data
  const updateSession = async (sessionId: string, updateData: { previousResponseId: string }) => {
    try {
      const { error } = await supabase
        .from('chat_sessions')
        .update({ 
          project: { previousResponseId: updateData.previousResponseId },
          updated_at: new Date().toISOString()
        })
        .eq('id', sessionId);

      if (error) {
        console.error('Error updating session:', error);
      }
    } catch (err) {
      console.error('Failed to update session:', err);
    }
  };

  // Load specific session if sessionId is provided in URL
  useEffect(() => {
    if (sessionId && sessionId !== currentSessionId) {
      loadSession(sessionId);
    }
  }, [sessionId, currentSessionId, loadSession]);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);


  const handleSessionSelect = async (sessionId: string) => {
    await loadSession(sessionId);
  };

  const handleNewChat = async () => {
    const newSessionId = await createNewSession();
    // Stay on the same page, don't navigate
  };

  const handleCopy = async (messageContent: string, messageId: number) => {
    // Check for image URLs in the message
    const imageUrls = extractImageUrls(messageContent);
    
    if (imageUrls.length > 0) {
      // Show confirmation dialog for image download
      const url = imageUrls[0];
      if (isSupabaseStorageUrl(url)) {
        setPendingDownloadUrl(url);
        setConfirmOpen(true);
        return;
      }
    }

    // Fallback: copy text to clipboard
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

  const getFilteredMessages = () => {
    const filteredMessages = messages.filter(msg => 
      !(msg.type === 'assistant' && (
        msg.content.includes("Hello! I'm Pidra AI") || 
        msg.content.includes("Hi! I'm Pidrai") ||
        msg.content.toLowerCase().includes("how can i help you today")
      ))
    );
    return streamingMsg ? [...filteredMessages, streamingMsg] : filteredMessages;
  };

  const downloadChatAsMarkdown = () => {
    const chatMessages = getFilteredMessages();

    if (chatMessages.length === 0) {
      toast({
        title: "No content to download",
        description: "Start a conversation with Dra to generate downloadable content.",
        variant: "destructive"
      });
      return;
    }

    const messagesMarkdown = chatMessages
      .map((msg) => `## ${msg.type === 'user' ? 'You' : 'Dra'} - ${msg.timestamp.toLocaleTimeString()}

${msg.content}

---`)
      .join('\n');

    const content = `# Dra Assistant - Chat Session
Generated on: ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}

---
${messagesMarkdown}

*This document was generated from your chat session with Dra AI Assistant.*`;

    const blob = new Blob([content], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Dra-chat-${new Date().toISOString().split('T')[0]}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "Markdown Downloaded",
      description: "Your chat session has been downloaded as a Markdown file.",
    });
  };

  const downloadChatAsPDF = async (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault(); // guard against parent forms
    }

    const chatMessages = getFilteredMessages();

    if (chatMessages.length === 0) {
      toast({
        title: "No content to download",
        description: "Start a conversation with Dra to generate downloadable content.",
        variant: "destructive"
      });
      return;
    }

    try {
      const formattedMessages = chatMessages.map(msg => ({
        id: `msg-${Date.now()}-${Math.random()}`,
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content,
        createdAt: msg.timestamp.toISOString(),
        attachments: msg.url ? [{ url: msg.url, alt: msg.filename || 'attachment' }] : []
      }));

      const response = await fetch("/api/export/chat-pdf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: formattedMessages,
          meta: {
            brand: { name: "Pidra AI", primary: "#9333EA", secondary: "#1E1E3C" },
            logoUrl: "/pidra-logo.png",
            title: "Pidra AI – Chat Session",
            conversationId: currentSessionId || 'default',
            timezone: "Asia/Beirut",
            siteUrl: "pidra.ai",
            model: selectedModel,
            systemPrompt: "You are Dra, Pidra AI's advanced personal assistant..."
          },
          options: { pageFormat: "A4", embedImages: true }
        })
      });

      if (!response.ok) throw new Error(`PDF export failed: ${response.status}`);
      
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `pidra-chat_${new Date().toISOString().replace(/[:]/g, "-")}_${currentSessionId || "chat"}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "PDF exported successfully",
        description: "Your chat session has been downloaded as a PDF file.",
      });
    } catch (error) {
      console.error(error);
      toast({
        title: "Export failed",
        description: "Failed to generate PDF export. Please try again.",
        variant: "destructive"
      });
    }
  };

  const downloadChatAsJSON = () => {
    const chatMessages = getFilteredMessages();

    if (chatMessages.length === 0) {
      toast({
        title: "No content to download",
        description: "Start a conversation with Dra to generate downloadable content.",
        variant: "destructive"
      });
      return;
    }

    const exportData = {
      title: "Pidra AI Chat Session",
      exported: new Date().toISOString(),
      conversationId: currentSessionId || 'default',
      model: selectedModel,
      messages: chatMessages.map(msg => ({
        type: msg.type,
        content: msg.content,
        timestamp: msg.timestamp.toISOString(),
        url: msg.url,
        filename: msg.filename
      }))
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pidra-chat_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "JSON Downloaded",
      description: "Your chat session has been downloaded as JSON.",
    });
  };

  const generateAndDownloadFile = (content: string, format: 'pdf' | 'csv' | 'txt') => {
    let fileContent = '';
    let mimeType = '';
    let fileExtension = '';

    switch (format) {
      case 'pdf':
        // For PDF, we'll create a markdown file that can be converted to PDF
        fileContent = `# Document Generated by Dra AI\n\n${content}\n\n---\n*Generated on ${new Date().toLocaleString()}*`;
        mimeType = 'text/markdown';
        fileExtension = 'md';
        break;
      case 'csv':
        // Convert content to CSV format
        const lines = content.split('\n').filter(line => line.trim());
        fileContent = 'Content\n' + lines.map(line => `"${line.replace(/"/g, '""')}"`).join('\n');
        mimeType = 'text/csv';
        fileExtension = 'csv';
        break;
      case 'txt':
        fileContent = content;
        mimeType = 'text/plain';
        fileExtension = 'txt';
        break;
    }

    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dra-generated-${Date.now()}.${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: "File generated",
      description: `Your ${format.toUpperCase()} file has been downloaded successfully.`,
    });
  };

  const handleSendMessage = async () => {
    console.log('handleSendMessage called');
    console.log('inputMessage:', inputMessage);
    console.log('attachedFile:', attachedFile);
    console.log('isLoading:', isLoading);
    
    if ((!inputMessage.trim() && !attachedFile) || isLoading) {
      console.log('Early return from handleSendMessage');
      return;
    }

    let messageContent = inputMessage.trim();
    
    // If there's an attached file, add it to the message
    if (attachedFile) {
      messageContent += `\n\n[Attached file: ${attachedFile.name}]`;
    }

    const userMessage: Message = {
      id: Date.now(),
      type: 'user',
      content: messageContent,
      timestamp: new Date(),
      model: selectedModel
    };

    addMessage(userMessage);
    setInputMessage('');
    setAttachedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setIsLoading(true);
    setShowThinkingLoader(true); // Show thinking animation
    setErrorBanner(null); // Clear any previous errors

    try {
      // Log for quick diagnosis
      console.log("[send] model=", selectedModel, "isImageIntent=", isImageIntent(messageContent));

      const modelIsImage = /image|dall.?e|gpt-image|ai-chat-stream/i.test(selectedModel || "");

      // ---- IMAGE BRANCH ----
      if (modelIsImage || isImageIntent(messageContent)) {
        try {
          const requestId = crypto.randomUUID();
          const { url, path, filename, contentType } = await sendImageGenerationRequest({
            prompt: messageContent,
            size: "1024x1024",
            requestId,
          });

          const niceName = buildDownloadName(filename, contentType, url);
          const md = `![Generated Image](${url})`;

          // IMPORTANT: do not pass md through any "cleaners" that strip images
          const assistantMessage: Message = {
            id: Date.now() + 1,
            type: 'assistant',
            content: md,          // raw markdown with Storage URL
            timestamp: new Date(),
            model: selectedModel,
            url,                  // keep raw URL too
            filename: niceName,
            contentType,
          };

          addMessage(assistantMessage);

          // sanity log: extractor should find the url we just embedded
          const urls = extractImageUrls(md).filter(isSupabaseStorageUrl);
          console.log("[image] embedded storage url(s):", urls);

          // Optional user toast
          toast({
            title: "Image ready",
            description: "Click the download icon to save the image.",
          });
        } catch (err) {
          console.error("[image] sendImage failed:", err);
          toast({
            title: "Image Generation Failed",
            description: "Failed to generate image. Please try again.",
            variant: "destructive"
          });
        }
        setIsLoading(false);
        return; // <- IMPORTANT: do not fall through to text path
      }
      // ---- /IMAGE BRANCH ----

      // Get the current session for previousResponseId
      let currentSession = null;
      if (currentSessionId) {
        try {
          const { data: sessionData } = await supabase
            .from('chat_sessions')
            .select('project')
            .eq('id', currentSessionId)
            .single();
          currentSession = sessionData;
        } catch (err) {
          console.log('Could not fetch session data:', err);
        }
      }

      // 🔁 START STREAMING WITH TIMEOUT AND RETRY LOGIC
      const fnUrl = `https://cvxmrgfimsollzuakrfi.supabase.co/functions/v1/ai-chat-stream`;
      const MAX_RETRIES = 2;
      const RETRY_DELAY = 1000;
      const STREAM_TIMEOUT = 45000; // 45 seconds timeout

      // Get auth session for headers
      const { data: { session } } = await supabase.auth.getSession();
      const authHeaders = session?.access_token 
        ? { Authorization: `Bearer ${session.access_token}` }
        : {};

      const requestBody = JSON.stringify({
        message: messageContent,
        previousResponseId: currentSession?.project?.previousResponseId ?? null,
        persona: "dra",
        enableWebSearch: true,
      });

      let r: Response | null = null;
      let lastError: string = "";

      // Retry logic for streaming request
      for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
        try {
          console.log(`🔄 Attempt ${attempt + 1}/${MAX_RETRIES + 1} - Making streaming request`);
          
          // Add timeout to fetch request
          const controller = new AbortController();
          const timeoutId = setTimeout(() => controller.abort(), STREAM_TIMEOUT);
          
          r = await fetch(fnUrl, {
            method: "POST",
            headers: { 
              "Content-Type": "application/json",
              ...authHeaders
            },
            body: requestBody,
            signal: controller.signal
          });

          clearTimeout(timeoutId);
          console.log('🌐 Fetch response status:', r.status);
          console.log('🌐 Fetch response ok:', r.ok);

          if (r.ok && r.body) {
            console.log('✅ Streaming request successful');
            break; // Success, exit retry loop
          }

          // Log error details
          const errorText = await r.text();
          lastError = `${r.status} ${r.statusText}: ${errorText}`;
          console.error(`❌ Attempt ${attempt + 1} failed:`, lastError);

          // Don't retry on certain status codes
          if (r.status === 401 || r.status === 403) {
            console.log('🚫 Not retrying due to auth error');
            break;
          }

          // Wait before retry (exponential backoff)
          if (attempt < MAX_RETRIES) {
            const delay = RETRY_DELAY * Math.pow(2, attempt);
            console.log(`⏳ Waiting ${delay}ms before retry...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          }

        } catch (fetchError: any) {
          lastError = fetchError.message || "Network error";
          console.error(`❌ Attempt ${attempt + 1} network error:`, fetchError);
          
          // Wait before retry on network errors
          if (attempt < MAX_RETRIES) {
            const delay = RETRY_DELAY * Math.pow(2, attempt);
            console.log(`⏳ Waiting ${delay}ms before retry...`);
            await new Promise(resolve => setTimeout(resolve, delay));
          }
        }
      }

      // Check if all retries failed
      if (!r || !r.ok || !r.body) {
        console.error('❌ All retry attempts failed:', lastError);
        setStreamingMsg(prev => prev ? { 
          ...prev, 
          streaming: false, 
          content: `Request failed after ${MAX_RETRIES + 1} attempts. ${lastError || 'Please try again.'}`
        } : prev);
        streamingRef.current = null;
        setIsLoading(false);
        return;
      }

      const reader = r.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let finalResponseId: string | null = null;

      // Performance: throttle updates to once per frame with better batching
      let raf = 0;
      let pending = "";
      let isFirstDelta = true;
      let lastUpdateTime = 0;
      const UPDATE_INTERVAL = 16; // ~60fps

      const push = (delta: string) => {
        if (isFirstDelta) {
          // Hide thinking loader and create streaming message when first content arrives
          setShowThinkingLoader(false);
          
          const tempId = Date.now() + 1;
          const initialAssistant: Message = {
            id: tempId,
            type: "assistant",
            content: delta,
            timestamp: new Date(),
            model: selectedModel,
          };
          
          flushSync(() => {
            setStreamingMsg(initialAssistant);
            streamingRef.current = initialAssistant;
          });
          isFirstDelta = false;
          return;
        }

        // Subsequent tokens: intelligent batching for performance
        pending += delta;
        const now = performance.now();
        
        if (!raf && (now - lastUpdateTime) >= UPDATE_INTERVAL) {
          // If enough time has passed, update immediately
          raf = requestAnimationFrame(() => {
            setStreamingMsg(prev => {
              if (!prev) return prev;
              const next = { ...prev, content: prev.content + pending };
              pending = "";
              streamingRef.current = next;
              return next;
            });
            lastUpdateTime = performance.now();
            raf = 0;
          });
        } else if (!raf) {
          // Otherwise, schedule for next frame
          raf = requestAnimationFrame(() => {
            setStreamingMsg(prev => {
              if (!prev) return prev;
              const next = { ...prev, content: prev.content + pending };
              pending = "";
              streamingRef.current = next;
              return next;
            });
            lastUpdateTime = performance.now();
            raf = 0;
          });
        }
      };

      // Read SSE frames with timeout handling
      const STREAM_READ_TIMEOUT = 30000; // 30 seconds per read
      let lastReadTime = Date.now();
      
      for (;;) {
        // Add timeout check for stuck streams
        const readPromise = reader.read();
        const timeoutPromise = new Promise<ReadableStreamReadResult<Uint8Array>>((_, reject) => 
          setTimeout(() => reject(new Error('Stream read timeout')), STREAM_READ_TIMEOUT)
        );
        
        const { value, done } = await Promise.race([readPromise, timeoutPromise]);
        if (done) break;
        lastReadTime = Date.now();

        buffer += decoder.decode(value, { stream: true });
        const frames = buffer.split("\n\n");
        buffer = frames.pop() || "";

        for (const frame of frames) {
          if (!frame.startsWith("data:")) continue;
          const json = frame.slice(5).trim();
          if (!json || json === "[DONE]") continue;

          let evt: any;
          try { evt = JSON.parse(json); } catch { continue; }

          console.log('📥 Received streaming event:', evt.type, evt);

          // Handle OpenAI Responses API streaming format
          if (evt.type === 'response.output.delta' && evt.output) {
            console.log('🔄 Processing response.output.delta:', evt.output);
            // Responses API format - handle different content structures
            let content = '';
            if (evt.output.content) {
              if (Array.isArray(evt.output.content)) {
                // Find text content in array
                const textContent = evt.output.content.find(c => c.type === 'text');
                content = textContent?.text || '';
                console.log('📝 Array content found:', content);
              } else if (typeof evt.output.content === 'string') {
                content = evt.output.content;
                console.log('📝 String content found:', content);
              } else if (evt.output.content.text) {
                content = evt.output.content.text;
                console.log('📝 Object.text content found:', content);
              }
            }
            if (content) {
              console.log('✅ Pushing content to UI:', content);
              push(content);
            } else {
              console.log('⚠️ No content found in delta event');
            }
          } else if (evt.type === 'response.done') {
            console.log('✅ Response completed');
            finalResponseId = evt.response?.id || null;
          } else if (evt.object === 'chat.completion.chunk' && evt.choices && evt.choices[0]) {
            console.log('🔄 Processing legacy chat completion chunk');
            // Fallback for Chat Completions format (legacy)
            const choice = evt.choices[0];
            if (choice.delta && choice.delta.content) {
              console.log('📝 Legacy content found:', choice.delta.content);
              push(choice.delta.content);
            } else if (choice.finish_reason) {
              finalResponseId = evt.id || null;
            }
          } else if (evt.type === "error" || evt.type === "response.error") {
            console.error('❌ Streaming error:', evt);
            const errorMessage = evt.error?.message || "An error occurred during streaming";
            const correlationId = evt.error?.correlationId;
            setErrorBanner({ message: errorMessage, correlationId });
            setShowThinkingLoader(false);
            if (streamingRef.current) {
              setStreamingMsg(prev => prev ? { 
                ...prev, 
                streaming: false, 
                content: prev.content || errorMessage
              } : prev);
            }
          } else {
            // Log unhandled events to debug streaming issues
            console.log('🔍 Unhandled streaming event:', evt.type, evt);
          }
        }
      }

      // Finalize bubble and persist
      const finished = streamingRef.current ? { 
        ...streamingRef.current, 
        streaming: false, 
        responseId: finalResponseId 
      } : null;

      if (finished) {
        addMessage(finished);
        setStreamingMsg(null);
        streamingRef.current = null;

        if (finalResponseId && currentSessionId) {
          await updateSession(currentSessionId, { previousResponseId: finalResponseId });
        }

        // File-generation logic moved here (after full text)
        const lowerMessage = messageContent.toLowerCase();
        if (lowerMessage.includes("create") || lowerMessage.includes("generate")) {
          if (lowerMessage.includes("pdf")) {
            setTimeout(() => generateAndDownloadFile(finished.content, "pdf"), 1000);
          } else if (lowerMessage.includes("csv")) {
            setTimeout(() => generateAndDownloadFile(finished.content, "csv"), 1000);
          } else if (lowerMessage.includes("txt") || lowerMessage.includes("text file")) {
            setTimeout(() => generateAndDownloadFile(finished.content, "txt"), 1000);
          }
        }
      }
      // 🔁 END STREAMING REPLACEMENT
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setShowThinkingLoader(false); // Make sure to hide thinking loader
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Show loading while checking subscription
  if (subscriptionLoading) {
    return <LoadingScreen message="Checking your access..." />;
  }

  // Check subscription access
  if (!hasAccess('assistant')) {
    return (
      <SubscriptionGate
        feature="assistant"
        hasAccess={false}
        currentTier={subscription_tier}
        onPlanChange={checkSubscription}
        subscriptionLoading={subscriptionLoading}
      >
        <div />
      </SubscriptionGate>
    );
  }

  return (
    <div className="h-screen flex bg-gray-900 overflow-hidden">
      {/* Left Sidebar */}
      <NavigationSidebar />

      {/* Chat History Sidebar */}
      <div className="flex-shrink-0">
        <ChatHistorySidebar
          currentSessionId={currentSessionId}
          onSessionSelect={handleSessionSelect}
          onNewChat={handleNewChat}
          currentPersona="dra"
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-screen">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-700 flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <img
                src={logo}
                alt="Dra Assistant Logo"
                className="w-10 h-10 object-contain"
              />
              <div>
                <h1 className="text-xl font-semibold text-white">Pidra AI</h1>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-gray-400 hover:text-gray-300 border-gray-600 hover:border-gray-500"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3" className="h-4 w-4">
                      <path d="M480-320 280-520l56-58 104 104v-326h80v326l104-104 56 58-200 200ZM240-160q-33 0-56.5-23.5T160-240v-120h80v120h480v-120h80v120q0 33-23.5 56.5T720-160H240Z"/>
                    </svg>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-32 bg-gray-800 border-gray-600">
                  <DropdownMenuItem 
                    onClick={downloadChatAsPDF}
                    className="text-gray-300 hover:text-white hover:bg-gray-700 cursor-pointer"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    PDF
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={downloadChatAsMarkdown}
                    className="text-gray-300 hover:text-white hover:bg-gray-700 cursor-pointer"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    MD
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    onClick={downloadChatAsJSON}
                    className="text-gray-300 hover:text-white hover:bg-gray-700 cursor-pointer"
                  >
                    <Download className="h-4 w-4 mr-2" />
                    JSON
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Error Banner */}
        {errorBanner && (
          <div className="px-6 py-3 bg-red-900/50 border-b border-red-800 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
              <span className="text-red-200 text-sm">
                {errorBanner.message}
                {errorBanner.correlationId && (
                  <span className="text-red-300 ml-2">ID: {errorBanner.correlationId}</span>
                )}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleSendMessage()}
                className="text-red-200 border-red-600 hover:bg-red-800/20"
                disabled={isLoading}
              >
                Retry
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setErrorBanner(null)}
                className="text-red-300 hover:text-red-100"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {/* Chat Container - Takes remaining space and is scrollable */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {messages.length === 0 ? (
            // Welcome Screen
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-y-auto">
              {/* Center Icon */}
              <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center mb-6">
                <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center">
                  <div className="w-3 h-3 bg-purple-600 rounded-sm"></div>
                </div>
              </div>

              {/* Title */}
              <h2 className="text-2xl font-semibold text-white mb-3 text-center">
                Ready to assist with any task
              </h2>

              {/* Subtitle */}
              <p className="text-gray-400 text-base text-center mb-8 max-w-xl">
                Ask me anything – from creative writing to complex analysis. I can also create and generate PDF, CSV, and TXT files for you.
              </p>

              {/* Feature Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 max-w-3xl w-full">
                {/* … your existing feature cards markup … */}
              </div>
            </div>
          ) : (
            // Scrollable Messages Area
            <div
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto px-6 py-6 bg-gradient-to-b from-gray-900 to-gray-800"
            >
              {getFilteredMessages().map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.type === 'user' ? 'justify-end' : 'justify-start'
                  } mb-8`}
                >
                  <div
                    className={`flex items-start space-x-4 max-w-4xl w-full ${
                      message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                    }`}
                  >
                    {/* Avatar */}
                    <div className="flex-shrink-0">
                      {message.type === 'user' ? (
                        <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center shadow-md border-2 border-white/20">
                          <span className="text-white font-bold">D</span>
                        </div>
                      ) : (
                        <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center shadow-md border-2 border-white/20">
                          <img
                            src={logo}
                            alt="Pidra AI Assistant"
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        </div>
                      )}
                    </div>

                    {/* Message Content */}
                    <div
                      className={`flex flex-col ${
                        message.type === 'user' ? 'items-end' : 'items-start'
                      } flex-1 space-y-2`}
                    >
                      {/* Name & Timestamp */}
                      <div
                        className={`flex items-center space-x-2 ${
                          message.type === 'user'
                            ? 'flex-row-reverse space-x-reverse'
                            : 'flex-row'
                        }`}
                      >
                        <span className="font-semibold text-white text-sm">
                          {message.type === 'user' ? 'You' : 'Dra'}
                        </span>
                        <span className="text-gray-400 text-xs">•</span>
                        <span className="text-gray-400 text-xs">
                          {format(message.timestamp, 'h:mm a')}
                        </span>
                      </div>

                      {/* Message Bubble (only if not an image) */}
                      <div
                        className={`max-w-3xl ${
                          // If there's an image, drop all bubble styling:
                          message.content.match(/<img\s|!\[[^\]]*\]\(.*\)/)
                            ? '' 
                            : message.type === 'user'
                              ? 'bg-purple-600 text-white rounded-br-lg border border-white/10 shadow-xl px-6 py-4 rounded-3xl'
                              : message.streaming
                                ? 'streaming-bubble text-gray-100 rounded-bl-lg px-6 py-4 rounded-3xl'
                                : 'bg-white text-gray-900 rounded-bl-lg border border-gray-200 shadow-xl px-6 py-4 rounded-3xl'
                        }`}
                      >
                        <div className={`text-sm leading-relaxed whitespace-pre-wrap font-medium assistant ${message.streaming ? 'streaming' : ''}`}>
                          <ConversationMessageRenderer content={message.content} />
                        </div>
                      </div>

                      {/* Copy button for assistant messages, positioned under the message */}
                      {message.type === 'assistant' && !message.content.match(/<img\s|!\[[^\]]*\]\(.*\)/) && (
                        <div className="mt-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleCopy(message.content, message.id)}
                            className="text-gray-400 hover:text-gray-300 hover:bg-gray-800 h-6 w-6"
                          >
                            {copiedMessageId === message.id ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      )}
                     </div>
                  </div>
                </div>
              ))}

              {/* Thinking Loader */}
              {isLoading && !streamingMsg && (
                <div className="flex justify-start mb-6">
                  <div className="flex items-start space-x-4 max-w-4xl w-full">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 bg-purple-600 rounded-full flex items-center justify-center shadow-md border-2 border-white/20">
                        <img
                          src={logo}
                          alt="Pidra AI Assistant"
                          className="w-8 h-8 rounded-full object-cover"
                        />
                      </div>
                    </div>
                    <div className="flex flex-col items-start flex-1 space-y-2">
                      <div className="flex items-center space-x-2">
                        <span className="font-semibold text-white text-sm">Dra</span>
                        <span className="text-gray-400 text-xs">•</span>
                        <span className="text-gray-400 text-xs">thinking...</span>
                      </div>
                      <div className="bg-white rounded-bl-lg border border-gray-200 shadow-xl px-6 py-4 rounded-3xl">
                        <AIThinkingLoader />
                      </div>
                    </div>
                  </div>
                </div>
              )}


              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input Section */}
        <div className="flex-shrink-0 px-6 py-4 border-t border-gray-700">
          <div className="max-w-4xl mx-auto">
            {/* File attachment preview */}
            {attachedFile && (
              <div className="mb-3 p-3 bg-gray-800 rounded-lg border border-gray-600 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Paperclip className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-300 text-sm">{attachedFile.name}</span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={removeAttachedFile}
                  className="h-6 w-6 text-gray-400 hover:text-gray-300"
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            )}

            {/* Input container */}
            <div className="relative flex items-end space-x-3">
              {/* Hidden file input */}
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={handleFileSelect}
                accept="*/*"
              />

              {/* File attachment button */}
              <Button
                variant="ghost"
                size="icon"
                onClick={handleFileAttach}
                className="mb-2 text-gray-400 hover:text-gray-300 hover:bg-gray-800 rounded-lg w-8 h-8"
              >
                <Paperclip className="h-4 w-4" />
              </Button>

              {/* Input field */}
              <div className="flex-1 relative">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask Dra anything..."
                  className="w-full bg-gray-800 border-gray-600 text-white placeholder-gray-400 rounded-2xl pl-4 pr-20 py-3 focus:border-purple-500 focus:ring-purple-500 resize-none min-h-[50px]"
                  disabled={isLoading}
                />
                
                {/* Send button */}
                <Button
                  size="icon"
                  onClick={handleSendMessage}
                  disabled={isLoading || (!inputMessage.trim() && !attachedFile)}
                  className="absolute right-2 bottom-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg w-8 h-8"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>

              {/* Model Selector next to send button */}
              <div className="mb-2">
                <ModelSelector 
                  selectedModel={selectedModel} 
                  onModelChange={setSelectedModel}
                />
              </div>
            </div>
            
            <div className="flex items-center justify-center mt-3 pt-3 border-t border-gray-700">
              <span className="text-gray-400 text-sm">Pidra can make mistakes. Check important info.</span>
            </div>
          </div>
        </div>
      </div>

      {/* Download confirmation dialog */}
      <ConfirmDownloadDialog
        open={confirmOpen}
        message="Download this image?"
        onConfirm={async () => {
          if (pendingDownloadUrl && isSupabaseStorageUrl(pendingDownloadUrl)) {
            try {
              const name = buildDownloadName(undefined, undefined, pendingDownloadUrl);
              await downloadImage(pendingDownloadUrl, name);
              toast({
                title: "Downloaded!",
                description: "Your image has been saved.",
              });
            } catch (error) {
              toast({
                title: "Download failed",
                description: "Could not download the image.",
                variant: "destructive"
              });
            }
          }
          setConfirmOpen(false);
          setPendingDownloadUrl(null);
        }}
        onCancel={() => {
          setConfirmOpen(false);
          setPendingDownloadUrl(null);
        }}
      />
    </div>
  );
};

export default DraPersonaSelect;
