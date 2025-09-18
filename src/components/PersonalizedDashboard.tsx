
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bot, Zap, BookOpen, Users, Target, Lightbulb, ArrowRight, Sparkles, Star, Trophy } from 'lucide-react';

interface OnboardingData {
  role: string;
  industry: string;
  useCase: string;
  experience: string;
}

interface PersonalizedDashboardProps {
  userData: OnboardingData;
  onStartJourney: (tab: string) => void;
}

const PersonalizedDashboard = ({ userData, onStartJourney }: PersonalizedDashboardProps) => {
  const getPersonalizedContent = () => {
    const roleLabels: Record<string, string> = {
      marketing_manager: 'Marketing Manager',
      small_business_owner: 'Small Business Owner',
      content_creator: 'Content Creator',
      consultant: 'Consultant',
      startup_founder: 'Startup Founder',
      freelancer: 'Freelancer',
      other: 'Professional'
    };

    const useCaseLabels: Record<string, string> = {
      content_creation: 'Content Creation',
      business_automation: 'Business Automation',
      project_management: 'Project Management',
      data_analysis: 'Data Analysis',
      client_communication: 'Client Communication',
      creative_projects: 'Creative Projects'
    };

    const experienceLabels: Record<string, string> = {
      beginner: 'Beginner',
      intermediate: 'Intermediate',
      advanced: 'Advanced'
    };

    return {
      roleLabel: roleLabels[userData.role] || 'Professional',
      useCaseLabel: useCaseLabels[userData.useCase] || 'General Use',
      experienceLabel: experienceLabels[userData.experience] || 'Beginner'
    };
  };

  const getRecommendedProjects = () => {
    const projectsByUseCase: Record<string, Array<{title: string, description: string, icon: string, gradient: string}>> = {
      content_creation: [
        { title: 'Complete Blog Post Series', description: 'Create a 5-part blog series with SEO optimization, images, and social media posts', icon: '📝', gradient: 'from-blue-500 to-cyan-500' },
        { title: 'Social Media Campaign', description: 'Design a month-long social media campaign with graphics, captions, and scheduling', icon: '📱', gradient: 'from-purple-500 to-pink-500' },
        { title: 'Video Content Package', description: 'Create scripts, thumbnails, and promotional content for YouTube videos', icon: '🎥', gradient: 'from-green-500 to-emerald-500' }
      ],
      business_automation: [
        { title: 'Client Follow-up System', description: 'Automate client communications, follow-ups, and reminder sequences', icon: '🔄', gradient: 'from-orange-500 to-red-500' },
        { title: 'CRM Data Analysis', description: 'Analyze customer data and create actionable insights dashboard', icon: '📊', gradient: 'from-indigo-500 to-purple-500' },
        { title: 'Workflow Optimization', description: 'Map current processes and create automated workflow solutions', icon: '⚙️', gradient: 'from-teal-500 to-blue-500' }
      ],
      project_management: [
        { title: 'Project Planning Template', description: 'Create comprehensive project templates with timelines and resource allocation', icon: '📋', gradient: 'from-yellow-500 to-orange-500' },
        { title: 'Team Coordination Hub', description: 'Build a centralized dashboard for team communication and task tracking', icon: '👥', gradient: 'from-pink-500 to-rose-500' },
        { title: 'Risk Assessment Framework', description: 'Develop automated risk analysis and mitigation strategies', icon: '🛡️', gradient: 'from-gray-600 to-gray-800' }
      ],
      creative_projects: [
        { title: 'Brand Identity Package', description: 'Complete brand design including logo, color palette, and website mockups', icon: '🎨', gradient: 'from-violet-500 to-purple-500' },
        { title: 'Interactive Website', description: 'Build a responsive website with animations and user engagement features', icon: '💻', gradient: 'from-blue-500 to-indigo-500' },
        { title: 'Marketing Materials Suite', description: 'Create business cards, brochures, and digital marketing assets', icon: '📄', gradient: 'from-emerald-500 to-teal-500' }
      ]
    };

    return projectsByUseCase[userData.useCase] || projectsByUseCase.content_creation;
  };

  const getNextSteps = () => {
    const stepsByExperience: Record<string, Array<{title: string, description: string, action: string, tab: string, gradient: string}>> = {
      beginner: [
        { title: 'Take the AI Journey', description: 'Start with our guided AI assistant to learn the basics', action: 'Start Journey', tab: 'assistant', gradient: 'from-green-500 to-emerald-600' },
        { title: 'Learn Prompt Engineering', description: 'Master the art of communicating with AI effectively', action: 'Learn Skills', tab: 'school', gradient: 'from-blue-500 to-cyan-600' },
        { title: 'Try the Orchestrator', description: 'Experience autonomous project execution', action: 'Try Now', tab: '/ai-orchestrator', gradient: 'from-purple-500 to-pink-600' }
      ],
      intermediate: [
        { title: 'Explore the Orchestrator', description: 'Let AI handle complete projects automatically', action: 'Start Project', tab: '/ai-orchestrator', gradient: 'from-purple-500 to-indigo-600' },
        { title: 'Advanced Prompt Techniques', description: 'Learn industry-specific prompting strategies', action: 'Learn More', tab: 'school', gradient: 'from-orange-500 to-red-600' },
        { title: 'Discover AI Tools', description: 'Find specialized tools for your workflow', action: 'Browse Tools', tab: 'directory', gradient: 'from-teal-500 to-blue-600' }
      ],
      advanced: [
        { title: 'Complex Project Orchestration', description: 'Tackle multi-step business automation projects', action: 'Start Building', tab: '/ai-orchestrator', gradient: 'from-gray-700 to-black' },
        { title: 'Custom AI Workflows', description: 'Build specialized workflows for your industry', action: 'Create Workflow', tab: '/ai-orchestrator', gradient: 'from-indigo-600 to-purple-700' },
        { title: 'Share Your Expertise', description: 'Help others learn from your AI journey', action: 'Contribute', tab: 'school', gradient: 'from-emerald-600 to-teal-700' }
      ]
    };

    return stepsByExperience[userData.experience] || stepsByExperience.beginner;
  };

  const { roleLabel, useCaseLabel, experienceLabel } = getPersonalizedContent();
  const recommendedProjects = getRecommendedProjects();
  const nextSteps = getNextSteps();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12">
      {/* Welcome Section */}
      <Card className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 border-0 shadow-2xl overflow-hidden relative animate-fade-in">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/10 to-purple-500/10"></div>
        <CardHeader className="relative z-10">
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg">
                  <Sparkles className="h-6 w-6 text-white animate-pulse" />
                </div>
                <CardTitle className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-blue-800 bg-clip-text text-transparent">
                  Welcome to Your Personalized AI Journey! 🎉
                </CardTitle>
              </div>
              <CardDescription className="text-lg text-gray-700 max-w-2xl leading-relaxed">
                We've customized your experience for a {roleLabel} focused on {useCaseLabel.toLowerCase()}. 
                Your AI transformation starts here with tools tailored specifically for your needs.
              </CardDescription>
            </div>
            <div className="flex flex-col gap-3">
              <Badge variant="secondary" className="bg-gradient-to-r from-blue-100 to-blue-200 text-blue-800 px-4 py-2 text-sm font-semibold rounded-full shadow-lg">
                {roleLabel}
              </Badge>
              <Badge variant="secondary" className="bg-gradient-to-r from-green-100 to-emerald-200 text-green-800 px-4 py-2 text-sm font-semibold rounded-full shadow-lg">
                {experienceLabel}
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Next Steps */}
      <div className="animate-fade-in animation-delay-500">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-800 bg-clip-text text-transparent mb-4">Your Next Steps</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">Choose your path and let AI accelerate your journey to success</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {nextSteps.map((step, index) => (
            <Card key={index} className="hover:shadow-2xl transition-all duration-500 cursor-pointer group bg-white border-0 shadow-xl overflow-hidden animate-fade-in" style={{animationDelay: `${600 + index * 200}ms`}}>
              <div className={`h-2 bg-gradient-to-r ${step.gradient}`}></div>
              <CardHeader className="pb-4">
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${step.gradient} rounded-2xl flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                    {index + 1}
                  </div>
                  <CardTitle className="text-xl group-hover:text-blue-600 transition-colors duration-300">{step.title}</CardTitle>
                </div>
                <CardDescription className="text-gray-600 leading-relaxed">
                  {step.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => onStartJourney(step.tab)}
                  className={`w-full bg-gradient-to-r ${step.gradient} hover:shadow-lg group-hover:scale-105 transition-all duration-300 text-white py-3 rounded-xl font-semibold`}
                >
                  {step.action}
                  <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-1 transition-transform duration-300" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Recommended Projects */}
      <div className="animate-fade-in animation-delay-1000">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-purple-800 bg-clip-text text-transparent mb-4">Projects Tailored for You</h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">Ready-to-start projects designed specifically for your role and industry</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {recommendedProjects.map((project, index) => (
            <Card key={index} className="hover:shadow-2xl transition-all duration-500 cursor-pointer group bg-white border-0 shadow-xl overflow-hidden animate-fade-in" style={{animationDelay: `${1200 + index * 200}ms`}}>
              <CardHeader className="pb-4">
                <div className="flex items-start gap-4">
                  <div className={`w-16 h-16 bg-gradient-to-br ${project.gradient} rounded-3xl flex items-center justify-center text-2xl shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-all duration-300`}>
                    {project.icon}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-xl mb-3 group-hover:text-blue-600 transition-colors duration-300">{project.title}</CardTitle>
                    <CardDescription className="text-gray-600 leading-relaxed">
                      {project.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={() => onStartJourney('/ai-orchestrator')}
                  variant="outline"
                  className="w-full group-hover:bg-gradient-to-r group-hover:from-blue-50 group-hover:to-purple-50 group-hover:border-blue-400 transition-all duration-300 py-3 rounded-xl font-semibold"
                >
                  Start This Project
                  <Bot className="ml-2 h-5 w-5 group-hover:scale-110 transition-transform duration-300" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Quick Access Tools */}
      <div className="animate-fade-in animation-delay-1500">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-green-800 bg-clip-text text-transparent mb-4">Your AI Toolkit</h2>
          <p className="text-lg text-gray-600">Quick access to all your AI-powered tools and features</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <Card className="text-center hover:shadow-xl transition-all duration-500 cursor-pointer group bg-white border-0 shadow-lg overflow-hidden animate-scale-in" style={{animationDelay: '1700ms'}} onClick={() => onStartJourney('/ai-orchestrator')}>
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-3xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-lg">
                <Bot className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-blue-600 transition-colors duration-300">Orchestrator</h3>
              <p className="text-sm text-gray-600">Complete Projects</p>
            </CardContent>
          </Card>
          
          <Card className="text-center hover:shadow-xl transition-all duration-500 cursor-pointer group bg-white border-0 shadow-lg overflow-hidden animate-scale-in" style={{animationDelay: '1900ms'}} onClick={() => onStartJourney('assistant')}>
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-lg">
                <Zap className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-green-600 transition-colors duration-300">AI Assistant</h3>
              <p className="text-sm text-gray-600">Get Quick Help</p>
            </CardContent>
          </Card>
          
          <Card className="text-center hover:shadow-xl transition-all duration-500 cursor-pointer group bg-white border-0 shadow-lg overflow-hidden animate-scale-in" style={{animationDelay: '2100ms'}} onClick={() => onStartJourney('school')}>
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-600 rounded-3xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-lg">
                <BookOpen className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-purple-600 transition-colors duration-300">Learning</h3>
              <p className="text-sm text-gray-600">Master AI Skills</p>
            </CardContent>
          </Card>
          
          <Card className="text-center hover:shadow-xl transition-all duration-500 cursor-pointer group bg-white border-0 shadow-lg overflow-hidden animate-scale-in" style={{animationDelay: '2300ms'}} onClick={() => onStartJourney('directory')}>
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-red-600 rounded-3xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-lg">
                <Target className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 text-lg mb-2 group-hover:text-orange-600 transition-colors duration-300">AI Tools</h3>
              <p className="text-sm text-gray-600">Explore Options</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default PersonalizedDashboard;
