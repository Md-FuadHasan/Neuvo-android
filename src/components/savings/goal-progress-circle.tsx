'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

interface GoalProgressCircleProps {
  currentAmount: number;
  targetAmount: number;
}

export function GoalProgressCircle({ currentAmount, targetAmount }: GoalProgressCircleProps) {
  const [animatedProgress, setAnimatedProgress] = React.useState(0);
  const finalProgress = targetAmount > 0 ? (currentAmount / targetAmount) * 100 : 0;

  React.useEffect(() => {
    const animationDuration = 1500; // 1.5 seconds
    let startTime: number | null = null;

    const animate = (currentTime: number) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / animationDuration, 1);
        const currentAnimatedProgress = progress * finalProgress;
        setAnimatedProgress(currentAnimatedProgress);

        if (progress < 1) {
            requestAnimationFrame(animate);
        }
    };

    requestAnimationFrame(animate);
  }, [finalProgress]);

  const clampedProgress = Math.max(0, Math.min(100, animatedProgress));
  
  const strokeWidth = 6;
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clampedProgress / 100) * circumference;

  const getColorClass = (p: number) => {
    if (p >= 75) return 'text-green-500';
    if (p >= 50) return 'text-sky-500';
    if (p >= 25) return 'text-yellow-500';
    return 'text-red-500';
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg className="w-16 h-16" viewBox="0 0 56 56">
        <defs>
          <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="1.5" result="blur"/>
            <feOffset in="blur" dx="1" dy="1" result="offsetBlur"/>
            <feMerge>
              <feMergeNode in="offsetBlur"/>
              <feMergeNode in="SourceGraphic"/>
            </feMerge>
          </filter>
           <linearGradient id="bevelGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--accent) / 0.7)" />
            <stop offset="50%" stopColor="hsl(var(--primary))" />
            <stop offset="100%" stopColor="hsl(var(--accent) / 0.7)" />
          </linearGradient>
           <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%" fx="50%" fy="50%">
            <stop offset="0%" stopColor="hsl(var(--background))" stopOpacity="0.1"/>
            <stop offset="85%" stopColor="hsl(var(--background))" stopOpacity="0"/>
            <stop offset="95%" stopColor="hsl(var(--foreground) / 0.05)" stopOpacity="1"/>
            <stop offset="100%" stopColor="hsl(var(--foreground) / 0.1)" stopOpacity="1"/>
        </radialGradient>
        </defs>

        {/* Center circle with inner shadow effect */}
        <circle cx="28" cy="28" r={radius - strokeWidth / 2} fill="url(#centerGlow)" />
        
        {/* Track circle */}
        <circle
          className="text-gray-200/50 dark:text-gray-700/50"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="28"
          cy="28"
        />

        {/* Progress arc with 3D effect */}
        <circle
          className={cn('transition-stroke-dashoffset duration-500 ease-out')}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="url(#bevelGradient)"
          fill="transparent"
          r={radius}
          cx="28"
          cy="28"
          transform="rotate(-90 28 28)"
          filter="url(#dropShadow)"
        />
      </svg>
      <span className={cn('absolute text-sm font-bold tabular-nums', getColorClass(clampedProgress))}>
        {clampedProgress.toFixed(0)}%
      </span>
    </div>
  );
}
