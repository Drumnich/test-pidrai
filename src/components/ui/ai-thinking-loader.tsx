import React from 'react';
import { cn } from '@/lib/utils';

interface AIThinkingLoaderProps {
  variant?: 'inline' | 'full';
  className?: string;
  size?: number | string;
}

const AIThinkingLoader: React.FC<AIThinkingLoaderProps> = ({ 
  variant = 'inline', 
  className,
  size = 300
}) => {
  if (variant === 'full') {
    return (
      <div className={cn("relative mx-auto", className)} style={{ width: size, height: size }}>
        <svg 
          xmlns="http://www.w3.org/2000/svg"
          width="100%" 
          height="100%" 
          viewBox="0 0 640 640"
          role="img" 
          aria-label="AI is thinking"
        >
          <defs>
            {/* Background gradient */}
            <radialGradient id="bg" cx="50%" cy="50%" r="65%">
              <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.15"/>
              <stop offset="70%" stopColor="hsl(var(--background))" stopOpacity="0.8"/>
              <stop offset="100%" stopColor="hsl(var(--background))"/>
            </radialGradient>

            {/* Ring glow filter */}
            <filter id="ringGlow">
              <feGaussianBlur stdDeviation="2"/>
            </filter>

            {/* Logo halo filter */}
            <filter id="logoHalo">
              <feGaussianBlur in="SourceAlpha" stdDeviation="6" result="b"/>
              <feFlood floodColor="hsl(var(--primary))" result="c"/>
              <feComposite in="c" in2="b" operator="in" result="g"/>
              <feMerge>
                <feMergeNode in="g"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
          </defs>

          {/* Background */}
          <rect width="100%" height="100%" fill="url(#bg)"/>

          {/* Dim center for contrast */}
          <circle cx="320" cy="320" r="240" fill="hsl(var(--background))" opacity="0.3"/>

          {/* Orbit ring + glow */}
          <g opacity="0.85">
            <circle 
              cx="320" 
              cy="320" 
              r="225" 
              fill="none"
              stroke="hsl(var(--primary))" 
              strokeOpacity="0.35" 
              strokeWidth="2"
            />
            <circle 
              cx="320" 
              cy="320" 
              r="225" 
              fill="none"
              stroke="hsl(var(--primary))" 
              strokeOpacity="0.25" 
              strokeWidth="8"
              filter="url(#ringGlow)"
            />
          </g>

          {/* Logo */}
          <image 
            x="320" 
            y="320"
            width="380" 
            height="380"
            href="/pidra-logo.png"
            transform="translate(-190,-190)"
            filter="url(#logoHalo)" 
          />

          {/* Orbiting particles */}
          <g transform="translate(320,320)">
            <g>
              <animateTransform 
                attributeName="transform" 
                type="rotate"
                from="0" 
                to="360" 
                dur="12s" 
                repeatCount="indefinite"
              />
              
              {/* 10 dots spaced around the ring */}
              {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((rotation, index) => (
                <g key={rotation} transform={`rotate(${rotation}) translate(225,0)`}>
                  <circle 
                    r="6" 
                    fill="hsl(var(--primary))" 
                    opacity="0.75"
                  >
                    <animate 
                      attributeName="r" 
                      values="5;8;5" 
                      dur="1.1s" 
                      begin={`${index * 0.09}s`} 
                      repeatCount="indefinite"
                    />
                    <animate 
                      attributeName="opacity" 
                      values="0.6;1;0.6" 
                      dur="1.1s" 
                      begin={`${index * 0.09}s`} 
                      repeatCount="indefinite"
                    />
                  </circle>
                </g>
              ))}
            </g>
          </g>
        </svg>
      </div>
    );
  }

  // Inline variant - smaller SVG animation
  return (
    <span className={cn("ai-thinking-inline inline-flex items-center gap-2 font-semibold tracking-wide text-violet-300 text-sm", className)} role="status" aria-live="polite">
      <div className="relative w-6 h-6 min-w-6">
        <svg 
          xmlns="http://www.w3.org/2000/svg"
          width="100%" 
          height="100%" 
          viewBox="0 0 640 640"
          role="img" 
          aria-label="AI is thinking"
        >
          <defs>
            <filter id="inlineGlow">
              <feGaussianBlur stdDeviation="1"/>
            </filter>
          </defs>

          {/* Orbit ring */}
          <circle 
            cx="320" 
            cy="320" 
            r="280" 
            fill="none"
            stroke="hsl(var(--primary))" 
            strokeOpacity="0.4" 
            strokeWidth="8"
            filter="url(#inlineGlow)"
          />

          {/* Orbiting particles */}
          <g transform="translate(320,320)">
            <g>
              <animateTransform 
                attributeName="transform" 
                type="rotate"
                from="0" 
                to="360" 
                dur="8s" 
                repeatCount="indefinite"
              />
              
              {[0, 120, 240].map((rotation, index) => (
                <g key={rotation} transform={`rotate(${rotation}) translate(280,0)`}>
                  <circle 
                    r="20" 
                    fill="hsl(var(--primary))" 
                    opacity="0.8"
                  >
                    <animate 
                      attributeName="r" 
                      values="15;25;15" 
                      dur="1s" 
                      begin={`${index * 0.3}s`} 
                      repeatCount="indefinite"
                    />
                  </circle>
                </g>
              ))}
            </g>
          </g>
        </svg>
      </div>
      <span className="ai-text whitespace-nowrap">
        AI is thinking<span className="dots inline-block overflow-hidden w-0 animate-ellipsis">...</span>
      </span>
    </span>
  );
};

export default AIThinkingLoader;