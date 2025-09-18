import React from 'react';
import { Bot, MessageCircle, Image, Code } from "lucide-react";

interface AssistantCardProps {
  title: string;
  subtitle: string;
  description: string;
  logoSrc: string;
  logoAlt: string;
  integrationTitle: string;
  integrationIcon: React.ComponentType<any>;
  iconColor: string;
  children: React.ReactNode;
  dataTourId?: string;
}

const AssistantCard: React.FC<AssistantCardProps> = ({
  title,
  subtitle,
  description,
  logoSrc,
  logoAlt,
  integrationTitle,
  integrationIcon: IntegrationIcon,
  iconColor,
  children,
  dataTourId
}) => {
  return (
    <div 
      className="group relative overflow-hidden rounded-3xl bg-gradient-to-br from-gray-900/90 via-gray-800/80 to-gray-900/90 backdrop-blur-xl border border-white/10 shadow-2xl hover:shadow-purple-500/25 transition-all duration-500 hover:-translate-y-2 hover:scale-[1.02] animate-fade-in" 
      data-tour-id={dataTourId}
      style={{ animationDelay: dataTourId === 'dra-assistant' ? '100ms' : '300ms' }}
    >
      {/* Floating background elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 via-transparent to-cyan-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br from-purple-500/10 to-cyan-500/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700" />
      <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 rounded-full blur-3xl group-hover:scale-110 transition-transform duration-700" />
      
      <div className="relative p-10">
        {/* Enhanced Header */}
        <div className="flex items-start gap-6 mb-8">
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-500/30 to-cyan-500/30 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <div className="relative w-20 h-20 bg-gradient-to-br from-gray-800 to-gray-700 rounded-2xl p-3 shadow-xl group-hover:shadow-purple-500/20 transition-shadow duration-500">
              <img
                src={logoSrc}
                alt={logoAlt}
                className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
              />
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2 group-hover:from-purple-200 group-hover:to-cyan-200 transition-all duration-500">
              {title}
            </h3>
            <p className={`${iconColor} font-semibold text-lg tracking-wide`}>{subtitle}</p>
          </div>
        </div>

        <p className="text-gray-300 mb-8 text-lg leading-relaxed group-hover:text-gray-200 transition-colors duration-300">
          {description}
        </p>

        {/* Enhanced Integration Example */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-800/50 to-gray-900/50 backdrop-blur-sm p-6 border border-white/10 group-hover:border-purple-400/30 transition-all duration-500">
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-cyan-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          <h4 className={`${iconColor} font-semibold mb-6 flex items-center gap-3 text-lg relative z-10`}>
            <div className="p-2 bg-gray-700/50 rounded-lg group-hover:bg-purple-600/20 transition-colors duration-300">
              <IntegrationIcon className="w-5 h-5" />
            </div>
            {integrationTitle}
          </h4>
          <div className="relative z-10">
            {children}
          </div>
        </div>

        {/* Hover glow effect */}
        <div className="absolute inset-0 rounded-3xl bg-gradient-to-r from-purple-500/10 via-transparent to-cyan-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
      </div>
    </div>
  );
};

const AssistantsSection: React.FC = () => {
  return (
    <section className="py-24 lg:py-32 relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gradient-to-br from-purple-500/10 to-transparent rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Enhanced Section Header */}
        <div className="text-center mb-20 animate-fade-in">
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            Choose Your AI Assistant
          </h2>
          <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Select the perfect AI companion designed to <span className="text-purple-400 font-semibold">accelerate your success</span> and transform how you work
          </p>
        </div>

        {/* Enhanced AI Assistant Cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-16">
          {/* Pidra AI Assistant Card */}
          <AssistantCard
            title="Pidra AI Assistant"
            subtitle="Personal AI Guide"
            description="Your personal AI guide powered by ChatGPT-4. Get intelligent conversations, personalized recommendations, and expert guidance tailored to your unique journey."
            logoSrc="/lovable-uploads/d84c517e-7623-439d-ae42-ffc741e015da.png"
            logoAlt="Pidra AI Logo"
            integrationTitle="ChatGPT-4 Integration"
            integrationIcon={MessageCircle}
            iconColor="text-purple-400"
            dataTourId="dra-assistant"
          >
            <div className="space-y-5">
              <div className="bg-gradient-to-r from-gray-800/60 to-gray-700/60 rounded-xl p-5 border border-white/10 backdrop-blur-sm hover:border-purple-400/30 transition-all duration-300">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-gray-600 to-gray-700 rounded-full flex items-center justify-center text-sm font-semibold text-white shadow-lg">You</div>
                  <p className="text-gray-200 flex-1 leading-relaxed">"Help me create a marketing strategy for my startup"</p>
                </div>
              </div>
              <div className="bg-gradient-to-r from-purple-900/60 to-purple-800/60 rounded-xl p-5 border border-purple-400/30 backdrop-blur-sm relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent" />
                <div className="relative flex items-start gap-4">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-purple-700 rounded-full p-1.5 shadow-lg">
                    <img
                      src="/lovable-uploads/d84c517e-7623-439d-ae42-ffc741e015da.png"
                      alt="Pidra AI"
                      className="w-full h-full rounded-full object-contain"
                    />
                  </div>
                  <p className="text-gray-200 flex-1 leading-relaxed">"I'll help you create a comprehensive marketing strategy. Let's start by analyzing your target audience, competitive landscape, and unique value proposition..."</p>
                </div>
              </div>
            </div>
          </AssistantCard>

          {/* Pidra Orchestrator Card */}
          <AssistantCard
            title="Pidra Orchestrator"
            subtitle="AI Project Manager"
            description="Advanced AI project orchestration using GPT-4 + DALL-E integration. Automate complex workflows, generate visual content, and manage projects with AI precision."
            logoSrc="/lovable-uploads/d2b137f4-7c1d-4af4-95a1-7310bb0af056.png"
            logoAlt="Pidra Orchestrator Logo"
            integrationTitle="Multi-AI Workflow"
            integrationIcon={Bot}
            iconColor="text-cyan-400"
            dataTourId="pi-orchestrator"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between bg-gradient-to-r from-gray-800/60 to-gray-700/60 rounded-xl p-4 border border-white/10 backdrop-blur-sm hover:border-green-400/30 transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-green-500/20 rounded-lg border border-green-400/30">
                    <MessageCircle className="w-5 h-5 text-green-400" />
                  </div>
                  <span className="font-medium text-gray-200">GPT-4: Content Strategy</span>
                </div>
                <span className="text-xs bg-green-500/20 text-green-400 px-3 py-1.5 rounded-full font-semibold border border-green-400/30 shadow-lg">Complete</span>
              </div>
              <div className="flex items-center justify-between bg-gradient-to-r from-gray-800/60 to-gray-700/60 rounded-xl p-4 border border-white/10 backdrop-blur-sm hover:border-blue-400/30 transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-blue-500/20 rounded-lg border border-blue-400/30">
                    <Image className="w-5 h-5 text-blue-400" />
                  </div>
                  <span className="font-medium text-gray-200">DALL-E: Visual Assets</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-20 bg-gray-700 rounded-full h-2.5 overflow-hidden">
                    <div className="bg-gradient-to-r from-blue-500 to-blue-400 h-full rounded-full animate-pulse" style={{ width: '75%' }}></div>
                  </div>
                  <span className="text-sm text-blue-400 font-semibold">75%</span>
                </div>
              </div>
              <div className="flex items-center justify-between bg-gradient-to-r from-gray-800/60 to-gray-700/60 rounded-xl p-4 border border-white/10 backdrop-blur-sm hover:border-gray-400/30 transition-all duration-300">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-gray-500/20 rounded-lg border border-gray-400/30">
                    <Code className="w-5 h-5 text-gray-400" />
                  </div>
                  <span className="font-medium text-gray-200">Code Generation</span>
                </div>
                <span className="text-xs bg-gray-700/80 text-gray-400 px-3 py-1.5 rounded-full font-semibold border border-gray-500/30">Queued</span>
              </div>
            </div>
          </AssistantCard>
        </div>
      </div>
    </section>
  );
};

export default AssistantsSection;