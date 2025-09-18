
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, Users, Search, Edit, BookOpen, Calendar, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/AuthContext';
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import SubscriptionGate from '@/components/SubscriptionGate';
import LoadingScreen from '@/components/ui/LoadingScreen';

const DraStudentWorkspace = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { loading: subscriptionLoading, hasAccess, subscription_tier, checkSubscription } = useSubscriptionContext();

  const assistants = [
    {
      id: 'research-assistant',
      title: 'Research Assistant',
      icon: Search,
      description: 'Find credible sources and gather information',
      iconBg: 'bg-blue-600'
    },
    {
      id: 'writing-coach',
      title: 'Writing Coach',
      icon: Edit,
      description: 'Structure essays and improve writing',
      iconBg: 'bg-purple-600'
    },
    {
      id: 'problem-solver',
      title: 'Problem Solver',
      icon: BookOpen,
      description: 'Work through complex problems step-by-step',
      iconBg: 'bg-green-600'
    },
    {
      id: 'study-planner',
      title: 'Study Planner',
      icon: Calendar,
      description: 'Create effective study schedules',
      iconBg: 'bg-orange-600'
    }
  ];

  const continueWork = [
    {
      title: 'History Research Paper',
      assistant: 'Research Assistant',
      assistantId: 'research-assistant',
      time: '1 hour ago'
    },
    {
      title: 'English Essay Draft',
      assistant: 'Writing Coach',
      assistantId: 'writing-coach',
      time: '3 hours ago'
    },
    {
      title: 'Calculus Study Plan',
      assistant: 'Study Planner',
      assistantId: 'study-planner',
      time: 'Yesterday'
    }
  ];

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
    <div className="min-h-screen flex bg-gray-900">
      {/* Left Sidebar */}
      <div className="w-16 bg-gray-800 flex flex-col items-center py-4 space-y-3">
        {/* Chat Icon - First */}
        <Button variant="ghost" size="icon" onClick={() => navigate('/')} className="w-10 h-10 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-400 hover:text-gray-300 transition-all duration-200">
          <MessageCircle className="h-5 w-5" />
        </Button>

        {/* Workspaces Icon - Active */}
        <Button variant="ghost" size="icon" onClick={() => navigate('/agents')} className="w-10 h-10 rounded-lg bg-green-600 hover:bg-green-700 text-white transition-all duration-200">
          <Users className="h-5 w-5" />
        </Button>

        <div className="flex-1"></div>

        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center">
          <span className="text-white font-semibold text-sm">S</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => navigate('/agents')}
              className="w-10 h-10 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-400 hover:text-gray-300 transition-all duration-200"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              🎓 Student Workspace
            </h1>
          </div>
          <p className="text-gray-400">Your focused environment for research, writing, and academic success</p>
        </div>

        {/* Assistants Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {assistants.map((assistant) => (
            <div
              key={assistant.id}
              className="bg-gray-800 border border-gray-700 rounded-xl p-6 hover:bg-gray-750 transition-all duration-200 cursor-pointer"
              onClick={() => navigate(`/dra-workspace/student/${assistant.id}`)}
            >
              <div className={`w-12 h-12 ${assistant.iconBg} rounded-xl flex items-center justify-center mb-4`}>
                <assistant.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">{assistant.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{assistant.description}</p>
            </div>
          ))}
        </div>

        {/* Continue Your Work */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-6">Continue Your Work</h2>
          <div className="space-y-4">
            {continueWork.map((work, index) => (
              <div 
                key={index} 
                className="bg-gray-800 border border-gray-700 rounded-xl p-6 flex items-center justify-between hover:bg-gray-750 transition-all duration-200 cursor-pointer"
                onClick={() => navigate(`/dra-workspace/student/${work.assistantId}`)}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-green-600 rounded-lg flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-white font-medium">{work.title}</h3>
                    <p className="text-gray-400 text-sm">{work.assistant} • {work.time}</p>
                  </div>
                </div>
                <Button 
                  className="bg-green-600 hover:bg-green-700 text-white"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/dra-workspace/student/${work.assistantId}`);
                  }}
                >
                  Continue
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DraStudentWorkspace;
