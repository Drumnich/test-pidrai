
import React from 'react';

export default function LoadingScreen({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-gray-900 via-purple-900/20 to-gray-900">
      <div className="flex flex-col items-center p-8 card-cosmic animate-float-up">
        <div className="mb-6">
          <img
            src="/lovable-uploads/f82410b3-beee-42db-a29a-e56e6ab3c3a3.png"
            alt="Dra Logo"
            className="h-16 w-16 object-contain drop-shadow-lg animate-glow-pulse"
          />
        </div>
        
        <div className="mb-6">
          <div className="relative">
            <svg 
              className="animate-spin h-10 w-10 text-purple-400" 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24"
            >
              <circle 
                className="opacity-25" 
                cx="12" 
                cy="12" 
                r="10" 
                stroke="currentColor" 
                strokeWidth="4"
              />
              <path 
                className="opacity-75" 
                fill="currentColor" 
                d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
              />
            </svg>
            <div className="absolute inset-0 rounded-full bg-purple-500/20 animate-ping" />
          </div>
        </div>
        
        <div className="text-center space-y-2">
          <div className="text-xl font-semibold text-white">{message}</div>
          <div className="text-sm text-gray-300">Please wait while we load your experience...</div>
        </div>
        
        {/* Cosmic background elements */}
        <div className="absolute top-4 left-4 w-2 h-2 bg-purple-400 rounded-full animate-pulse" />
        <div className="absolute top-8 right-6 w-1 h-1 bg-blue-400 rounded-full animate-pulse animation-delay-400" />
        <div className="absolute bottom-6 left-8 w-1.5 h-1.5 bg-purple-300 rounded-full animate-pulse animation-delay-800" />
        <div className="absolute bottom-4 right-4 w-1 h-1 bg-blue-300 rounded-full animate-pulse animation-delay-600" />
      </div>
    </div>
  );
}
