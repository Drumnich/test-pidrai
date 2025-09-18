import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, BarChart, Activity, FileText, Users, Eye } from 'lucide-react';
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

const AIAssistantExecutive = () => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // Use mobile layout on mobile devices
  if (isMobile) {
    return (
      <MobileChatLayout
        workspaceTitle="Dra Executive"
        workspaceDescription="Your AI assistant for decision makers. I help you visualize KPIs, summarize activities, simulate ROI, and provide actionable insights."
        workspaceIcon="BarChart"
        workspaceColor="yellow"
        workspaceRoute="/executive"
        avatarLetter="E"
        avatarGradient="from-yellow-500 to-purple-400"
        features={[
          { icon: "BarChart", title: "KPI Dashboards", description: "Visualize key metrics and deltas" },
          { icon: "Activity", title: "Activity Summaries", description: "Automated summaries of team activity" },
          { icon: "FileText", title: "ROI Simulation", description: "Simulate ROI and business scenarios" },
          { icon: "Eye", title: "Decision Insights", description: "Get actionable insights for decisions" }
        ]}
        placeholder="Ask about KPIs, activity summaries, ROI, insights..."
        mode="executive"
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
  } = useConversationManager('executive');

  const quickActions = [
    {
      icon: BarChart,
      title: 'KPI Dashboard',
      description: 'Visualize key metrics and deltas',
      prompt: "Show me a dashboard of my company's key KPIs and recent changes."
    },
    {
      icon: Activity,
      title: 'Activity Summarizer',
      description: 'Automated summaries of team/project activity',
      prompt: 'Summarize the latest activities of my sales and product teams.'
    },
    {
      icon: FileText,
      title: 'ROI Simulator',
      description: 'Simulate ROI and business scenarios',
      prompt: 'Simulate the ROI for launching a new product line.'
    },
    {
      icon: Eye,
      title: 'Decision Insights',
      description: 'Get actionable insights for decisions',
      prompt: 'Give me actionable insights for our next quarterly strategy meeting.'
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
      // conversation history not required by stream endpoint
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
          persona: 'executive',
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
      {/* Quick Actions for Executive */}
      {false && messages.length === 1 && (
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-black mb-4 flex items-center">
            <BarChart className="h-5 w-5 mr-2 text-yellow-500" />
            Decision Maker / Executive Assistant
          </h3>
          <p className="text-gray-600 mb-6">
            I'm Dra Executive, your AI assistant for decision makers. I help you visualize KPIs, summarize activities, simulate ROI, and provide actionable insights. Choose a quick action below or ask me anything!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleQuickAction(action.prompt)}
                className="p-4 text-left border border-gray-200 rounded-lg hover:border-yellow-400 hover:bg-yellow-50 transition-all duration-200 group"
              >
                <div className="flex items-center space-x-3 mb-2">
                  <action.icon className="h-5 w-5 text-yellow-500 group-hover:text-yellow-600" />
                  <h4 className="font-medium text-black group-hover:text-yellow-700">{action.title}</h4>
                </div>
                <p className="text-sm text-gray-600 group-hover:text-yellow-700">{action.description}</p>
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
          currentPersona="executive"
        />
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-300 bg-gradient-to-r from-yellow-50 to-purple-50">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-yellow-200">
                <BarChart className="h-5 w-5 text-yellow-500" />
              </div>
              <div>
                <h3 className="font-semibold text-black">Dra Executive</h3>
                <p className="text-sm text-gray-700">
                  {isLoading ? 'Analyzing...' : 'Ready to help you decide!'}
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
                    ? 'bg-gradient-to-r from-yellow-500 to-purple-400 text-white rounded-lg rounded-br-sm'
                    : 'bg-white text-black border border-gray-300 rounded-lg rounded-bl-sm'
                } p-4`}>
                  {msg.type === 'assistant' && (
                    <div className="flex items-center space-x-2 mb-3">
                      <BarChart className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm font-semibold text-black">Dra Executive</span>
                    </div>
                  )}
                  {msg.type === 'assistant' ? (
                    <ConversationMessageRenderer content={msg.content} />
                  ) : (
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                  )}
                  <p className={`text-xs mt-3 pt-2 border-t ${
                    msg.type === 'user' 
                      ? 'text-yellow-100 border-yellow-400' 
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
                    <BarChart className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm font-semibold text-black">Dra Executive</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin text-yellow-500" />
                    <span className="text-sm">Analyzing your request...</span>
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
                placeholder="Ask about KPIs, activity summaries, ROI, insights..."
                className="flex-1 border-yellow-300 focus:border-yellow-500 focus:ring-yellow-500"
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!message.trim() || isLoading}
                size="icon"
                className="bg-gradient-to-r from-yellow-500 to-purple-400 hover:from-yellow-600 hover:to-purple-500 text-white"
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

export default AIAssistantExecutive; 