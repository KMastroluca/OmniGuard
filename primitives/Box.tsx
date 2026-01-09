
import React, { forwardRef } from 'react';
import { CommonStyles } from '../styles/ui';

export interface BoxProps extends React.HTMLAttributes<HTMLElement> {
  // Use React.ElementType instead of JSX.IntrinsicElements to avoid namespace issues
  as?: React.ElementType;
  padding?: string;
  margin?: string;
  className?: string;
  children?: React.ReactNode;
}

// Added forwardRef to support passing refs down to the underlying DOM element
export const Box = forwardRef<HTMLElement, BoxProps>(({ 
  as: Component = 'div', 
  padding, 
  margin, 
  className = '', 
  children, 
  style,
  ...props 
}, ref) => {
  const combinedStyles: React.CSSProperties = {
    padding,
    margin,
    ...style,
  };

  const Element = Component as React.ElementType;

  return (
    <Element 
      ref={ref}
      className={`${CommonStyles.transition} ${className}`} 
      style={combinedStyles}
      {...props}
    >
      {children}
    </Element>
  );
});

Box.displayName = 'Box';
