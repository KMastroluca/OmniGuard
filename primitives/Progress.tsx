
import React from 'react';
import { Box } from './Box';

interface ProgressProps {
  value: number;
  max?: number;
  color?: string;
  height?: number | string;
  animated?: boolean;
  // Added className to support layout adjustments (e.g., mt-4)
  className?: string;
}

export const Progress: React.FC<ProgressProps> = ({ 
  value, 
  max = 100, 
  color = 'bg-blue-500', 
  height = 6,
  animated = true,
  className = ''
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  return (
    <Box 
      className={`w-full bg-slate-100 rounded-full overflow-hidden ${className}`} 
      style={{ height }}
    >
      <Box 
        className={`h-full ${color} ${animated ? 'transition-all duration-1000' : ''}`}
        style={{ width: `${percentage}%` }}
      />
    </Box>
  );
};
