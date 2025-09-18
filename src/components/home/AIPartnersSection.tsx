import React from 'react';
import { Sparkles, MessageCircle, Image, Video, Music, Code, Search, FileText } from "lucide-react";

const aiPartners = [
  { name: 'ChatGPT', icon: MessageCircle, description: 'Advanced conversational AI for text generation and Q&A' },
  { name: 'DALL·E', icon: Image, description: 'AI-powered image generation from text descriptions' },
  { name: 'Midjourney', icon: Sparkles, description: 'Creative AI for stunning artwork and illustrations' },
  { name: 'RunwayML', icon: Video, description: 'AI video editing and generation platform' },
  { name: 'Whisper', icon: Music, description: 'Advanced speech-to-text transcription' },
  { name: 'GitHub Copilot', icon: Code, description: 'AI coding assistant for developers' },
  { name: 'Perplexity', icon: Search, description: 'AI-powered search and research assistant' },
  { name: 'Claude', icon: FileText, description: 'Advanced AI for analysis and content creation' },
];

const AIPartnersSection: React.FC = () => {

  return (
    <section className="py-16 lg:py-24 relative" data-tour-id="ai-partners">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16 animate-fade-in">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-gray-800 to-purple-600 rounded-3xl mb-6 shadow-xl pulse">
            <Sparkles className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-cosmic mb-6">
            Our AI Partners
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto leading-relaxed">
            We integrate with the world's leading AI technologies to provide you with the most powerful and comprehensive AI experience.
          </p>
        </div>
        
        {/* AI Partners Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {aiPartners.map((partner, idx) => (
            <div
              key={partner.name}
              className="group card-cosmic p-6 animate-fade-in hover-scale"
              style={{ animationDelay: `${idx * 100}ms` }}
            >
              <div className="flex items-center justify-center w-12 h-12 bg-gradient-to-br from-gray-800 to-purple-600 rounded-xl mb-4 group-hover:pulse transition-all duration-300 shadow-lg">
                <partner.icon className="h-6 w-6 text-white" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2 group-hover:text-purple-400 transition-colors">
                {partner.name}
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                {partner.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AIPartnersSection;