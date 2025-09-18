
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import NavigationSidebar from '@/components/NavigationSidebar';

const DraInterface = () => {
  const navigate = useNavigate();


  return (
    <div className="min-h-screen flex bg-gray-900">
      {/* Left Sidebar */}
      <NavigationSidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-700">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center">
                <span className="text-white font-semibold">E</span>
              </div>
              <div>
                <h1 className="text-xl font-semibold text-white">Business Executive Assistant</h1>
                <p className="text-gray-400 text-sm">Strategic insights and executive support tailored for leadership decisions</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <div className="flex items-center space-x-2 bg-purple-600/20 px-3 py-1.5 rounded-lg border border-purple-600/30">
                <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                <span className="text-white text-sm font-medium">GPT-4 Turbo</span>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-8">
          {/* Center Icon */}
          <div className="w-16 h-16 bg-purple-600 rounded-2xl flex items-center justify-center mb-6">
            <div className="w-6 h-6 bg-white rounded-md flex items-center justify-center">
              <div className="w-3 h-3 bg-purple-600 rounded-sm"></div>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-semibold text-white mb-3 text-center">
            Ready to assist with executive decisions
          </h2>

          {/* Subtitle */}
          <p className="text-gray-400 text-base text-center mb-8 max-w-xl">
            Ask me about strategic planning, market analysis, financial insights, or leadership guidance.
          </p>

          {/* Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 max-w-3xl w-full">
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 hover:bg-gray-750 transition-all duration-200">
              <div className="flex items-center space-x-3 mb-2">
                <div className="h-5 w-5 text-purple-400 flex items-center justify-center">
                  <span className="text-sm">📊</span>
                </div>
                <h3 className="text-white font-medium">Market Analysis</h3>
              </div>
              <p className="text-gray-400 text-sm">Industry trends & insights</p>
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 hover:bg-gray-750 transition-all duration-200">
              <div className="flex items-center space-x-3 mb-2">
                <div className="h-5 w-5 text-purple-400 flex items-center justify-center">
                  <span className="text-sm">📈</span>
                </div>
                <h3 className="text-white font-medium">Strategic Planning</h3>
              </div>
              <p className="text-gray-400 text-sm">Business strategy & roadmaps</p>
            </div>

            <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 hover:bg-gray-750 transition-all duration-200">
              <div className="flex items-center space-x-3 mb-2">
                <Users className="h-5 w-5 text-purple-400" />
                <h3 className="text-white font-medium">Leadership Advice</h3>
              </div>
              <p className="text-gray-400 text-sm">Team management & guidance</p>
            </div>
          </div>

          {/* Input Area */}
          <div className="w-full max-w-3xl">
            <div className="bg-gray-800 border border-gray-700 rounded-xl p-4">
              <div className="flex items-center space-x-3">
                <Input
                  type="text"
                  placeholder="Ask me about strategic decisions, market analysis, or leadership guidance..."
                  className="flex-1 bg-transparent border-0 text-white placeholder-gray-400 focus:ring-0 focus:outline-none"
                />
                <Button
                  size="icon"
                  className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg w-8 h-8"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-700">
                <div className="flex items-center space-x-4 text-gray-400 text-sm">
                  <span className="flex items-center space-x-1">
                    <span>📎</span>
                    <span>Attach file</span>
                  </span>
                  <span className="flex items-center space-x-1">
                    <span>🎤</span>
                    <span>Voice input</span>
                  </span>
                </div>
                <span className="text-gray-400 text-sm">GPT-4 Turbo • Executive Mode</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DraInterface;
