import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { MessageCircle, Users, Code2, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';


const NavigationSidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const navigationItems = [
    {
      icon: MessageCircle,
      route: '/',
      onClick: () => navigate('/'),
      label: 'Chat'
    },
    {
      icon: Users,
      route: '/agents',
      onClick: () => navigate('/agents'),
      label: 'Workspaces'
    },
    {
      icon: Code2,
      route: '/coding-studio',
      onClick: () => navigate('/coding-studio'),
      label: 'Coding'
    },
    {
      icon: Music,
      route: '/music-studio',
      onClick: () => navigate('/music-studio'),
      label: 'Music Studio'
    }
  ];

  const isActiveRoute = (route: string) => {
    return location.pathname === route;
  };

  const getButtonClassName = (route: string) => {
    if (isActiveRoute(route)) {
      if (route === '/') {
        return "w-10 h-10 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-all duration-200";
      } else if (route === '/coding-studio') {
        return "w-10 h-10 rounded-lg bg-[#0D4294] hover:bg-[#0B397E] active:bg-[#0A3471] text-white transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4294]";
      } else if (route === '/agents') {
        return "w-10 h-10 rounded-lg bg-purple-600 hover:bg-purple-700 text-white transition-all duration-200";
      } else if (route === '/music-studio') {
        return "w-10 h-10 rounded-lg bg-green-600 hover:bg-green-700 text-white transition-all duration-200";
      } else if (route === '/dra/coding') {
        return "w-10 h-10 rounded-lg bg-[#0D4294] hover:bg-[#0B397E] active:bg-[#0A3471] text-white transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D4294]";
      }
    }
    return "w-10 h-10 rounded-lg bg-gray-700 hover:bg-gray-600 text-gray-400 hover:text-gray-300 transition-all duration-200";
  };
  return (
    <div className="w-16 bg-gray-950 border-r border-gray-700 flex flex-col items-center py-4 space-y-3">
      {navigationItems.map((item) => (
        <Button
          key={item.route}
          variant="ghost"
          size="icon"
          onClick={item.onClick}
          className={getButtonClassName(item.route)}
          title={item.label}
        >
          <item.icon className="h-5 w-5" />
        </Button>
      ))}


      {/* Spacer */}
      <div className="flex-1"></div>

      {/* Profile Avatar */}
      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
        <span className="text-white font-semibold text-sm">D</span>
      </div>
    </div>
  );
};

export default NavigationSidebar;