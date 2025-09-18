import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Send, Loader2, GraduationCap, BookOpen, Calculator, Calendar, FileText, Users, ArrowLeft } from 'lucide-react';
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

const AIAssistantStudent = () => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [useThesisAssistant, setUseThesisAssistant] = useState(false);
  const [thesisChatMode, setThesisChatMode] = useState(false);
  const [thesisMessages, setThesisMessages] = useState<Message[]>([]);
  const { toast } = useToast();
  const isMobile = useIsMobile();

  // Use mobile layout on mobile devices
  if (isMobile) {
    return (
      <MobileChatLayout
        workspaceTitle="Dra Student"
        workspaceDescription="Your AI assistant for academic success. I help with thesis writing, note summarization, study planning, exam preparation, and research methodology."
        workspaceIcon="GraduationCap"
        workspaceColor="blue"
        workspaceRoute="/student"
        avatarLetter="S"
        avatarGradient="from-blue-500 to-purple-600"
        features={[
          { icon: "BookOpen", title: "Thesis Writing Assistance", description: "Get help with thesis structure and academic writing" },
          { icon: "FileText", title: "Note Summarization", description: "Summarize lecture notes efficiently" },
          { icon: "Calendar", title: "Study Schedule Planning", description: "Create personalized study plans" },
          { icon: "Calculator", title: "Exam Preparation", description: "Generate practice questions and strategies" },
          { icon: "Users", title: "Research Help", description: "Assistance with methodology and sources" }
        ]}
        placeholder="Ask about thesis writing, study plans, exam prep..."
        mode="student"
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
  } = useConversationManager('student');

  const quickActions = [
    {
      icon: BookOpen,
      title: "Thesis Writing",
      description: "Get help with thesis structure, outlines, and writing tips (Custom AI Assistant)",
      prompt: "I need help with writing my thesis. Can you guide me through structuring my research paper and provide tips for academic writing?",
      useCustomAssistant: true,
      openDirectChat: true
    },
    {
      icon: FileText,
      title: "Note Summarization",
      description: "Summarize lecture notes and study materials efficiently",
      prompt: "Help me create effective summaries of my lecture notes and reading materials for better studying."
    },
    {
      icon: Calendar,
      title: "Study Schedule",
      description: "Create personalized study plans and schedules",
      prompt: "I need help creating a study schedule for my upcoming exams. Can you help me organize my time effectively?"
    },
    {
      icon: Calculator,
      title: "Exam Preparation",
      description: "Generate practice questions and exam strategies",
      prompt: "Help me prepare for my upcoming exam by creating practice questions and study strategies."
    },
    {
      icon: Users,
      title: "Group Projects",
      description: "Tips for collaboration and project management",
      prompt: "I'm working on a group project and need advice on collaboration, task division, and project management."
    },
    {
      icon: GraduationCap,
      title: "Research Help",
      description: "Assistance with research methodology and sources",
      prompt: "I need help with research methodology, finding reliable sources, and proper citation formats for my academic work."
    }
  ];

  const handleQuickAction = (prompt: string, useCustomAssistant = false, openDirectChat = false) => {
    if (openDirectChat) {
      setThesisChatMode(true);
      setThesisMessages([
        {
          id: 1,
          type: 'assistant',
          content: "Hello! I'm your specialized Thesis Writing Assistant. I'm here to help you with thesis structure, research methodology, academic writing, citations, and everything related to your thesis project. What aspect of your thesis would you like to work on today?",
          timestamp: new Date()
        }
      ]);
    } else {
      setMessage(prompt);
      setUseThesisAssistant(useCustomAssistant);
    }
  };

  const handleThesisMessage = async () => {
    if (!message.trim() || isLoading) return;

    const newUserMessage: Message = {
      id: thesisMessages.length + 1,
      type: 'user',
      content: message,
      timestamp: new Date()
    };

    setThesisMessages(prev => [...prev, newUserMessage]);
    
    const currentMessage = message;
    setMessage('');
    setIsLoading(true);

    try {
      console.log('Sending message to thesis assistant...');
      
      const conversationHistory = [...thesisMessages, newUserMessage].map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: currentMessage,
          conversationHistory: conversationHistory,
          persona: 'student',
          useThesisAssistant: true
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(error.message || 'Failed to get AI response');
      }

      if (!data.success) {
        throw new Error(data.error || 'AI service returned an error');
      }

      console.log('Received thesis assistant response:', data.response);

      const aiResponse: Message = {
        id: thesisMessages.length + 2,
        type: 'assistant',
        content: data.response,
        timestamp: new Date()
      };

      setThesisMessages(prev => [...prev, aiResponse]);

    } catch (error) {
      console.error('Error getting thesis assistant response:', error);
      toast({
        title: "Error",
        description: "Failed to get response from thesis assistant. Please try again.",
        variant: "destructive"
      });

      const errorMessage: Message = {
        id: thesisMessages.length + 2,
        type: 'assistant',
        content: "I apologize, but I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date()
      };
      setThesisMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendMessage = async () => {
    if (thesisChatMode) {
      return handleThesisMessage();
    }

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
    const currentUseThesisAssistant = useThesisAssistant;
    setMessage('');
    setIsLoading(true);

    try {
      console.log('Sending message to AI service with student persona...');
      console.log('Using thesis assistant:', currentUseThesisAssistant);
      
      const conversationHistory = [...messages, newUserMessage].map(msg => ({
        role: msg.type === 'user' ? 'user' : 'assistant',
        content: msg.content
      }));

      const { data, error } = await supabase.functions.invoke('ai-chat', {
        body: {
          message: currentMessage,
          conversationHistory: conversationHistory,
          persona: 'student',
          useThesisAssistant: currentUseThesisAssistant
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(error.message || 'Failed to get AI response');
      }

      if (!data.success) {
        throw new Error(data.error || 'AI service returned an error');
      }

      console.log('Received AI response:', data.response);

      const aiResponse: Message = {
        id: messages.length + 2,
        type: 'assistant',
        content: data.response,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiResponse]);
      await saveMessage(aiResponse);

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
      await saveMessage(errorMessage);
    } finally {
      setIsLoading(false);
      setUseThesisAssistant(false);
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

  const handleBackToMain = () => {
    setThesisChatMode(false);
    setThesisMessages([]);
  };

  // Fix: Ensure isLoading is false if messages are loaded but isLoading is still true
  useEffect(() => {
    if (messages.length > 0 && isLoading) {
      setIsLoading(false);
    }
  }, [messages, isLoading]);

  // Thesis Chat Mode UI
  if (thesisChatMode) {
    return (
      <div className="space-y-6">
        <div className="h-[600px] flex bg-white border border-gray-300 rounded-lg overflow-hidden">
          <div className="flex-1 flex flex-col">
            {/* Thesis Chat Header */}
            <div className="p-4 border-b border-gray-300 bg-gradient-to-r from-purple-50 to-blue-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-black">Thesis Writing Assistant</h3>
                    <p className="text-sm text-gray-700">
                      {isLoading ? 'Analyzing your thesis needs...' : 'Ready to help with your thesis!'}
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  onClick={handleBackToMain}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Main</span>
                </Button>
              </div>
            </div>

            {/* Thesis Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
              {thesisMessages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`max-w-[85%] ${
                    msg.type === 'user'
                      ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg rounded-br-sm'
                      : 'bg-white text-black border border-purple-200 rounded-lg rounded-bl-sm'
                  } p-4`}>
                    {msg.type === 'assistant' && (
                      <div className="flex items-center space-x-2 mb-3">
                        <BookOpen className="h-4 w-4 text-purple-600" />
                        <span className="text-sm font-semibold text-purple-800">Thesis Assistant</span>
                        <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                          Custom AI
                        </span>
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
                        : 'text-gray-500 border-purple-200'
                    }`}>
                      {msg.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
              
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white text-black border border-purple-200 rounded-lg rounded-bl-sm p-4 max-w-[85%]">
                    <div className="flex items-center space-x-2 mb-3">
                      <BookOpen className="h-4 w-4 text-purple-600" />
                      <span className="text-sm font-semibold text-purple-800">Thesis Assistant</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Loader2 className="h-4 w-4 animate-spin text-purple-600" />
                      <span className="text-sm">Working on your thesis question...</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Thesis Input Area */}
            <div className="p-4 border-t border-gray-300 bg-white">
              <div className="mb-2 p-2 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-center space-x-2 text-sm text-purple-800">
                  <BookOpen className="h-4 w-4" />
                  <span>Connected to Custom Thesis Writing Assistant</span>
                </div>
              </div>
              <div className="flex space-x-2">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask about thesis structure, methodology, citations..."
                  className="flex-1 border-purple-300 focus:border-purple-500 focus:ring-purple-500"
                  disabled={isLoading}
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={!message.trim() || isLoading}
                  size="icon"
                  className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white"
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
  }

  return (
    <div className="space-y-6">
      {/* Quick Actions for Students */}
      {false && messages.length === 1 && (
        <div className="bg-white border border-gray-300 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-black mb-4 flex items-center">
            <GraduationCap className="h-5 w-5 mr-2 text-blue-600" />
            Academic Assistant for Students
          </h3>
          <p className="text-gray-600 mb-6">
            I'm Dra Student, specialized in helping students aged 15-25 with academic success. I can assist with 
            thesis writing, note summarization, study planning, exam preparation, and research methodology. Choose a quick action below or ask me anything!
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action, index) => (
              <button
                key={index}
                onClick={() => handleQuickAction(action.prompt, action.useCustomAssistant, action.openDirectChat)}
                className={`p-4 text-left border rounded-lg hover:border-blue-300 transition-all duration-200 group ${
                  action.useCustomAssistant 
                    ? 'border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50 hover:border-purple-300' 
                    : 'border-gray-200 hover:bg-blue-50'
                }`}
              >
                <div className="flex items-center space-x-3 mb-2">
                  <action.icon className={`h-5 w-5 group-hover:text-blue-700 ${
                    action.useCustomAssistant ? 'text-purple-600' : 'text-blue-600'
                  }`} />
                  <h4 className={`font-medium group-hover:text-blue-800 ${
                    action.useCustomAssistant ? 'text-purple-800' : 'text-black'
                  }`}>
                    {action.title}
                    {action.useCustomAssistant && (
                      <span className="ml-1 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                        Custom AI
                      </span>
                    )}
                  </h4>
                </div>
                <p className={`text-sm group-hover:text-blue-700 ${
                  action.useCustomAssistant ? 'text-purple-700' : 'text-gray-600'
                }`}>
                  {action.description}
                </p>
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
          currentPersona="student"
        />

        <div className="flex-1 flex flex-col">
          {/* Chat Header */}
          <div className="p-4 border-b border-gray-300 bg-gradient-to-r from-blue-50 to-indigo-50">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center border border-blue-200">
                <GraduationCap className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-semibold text-black">Dra Student</h3>
                <p className="text-sm text-gray-700">
                  {isLoading ? 'Researching...' : 'Ready to help with your studies!'}
                </p>
              </div>
            </div>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {/* Welcome Message for new sessions */}
            {messages.length === 0 && (
              <div className="bg-white border border-blue-200 rounded-lg p-6 mb-4">
                <div className="flex items-center space-x-3 mb-4">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                    <img 
                      src="/lovable-uploads/f82410b3-beee-42db-a29a-e56e6ab3c3a3.png" 
                      alt="Dra Student" 
                      className="h-6 w-6 object-contain filter brightness-0 invert"
                    />
                  </div>
                  <span className="font-semibold text-gray-900">Dra Student</span>
                </div>
                <div className="space-y-3">
                  <h4 className="font-medium text-gray-900">Hey there, future scholar! 🎓</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    I'm Dra Student, your dedicated academic companion! I'm here to help you crush your studies, whether you're working on:
                  </p>
                  <ul className="text-sm text-gray-600 space-y-1 ml-4">
                    <li>• Writing essays, reports, and thesis projects</li>
                    <li>• Organizing and summarizing lecture notes</li>
                    <li>• Creating effective study schedules</li>
                    <li>• Preparing for exams with practice quizzes</li>
                    <li>• Understanding complex academic concepts</li>
                  </ul>
                  <p className="text-sm text-gray-600">
                    I focus on reliable, academic-quality assistance with proper sourcing. Ready to ace your studies? 💪
                  </p>
                </div>
              </div>
            )}

            {/* Quick Actions for new sessions */}
            {messages.length === 0 && (
              <div className="grid grid-cols-1 gap-3 mb-6">
                <h5 className="text-sm font-medium text-gray-700 mb-2">🚀 Quick Study Actions:</h5>
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="outline"
                    onClick={() => handleQuickAction(action.prompt, action.useCustomAssistant, action.openDirectChat)}
                    className={`text-left justify-start h-auto p-4 transition-all duration-200 ${
                      action.useCustomAssistant
                        ? 'hover:bg-purple-50 hover:border-purple-300 border-purple-200'
                        : 'hover:bg-blue-50 hover:border-blue-300'
                    }`}
                  >
                    <action.icon className={`h-4 w-4 mr-3 ${
                      action.useCustomAssistant ? 'text-purple-600' : 'text-blue-600'
                    }`} />
                    <div className="flex items-center">
                      <span className="text-sm">{action.title}</span>
                      {action.useCustomAssistant && (
                        <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                          Custom AI
                        </span>
                      )}
                    </div>
                  </Button>
                ))}
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-[85%] ${
                  msg.type === 'user'
                    ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg rounded-br-sm'
                    : 'bg-white text-black border border-gray-300 rounded-lg rounded-bl-sm'
                } p-4`}>
                  {msg.type === 'assistant' && (
                    <div className="flex items-center space-x-2 mb-3">
                      <GraduationCap className="h-4 w-4 text-blue-600" />
                      <span className="text-sm font-semibold text-black">Dra Student</span>
                    </div>
                  )}
                  {msg.type === 'assistant' ? (
                    <ConversationMessageRenderer content={msg.content} />
                  ) : (
                    <div className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</div>
                  )}
                  <p className={`text-xs mt-3 pt-2 border-t ${
                    msg.type === 'user' 
                      ? 'text-blue-100 border-blue-400' 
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
                    <GraduationCap className="h-4 w-4 text-blue-600" />
                    <span className="text-sm font-semibold text-black">Dra Student</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                    <span className="text-sm">Researching your question...</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 border-t border-gray-300 bg-white">
            {useThesisAssistant && (
              <div className="mb-2 p-2 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex items-center space-x-2 text-sm text-purple-800">
                  <BookOpen className="h-4 w-4" />
                  <span>Using Custom Thesis Writing Assistant</span>
                </div>
              </div>
            )}
            <div className="flex space-x-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Ask about assignments, study strategies, research help... 📝"
                className="flex-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                disabled={isLoading}
              />
              <Button
                onClick={handleSendMessage}
                disabled={!message.trim() || isLoading}
                size="icon"
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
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

export default AIAssistantStudent;
