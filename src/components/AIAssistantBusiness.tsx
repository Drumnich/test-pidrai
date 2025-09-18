import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, Briefcase, Mail, Zap, Calendar, Users, BarChart2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import ChatHistorySidebar from './ChatHistorySidebar';
import ConversationMessageRenderer from './ConversationMessageRenderer';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { useIsMobile } from '@/hooks/use-mobile';
import MobileChatLayout from './mobile/MobileChatLayout';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const AIAssistantBusiness = () => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // Use mobile layout on mobile devices
  if (isMobile) {
    return (
      <MobileChatLayout
        workspaceTitle="Dra Business"
        workspaceDescription="Your AI assistant for sales professionals. I help automate CRM tasks, write personalized emails, summarize meetings, and track deals."
        workspaceIcon="Briefcase"
        workspaceColor="green"
        workspaceRoute="/business"
        avatarLetter="B"
        avatarGradient="from-green-500 to-yellow-600"
        features={[
          { icon: "Zap", title: "CRM Automation", description: "Automate repetitive CRM tasks" },
          { icon: "Mail", title: "Personalized Email Writing", description: "Craft personalized sales emails" },
          { icon: "Calendar", title: "Meeting Summarization", description: "Summarize meetings and calls" },
          { icon: "Users", title: "Deal Tracking", description: "Track deals and reminders" },
          { icon: "BarChart2", title: "ROI Analysis", description: "Analyze CRM ROI and productivity" }
        ]}
        placeholder="Ask about CRM automation, sales emails, deal tracking..."
        mode="business"
      />
    );
  }
  const {
    currentSessionId,
    messages,
    setMessages,
    createNewSession,
    loadSession,
    saveMessage,
    updateSessionTitle
  } = useConversationManager('business');

  const quickActions = [
    {
      icon: Zap,
      title: 'CRM Automation',
      description: 'Automate repetitive CRM tasks and follow-ups',
      prompt: 'Help me automate my CRM tasks and set up reminders for follow-ups.'
    },
    {
      icon: Mail,
      title: 'Personalized Email Writer',
      description: 'Craft personalized sales emails',
      prompt: 'Write a personalized sales email for a new lead in the SaaS industry.'
    },
    {
      icon: Calendar,
      title: 'Meeting Summarizer',
      description: 'Summarize meetings and calls',
      prompt: 'Summarize my last sales call and highlight key action items.'
    },
    {
      icon: Users,
      title: 'Deal Tracker',
      description: 'Track deals and reminders',
      prompt: 'Show me a summary of all open deals and upcoming reminders.'
    },
    {
      icon: BarChart2,
      title: 'ROI Insights',
      description: 'Analyze CRM ROI and productivity',
      prompt: 'Analyze the ROI of my current CRM workflow and suggest improvements.'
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
    const newUserMessage: Message = {
      id: messages.length + 1,
      type: 'user',
      content: message,
      timestamp: new Date()
    };
    setMessages((prev: Message[]) => [...prev, newUserMessage]);
    await saveMessage(newUserMessage);
    const isFirstUserMessage = messages.filter(m => m.type === 'user').length === 0;
    if (isFirstUserMessage) {
      await updateSessionTitle(message);
    }
    setMessage('');
    setIsLoading(true);
    try {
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
          message: message,
          modelId: 'gpt-5-mini',
          persona: 'business',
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
          } catch {}
        }
      }

      const aiResponse: Message = {
        id: messages.length + 2,
        type: 'assistant',
        content: fullResponse,
        timestamp: new Date()
      };
      setMessages((prev: Message[]) => [...prev, aiResponse]);
      await saveMessage(aiResponse);
    } catch (error) {
      toast({ title: 'Error', description: 'Failed to get AI response. Please try again.', variant: 'destructive' });
      const errorMessage: Message = {
        id: messages.length + 2,
        type: 'assistant',
        content: "I apologize, but I'm having trouble connecting to my AI service right now. Please try again in a moment.",
        timestamp: new Date()
      };
      setMessages((prev: Message[]) => [...prev, errorMessage]);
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

  return (
    <div className="space-y-6">
      {/* Quick Actions for Business */}
      {false && messages.length === 1 && (
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-black mb-4 flex items-center">
            <Briefcase className="h-5 w-5 mr-2 text-green-600" />
            Business/Sales Pro Assistant
          </h3>
          <p className="text-gray-600 mb-6">
            I'm Dra Business, your AI assistant for sales professionals. I help automate CRM tasks, write personalized emails, summarize meetings, and track deals. Choose a quick action below or ask me anything!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleQuickAction(action.prompt)}
                className="p-4 text-left border border-gray-200 rounded-lg hover:border-green-300 hover:bg-green-50 transition-all duration-200 group"
              >
                <div className="flex items-center space-x-3 mb-2">
                  <action.icon className="h-5 w-5 text-green-600 group-hover:text-green-700" />
                  <h4 className="font-medium text-black group-hover:text-green-800">{action.title}</h4>
                </div>
                <p className="text-sm text-gray-600 group-hover:text-green-700">{action.description}</p>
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
          currentPersona="business"
        />
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-300 bg-gradient-to-r from-green-50 to-yellow-50">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-green-200">
                <Briefcase className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-black">Dra Business</h3>
                <p className="text-sm text-gray-700">
                  {isLoading ? 'Automating...' : 'Ready to boost your productivity!'}
                </p>
              </div>
            </div>
          </div>
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] ${
                  msg.type === 'user'
                    ? 'bg-gradient-to-r from-green-600 to-yellow-600 text-white rounded-lg rounded-br-sm'
                    : 'bg-white text-black border border-gray-300 rounded-lg rounded-bl-sm'
                } p-4`}>
                  {msg.type === 'assistant' && (
                    <div className="flex items-center space-x-2 mb-3">
                      <Briefcase className="h-4 w-4 text-green-600" />
                      <span className="text-sm font-semibold text-black">Dra Business</span>
                    </div>
                  )}
                  {msg.type === 'assistant' ? (
                    <ConversationMessageRenderer content={msg.content} />
                  ) : (
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                  )}
                  <p className={`text-xs mt-3 pt-2 border-t ${
                    msg.type === 'user' 
                      ? 'text-green-100 border-green-400' 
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
                    <Briefcase className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-semibold text-black">Dra Business</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin text-green-600" />
                    <span className="text-sm">Automating your workflow...</span>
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
                placeholder="Ask about CRM automation, sales emails, deal tracking..."
                className="flex-1 border-green-300 focus:border-green-500 focus:ring-green-500"
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!message.trim() || isLoading}
                size="icon"
                className="bg-gradient-to-r from-green-600 to-yellow-600 hover:from-green-700 hover:to-yellow-700 text-white"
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

export default AIAssistantBusiness; 