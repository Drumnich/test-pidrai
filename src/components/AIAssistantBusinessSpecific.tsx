import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, Mail, Search, DollarSign, Calendar, Users, Edit, Lightbulb, BookOpen, Code, RefreshCw, Database, FileText, BarChart3, Activity, TrendingUp, Target } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import ChatHistorySidebar from './ChatHistorySidebar';
import ConversationMessageRenderer from './ConversationMessageRenderer';
import { useConversationManager } from '@/hooks/conversation/useConversationManager';
import { useParams } from 'react-router-dom';

interface Message {
  id: number;
  type: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const AIAssistantBusinessSpecific = () => {
  const { subassistant, workspace, assistant } = useParams();
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Determine the actual assistant ID (could be from subassistant or assistant param)
  const assistantId = subassistant || assistant;
  const workspaceType = workspace || 'business';

  const {
    currentSessionId,
    messages,
    setMessages,
    createNewSession,
    loadSession,
    saveMessage,
    updateSessionTitle
  } = useConversationManager(workspaceType);

  const assistantConfigs: { [key: string]: { [key: string]: any } } = {
    business: {
      'sales-emailer': {
        title: 'Email Writer',
        icon: Mail,
        description: 'Craft personalized sales emails',
        color: 'blue',
        welcomeMessage: "I'm your AI Email Writer. I help you craft personalized, compelling sales emails that get responses. What kind of email would you like to create today?"
      },
      'crm-analyzer': {
        title: 'CRM Automation',
        icon: Search,
        description: 'Automate repetitive CRM tasks and follow-ups',
        color: 'green',
        welcomeMessage: "I'm your CRM Automation assistant. I help you automate repetitive tasks, set up follow-ups, and optimize your sales processes. What CRM task can I help you with?"
      },
      'pitch-preparer': {
        title: 'Deal Tracker',
        icon: DollarSign,
        description: 'Track deals and reminders',
        color: 'yellow',
        welcomeMessage: "I'm your Deal Tracker assistant. I help you track deals, set reminders, and manage your sales pipeline. What deal would you like to track or update?"
      },
      'meeting-summarizer': {
        title: 'Meeting Summarizer',
        icon: Calendar,
        description: 'Summarize calls and meetings',
        color: 'purple',
        welcomeMessage: "I'm your Meeting Summarizer. I help you create concise summaries of calls and meetings, extract action items, and track follow-ups. Share your meeting details with me!"
      }
    },
    artist: {
      'visual-creator': {
        title: 'Visual Creator',
        icon: Search,
        description: 'Build moodboards and visual prompts',
        color: 'purple',
        welcomeMessage: "I'm your Visual Creator assistant. I help you build moodboards, create visual prompts, and develop visual concepts for your creative projects. What visual project can I help you with?"
      },
      'content-writer': {
        title: 'Content Writer',
        icon: Edit,
        description: 'Copy, scripts, bios, creative writing',
        color: 'blue',
        welcomeMessage: "I'm your Content Writer assistant. I help you create compelling copy, scripts, bios, and creative writing pieces. What content would you like to create today?"
      },
      'storyteller': {
        title: 'Storyteller',
        icon: BookOpen,
        description: 'Narratives, storyboards, character development',
        color: 'yellow',
        welcomeMessage: "I'm your Storyteller assistant. I help you craft narratives, create storyboards, and develop compelling characters. What story would you like to tell?"
      },
      'idea-generator': {
        title: 'Idea Generator',
        icon: Lightbulb,
        description: 'Brainstorming, creative concepts',
        color: 'green',
        welcomeMessage: "I'm your Idea Generator assistant. I help you brainstorm creative concepts and generate innovative ideas for your projects. What kind of ideas are you looking for?"
      }
    },
    developer: {
      'code-debugger': {
        title: 'Code Debugger',
        icon: Search,
        description: 'Find and fix bugs instantly',
        color: 'blue',
        welcomeMessage: "I'm your Code Debugger assistant. I help you find and fix bugs, debug code issues, and optimize your code performance. What code issue can I help you debug?"
      },
      'unit-test-gen': {
        title: 'Unit Test Generator',
        icon: Code,
        description: 'Generate unit tests for your code',
        color: 'green',
        welcomeMessage: "I'm your Unit Test Generator assistant. I help you create comprehensive unit tests for your code to ensure reliability and maintainability. What code would you like to test?"
      },
      'code-converter': {
        title: 'Code Converter',
        icon: RefreshCw,
        description: 'Convert code between languages',
        color: 'purple',
        welcomeMessage: "I'm your Code Converter assistant. I help you convert code between different programming languages while maintaining functionality. What code would you like to convert?"
      },
      'doc-explainer': {
        title: 'Doc Explainer',
        icon: BookOpen,
        description: 'Explain documentation and code',
        color: 'yellow',
        welcomeMessage: "I'm your Documentation Explainer assistant. I help you understand complex documentation, explain code functionality, and create clear explanations. What would you like me to explain?"
      }
    },
    student: {
      'research-assistant': {
        title: 'Research Assistant',
        icon: Search,
        description: 'Find credible sources and gather information',
        color: 'blue',
        welcomeMessage: "I'm your Research Assistant. I help you find credible sources, gather comprehensive information, and build strong research foundations for your academic work. What topic are you researching?"
      },
      'writing-coach': {
        title: 'Writing Coach',
        icon: Edit,
        description: 'Structure essays and improve writing',
        color: 'purple',
        welcomeMessage: "I'm your Writing Coach. I help you structure essays, improve clarity, perfect citations, and refine your academic writing voice. What writing project can I help you with?"
      },
      'problem-solver': {
        title: 'Problem Solver',
        icon: BookOpen,
        description: 'Work through complex problems step-by-step',
        color: 'green',
        welcomeMessage: "I'm your Problem Solver assistant. I help you work through complex problems step-by-step in mathematics, sciences, and analytical subjects. What problem would you like to solve?"
      },
      'study-planner': {
        title: 'Study Planner',
        icon: Calendar,
        description: 'Create effective study schedules',
        color: 'orange',
        welcomeMessage: "I'm your Study Planner assistant. I help you create effective study schedules, practice tests, and personalized learning strategies. What subject or exam are you preparing for?"
      }
    },
    analyst: {
      'dashboard-gen': {
        title: 'Dashboard Generator',
        icon: BarChart3,
        description: 'Create dashboards and visualizations',
        color: 'red',
        welcomeMessage: "I'm your Dashboard Generator assistant. I help you create comprehensive dashboards and data visualizations to make your data insights clear and actionable. What data would you like to visualize?"
      },
      'data-cleaner': {
        title: 'Data Cleaner',
        icon: Database,
        description: 'Clean and transform data',
        color: 'blue',
        welcomeMessage: "I'm your Data Cleaner assistant. I help you clean messy data, transform datasets, and prepare data for analysis. What data cleaning challenge can I help you with?"
      },
      'insight-finder': {
        title: 'Insight Finder',
        icon: Search,
        description: 'Generate actionable insights',
        color: 'green',
        welcomeMessage: "I'm your Insight Finder assistant. I help you discover meaningful patterns and generate actionable insights from your data. What insights are you looking for?"
      },
      'report-automator': {
        title: 'Report Automator',
        icon: FileText,
        description: 'Automate reporting and exports',
        color: 'yellow',
        welcomeMessage: "I'm your Report Automator assistant. I help you automate reporting processes, create export templates, and streamline your reporting workflow. What reporting task can I help automate?"
      }
    },
    executive: {
      'kpi-dashboard': {
        title: 'KPI Dashboard',
        icon: BarChart3,
        description: 'Visualize key metrics and deltas',
        color: 'yellow',
        welcomeMessage: "I'm your KPI Dashboard assistant. I help you visualize key performance indicators, track metrics, and monitor business deltas for strategic decision making. What KPIs would you like to track?"
      },
      'activity-summarizer': {
        title: 'Activity Summarizer',
        icon: Activity,
        description: 'Automated summaries of team/project activity',
        color: 'blue',
        welcomeMessage: "I'm your Activity Summarizer assistant. I help you create automated summaries of team activities, project progress, and organizational updates. What activities would you like me to summarize?"
      },
      'roi-simulator': {
        title: 'ROI Simulator',
        icon: TrendingUp,
        description: 'Simulate ROI and business scenarios',
        color: 'green',
        welcomeMessage: "I'm your ROI Simulator assistant. I help you simulate return on investment scenarios, model business cases, and analyze potential outcomes for strategic decisions. What scenario would you like to simulate?"
      },
      'decision-insights': {
        title: 'Decision Insights',
        icon: Target,
        description: 'Get actionable insights for decisions',
        color: 'purple',
        welcomeMessage: "I'm your Decision Insights assistant. I help you gather actionable insights, analyze options, and make informed strategic decisions. What decision are you facing?"
      }
    }
  };

  const config = assistantConfigs[workspaceType]?.[assistantId] || assistantConfigs.business['sales-emailer'];
  const IconComponent = config.icon;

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
      const conversationHistory = [...messages, newUserMessage].map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));
      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: message,
          conversationHistory: conversationHistory,
          persona: workspaceType,
          subassistant: assistantId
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

  const getColorClasses = (color: string) => {
    const colorMap = {
      blue: {
        bg: 'from-blue-50 to-indigo-50',
        border: 'border-blue-200',
        text: 'text-blue-700',
        button: 'from-blue-700 to-indigo-700 hover:from-blue-800 hover:to-indigo-800',
        input: 'border-blue-300 focus:border-blue-500 focus:ring-blue-500'
      },
      green: {
        bg: 'from-green-50 to-emerald-50',
        border: 'border-green-200',
        text: 'text-green-700',
        button: 'from-green-700 to-emerald-700 hover:from-green-800 hover:to-emerald-800',
        input: 'border-green-300 focus:border-green-500 focus:ring-green-500'
      },
      yellow: {
        bg: 'from-yellow-50 to-orange-50',
        border: 'border-yellow-200',
        text: 'text-yellow-700',
        button: 'from-yellow-600 to-orange-600 hover:from-yellow-700 hover:to-orange-700',
        input: 'border-yellow-300 focus:border-yellow-500 focus:ring-yellow-500'
      },
      purple: {
        bg: 'from-purple-50 to-pink-50',
        border: 'border-purple-200',
        text: 'text-purple-700',
        button: 'from-purple-700 to-pink-700 hover:from-purple-800 hover:to-pink-800',
        input: 'border-purple-300 focus:border-purple-500 focus:ring-purple-500'
      },
      red: {
        bg: 'from-red-50 to-pink-50',
        border: 'border-red-200',
        text: 'text-red-700',
        button: 'from-red-700 to-pink-700 hover:from-red-800 hover:to-pink-800',
        input: 'border-red-300 focus:border-red-500 focus:ring-red-500'
      },
      orange: {
        bg: 'from-orange-50 to-yellow-50',
        border: 'border-orange-200',
        text: 'text-orange-700',
        button: 'from-orange-700 to-yellow-700 hover:from-orange-800 hover:to-yellow-800',
        input: 'border-orange-300 focus:border-orange-500 focus:ring-orange-500'
      }
    };
    return colorMap[color as keyof typeof colorMap] || colorMap.blue;
  };

  const colors = getColorClasses(config.color);

  return (
    <div className="space-y-6">
      {/* Chat Interface */}
      <div className="h-[600px] flex bg-white border border-gray-300 rounded-lg overflow-hidden">
        <ChatHistorySidebar
          currentSessionId={currentSessionId}
          onSessionSelect={handleSessionSelect}
          onNewChat={handleNewChat}
          currentPersona={workspaceType}
        />
        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className={`p-4 border-b border-gray-300 bg-gradient-to-r ${colors.bg}`}>
            <div className="flex items-center space-x-3">
              <div className={`w-8 h-8 bg-white rounded-full flex items-center justify-center border ${colors.border}`}>
                <IconComponent className={`h-5 w-5 ${colors.text}`} />
              </div>
              <div>
                <h3 className="font-semibold text-black">{config.title}</h3>
                <p className="text-sm text-gray-700">
                  {isLoading ? 'Working on it...' : 'Ready to help!'}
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
                    ? `bg-gradient-to-r ${colors.button} text-white rounded-lg rounded-br-sm`
                    : 'bg-white text-black border border-gray-300 rounded-lg rounded-bl-sm'
                } p-4`}>
                  {msg.type === 'assistant' && (
                    <div className="flex items-center space-x-2 mb-3">
                      <IconComponent className={`h-4 w-4 ${colors.text}`} />
                      <span className="text-sm font-semibold text-black">{config.title}</span>
                    </div>
                  )}
                  {msg.type === 'assistant' ? (
                    <ConversationMessageRenderer content={msg.content} />
                  ) : (
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                  )}
                  <p className={`text-xs mt-3 pt-2 border-t ${
                    msg.type === 'user' 
                      ? 'text-white/70 border-white/20' 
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
                    <IconComponent className={`h-4 w-4 ${colors.text}`} />
                    <span className="text-sm font-semibold text-black">{config.title}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Loader2 className={`h-4 w-4 animate-spin ${colors.text}`} />
                    <span className="text-sm">Working on your request...</span>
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
                placeholder={`Ask ${config.title} anything...`}
                className={`flex-1 ${colors.input}`}
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!message.trim() || isLoading}
                size="icon"
                className={`bg-gradient-to-r ${colors.button} text-white`}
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

export default AIAssistantBusinessSpecific;
