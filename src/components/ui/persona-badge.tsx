import React from 'react';
import { Badge } from './badge';
import { cn } from '@/lib/utils';

interface PersonaBadgeProps {
  persona: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

// Persona configurations with emoji and colors
const PERSONA_CONFIG: Record<string, { emoji: string; label: string; color: string }> = {
  dra: { emoji: "🧠", label: "DRA", color: "bg-purple-100 text-purple-800 border-purple-200" },
  developer: { emoji: "💻", label: "Developer", color: "bg-blue-100 text-blue-800 border-blue-200" },
  artist: { emoji: "🎨", label: "Artist", color: "bg-pink-100 text-pink-800 border-pink-200" },
  business: { emoji: "💼", label: "Business", color: "bg-green-100 text-green-800 border-green-200" },
  student: { emoji: "🎓", label: "Student", color: "bg-yellow-100 text-yellow-800 border-yellow-200" },
  analyst: { emoji: "📊", label: "Analyst", color: "bg-orange-100 text-orange-800 border-orange-200" },
  executive: { emoji: "⚡", label: "Executive", color: "bg-red-100 text-red-800 border-red-200" },
  original: { emoji: "🤖", label: "AI", color: "bg-gray-100 text-gray-800 border-gray-200" },
  pidrai: { emoji: "🔮", label: "PIDRAI", color: "bg-indigo-100 text-indigo-800 border-indigo-200" }
};

/**
 * Displays a persona badge with emoji and name
 * Used to identify which AI assistant is responding
 */
export const PersonaBadge: React.FC<PersonaBadgeProps> = ({
  persona,
  className,
  size = 'sm'
}) => {
  const config = PERSONA_CONFIG[persona] || PERSONA_CONFIG.original;
  
  const sizeClasses = {
    sm: "text-xs px-2 py-1",
    md: "text-sm px-3 py-1.5", 
    lg: "text-base px-4 py-2"
  };

  return (
    <Badge 
      variant="outline"
      className={cn(
        "inline-flex items-center space-x-1 font-medium",
        config.color,
        sizeClasses[size],
        className
      )}
    >
      <span>{config.emoji}</span>
      <span>{config.label}</span>
    </Badge>
  );
};

/**
 * Get persona configuration
 */
export const getPersonaConfig = (persona: string) => {
  return PERSONA_CONFIG[persona] || PERSONA_CONFIG.original;
};