
'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

export function CircularProgress({ progress, score }: { progress: number, score: number }) {
  const clampedProgress = Math.max(0, Math.min(100, progress));
  const strokeWidth = 20;
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;

  const getColorClass = (p: number) => {
    if (p >= 94) return 'text-green-500'; // 800+
    if (p >= 87) return 'text-green-400'; // 740+
    if (p >= 78) return 'text-yellow-500'; // 670+
    if (p >= 68) return 'text-orange-500'; // 580+
    return 'text-red-500';
  };

  return (
    <div className="relative inline-flex items-center justify-center">
       <svg className="w-48 h-48" viewBox="0 0 200 200">
         <defs>
          <filter id="creditDropShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="3" result="blur"/>
            <feOffset in="blur" dx="2" dy="2" result="offsetBlur"/>
            <feMerge>
              <feMergeNode in="offsetBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
           <linearGradient id="creditBevelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--accent) / 0.7)" />
            <stop offset="50%" stopColor="hsl(var(--primary))" />
            <stop offset="100%" stopColor="hsl(var(--accent) / 0.7)" />
          </linearGradient>
           <radialGradient id="creditCenterGlow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="hsl(var(--background))" stopOpacity="0.1"/>
            <stop offset="85%" stopColor="hsl(var(--background))" stopOpacity="0"/>
            <stop offset="95%" stopColor="hsl(var(--foreground) / 0.05)" stopOpacity="1"/>
            <stop offset="100%" stopColor="hsl(var(--foreground) / 0.1)" stopOpacity="1"/>
        </radialGradient>
        </defs>
        
        {/* Center circle with inner shadow effect */}
        <circle cx="100" cy="100" r={radius - strokeWidth / 2} fill="url(#creditCenterGlow)" />

        {/* Track circle */}
        <circle
          className="text-gray-200/50 dark:text-gray-700/50"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="100"
          cy="100"
        />

        {/* Progress arc with 3D effect */}
        <circle
          className={cn('transition-stroke-dashoffset duration-1000 ease-out')}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="url(#creditBevelGradient)"
          fill="transparent"
          r={radius}
          cx="100"
          cy="100"
          transform="rotate(-90 100 100)"
          filter="url(#creditDropShadow)"
        />
      </svg>
      <span className="absolute text-4xl font-bold text-foreground tabular-nums">
        {score}
      </span>
    </div>
  );
}
