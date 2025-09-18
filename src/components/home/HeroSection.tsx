import React from 'react';
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import DesignerAnimation from '@/components/DesignerAnimation';
import { useOnboarding } from '@/contexts/OnboardingContext';

const HeroSection: React.FC = () => {
  const { startTutorial, openDemo, completed } = useOnboarding();

  return (
    <section className="relative py-20 lg:py-32 overflow-hidden" data-tour-id="hero-start">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Text content */}
          <div className="text-center lg:text-left animate-fade-in">
            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-cosmic mb-6 tracking-tight">
              AI at Your Fingertips.
            </h1>
            <p className="text-lg md:text-xl text-gray-300 max-w-3xl leading-relaxed animate-fade-in">
              Discover, learn, and master AI tools regardless of your background. 
              Start building your AI-powered future today with Dra and Pi.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start mt-12 animate-fade-in">
              <Button
                data-tour-id="start-journey"
                onClick={startTutorial}
                size="lg"
                className="btn-cosmic text-lg px-8 py-4 hover-scale"
              >
                Start Your AI Journey
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button
                data-tour-id="see-how"
                onClick={openDemo}
                variant="outline"
                size="lg"
                className="glass-purple border-purple-500/50 text-white hover:bg-purple-500/20 px-8 py-4 text-lg font-semibold rounded-xl transition-all duration-300 hover-scale"
              >
                <Play className="mr-2 h-5 w-5" />
                See How It Works
              </Button>
            </div>
            {!completed && (
              <div className="mt-3 text-xs text-gray-400 text-center lg:text-left">
                First time here? Click "Start Your AI Journey" for a 60-second tour.
              </div>
            )}
          </div>
          {/* Right side - Designer Animation */}
          <div className="flex justify-center lg:justify-end animate-fade-in">
            <div className="relative">
              <div className="absolute inset-0 bg-purple-500/20 rounded-full blur-3xl pulse"></div>
              <DesignerAnimation 
                width="100%" 
                height={500} 
                className="max-w-lg w-full relative z-10"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;