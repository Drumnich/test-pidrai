import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Bot, Brain, Sparkles, Zap } from "lucide-react";
import { useSubscriptionContext } from '@/contexts/SubscriptionContext';
import { 
  FeaturesHeader, 
  StatsGrid, 
  CTAButtons, 
  FeaturesGrid, 
  SectionHeader 
} from '@/components/features';
import { AI_FEATURES, AI_STATS } from '@/data/aiFeatures';
import PageMeta from '@/ui/PageMeta';

const AIFeatures = () => {
  const navigate = useNavigate();
  const { hasAccess } = useSubscriptionContext();

  // Update features with dynamic paths based on access
  const features = AI_FEATURES.map(feature => ({
    ...feature,
    path: feature.title === "Pidra Orchestrator" 
      ? (hasAccess('orchestrator') ? "/ai-orchestrator" : "/subscriptions")
      : feature.path
  }));

  const handleStartJourney = () => {
    if (hasAccess('orchestrator')) {
      navigate('/ai-orchestrator');
    } else {
      navigate('/subscriptions');
    }
  };

  return (
    <>
      <PageMeta 
        title="AI Features & Capabilities - Pidrai"
        description="Discover how our AI assistants integrate with the world's most powerful AI tools to transform your workflow. From creative projects to complex analysis."
      />
      <div className="min-h-screen bg-gradient-to-b from-gray-900 via-purple-900/20 to-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Header Section */}
          <FeaturesHeader 
            title="AI Features & Capabilities"
            subtitle="Discover how our AI assistants integrate with the world's most powerful AI tools to transform your workflow. From creative projects to complex analysis, unlock capabilities you never thought possible."
            badge={{
              icon: Zap,
              text: "Powered by Leading AI Technologies"
            }}
          />

          {/* Stats Section */}
          <StatsGrid stats={AI_STATS} />

          {/* CTA Buttons */}
          <CTAButtons 
            primaryAction={{
              label: "Start Your AI Journey",
              icon: Sparkles,
              onClick: handleStartJourney
            }}
            secondaryAction={{
              label: "Explore AI Directory",
              onClick: () => navigate('/ai-tools-directory')
            }}
          />

          {/* AI Assistants Section */}
          <SectionHeader 
            badge={{
              icon: Bot,
              text: "Meet Your AI Companions"
            }}
            title="AI Assistants"
            subtitle="Specialized AI companions designed for every stage of your journey. From personal guidance to complex project management."
          />

          {/* Features Grid */}
          <FeaturesGrid 
            features={features}
            onNavigate={navigate}
          />

          {/* Bottom CTA */}
          <div className="text-center mt-16 animate-fade-in">
            <Button 
              onClick={handleStartJourney}
              size="lg"
              className="btn-cosmic text-lg px-12 py-4 hover-scale"
            >
              Get Started with AI
              <Brain className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AIFeatures;