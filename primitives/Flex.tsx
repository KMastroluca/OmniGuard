
import React, { forwardRef } from 'react';
import { Box, BoxProps } from './Box';

interface FlexProps extends BoxProps {
  direction?: 'row' | 'col' | 'row-reverse' | 'col-reverse';
  align?: 'start' | 'center' | 'end' | 'baseline' | 'stretch';
  justify?: 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';
  gap?: number | string;
  wrap?: boolean;
  inline?: boolean;
}

// Use forwardRef to ensure refs are correctly forwarded to the Box component
export const Flex = forwardRef<HTMLElement, FlexProps>(({ 
  direction = 'row', 
  align = 'stretch', 
  justify = 'start', 
  gap, 
  wrap,
  inline,
  className = '',
  style,
  ...props 
}, ref) => {
  const flexClasses = [
    inline ? 'inline-flex' : 'flex',
    direction === 'row' ? 'flex-row' : 
    direction === 'col' ? 'flex-col' : 
    direction === 'row-reverse' ? 'flex-row-reverse' : 'flex-col-reverse',
    wrap ? 'flex-wrap' : 'flex-nowrap',
    align === 'start' ? 'items-start' : align === 'end' ? 'items-end' : align === 'center' ? 'items-center' : align === 'baseline' ? 'items-baseline' : 'items-stretch',
    justify === 'start' ? 'justify-start' : justify === 'end' ? 'justify-end' : justify === 'center' ? 'justify-center' : justify === 'between' ? 'justify-between' : justify === 'around' ? 'justify-around' : 'justify-evenly',
  ].join(' ');

  return (
    <Box 
      ref={ref}
      className={`${flexClasses} ${className}`} 
      style={{ gap: typeof gap === 'number' ? `${gap * 0.25}rem` : gap, ...style }}
      {...props}
    />
  );
});

Flex.displayName = 'Flex';
