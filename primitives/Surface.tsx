
import React, { forwardRef } from 'react';
import { Box, BoxProps } from './Box';

interface SurfaceProps extends BoxProps {
  variant?: 'flat' | 'elevated' | 'glass' | 'outline' | 'sunken';
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
}

export const Surface = forwardRef<HTMLElement, SurfaceProps>(({ 
  variant = 'flat', 
  radius = 'xl', 
  className = '', 
  ...props 
}, ref) => {
  const variantClasses = {
    flat: 'bg-white',
    elevated: 'bg-white shadow-lg border border-slate-100',
    glass: 'bg-white/80 backdrop-blur-md border border-white/20',
    outline: 'bg-transparent border border-slate-200',
    sunken: 'bg-slate-50 border border-slate-100',
  };

  const radiusClasses = {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    '2xl': 'rounded-3xl',
    full: 'rounded-full',
  };

  return (
    <Box 
      ref={ref}
      className={`${variantClasses[variant]} ${radiusClasses[radius]} ${className}`} 
      {...props} 
    />
  );
});

Surface.displayName = 'Surface';
