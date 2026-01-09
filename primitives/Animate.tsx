
import React from 'react';
import { Box, BoxProps } from './Box';

interface AnimateProps extends BoxProps {
  type?: 'fade' | 'slideUp' | 'slideRight' | 'zoom';
  delay?: number;
  duration?: number;
}

export const Animate: React.FC<AnimateProps> = ({ 
  type = 'fade', 
  delay = 0, 
  duration = 300, 
  className = '', 
  children, 
  style,
  ...props 
}) => {
  const animationClasses = {
    fade: 'animate-in fade-in',
    slideUp: 'animate-in fade-in slide-in-from-bottom-4',
    slideRight: 'animate-in fade-in slide-in-from-left-4',
    zoom: 'animate-in fade-in zoom-in-95',
  };

  return (
    <Box
      className={`${animationClasses[type]} ${className}`}
      style={{ 
        animationDuration: `${duration}ms`, 
        animationDelay: `${delay}ms`,
        ...style 
      }}
      {...props}
    >
      {children}
    </Box>
  );
};
