
import React from 'react';
import { TypographyStyles as S } from '../styles/ui';

// Added htmlFor to support standard label attributes when Text is used as a label
interface TextProps extends React.HTMLAttributes<HTMLElement> {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'mono';
  // Use React.ElementType to resolve "Cannot find namespace 'JSX'" error
  as?: React.ElementType;
  color?: string;
  // Added 'inherit' to the weight union to support CSS inheritance used by Link
  weight?: 'light' | 'normal' | 'medium' | 'bold' | 'black' | 'inherit';
  align?: 'left' | 'center' | 'right';
  htmlFor?: string;
}

export const Text: React.FC<TextProps> = ({ 
  variant = 'body', 
  as, 
  color, 
  weight,
  align,
  className = '', 
  children,
  style,
  ...props 
}) => {
  // Cast to React.ElementType to fix JSX component identification error
  const Component = (as || (variant === 'h1' ? 'h1' : variant === 'h2' ? 'h2' : 'span')) as React.ElementType;
  
  const weightClass = weight === 'light' ? 'font-light' : 
                     weight === 'medium' ? 'font-medium' : 
                     weight === 'bold' ? 'font-bold' : 
                     weight === 'black' ? 'font-black' : 'font-normal';

  const alignClass = align === 'center' ? 'text-center' : 
                    align === 'right' ? 'text-right' : 'text-left';

  return (
    <Component 
      // If weight is 'inherit', we skip applying a Tailwind font-weight class and handle it via style
      className={`${S[variant]} ${weight && weight !== 'inherit' ? weightClass : ''} ${align ? alignClass : ''} ${className}`}
      style={{ color, fontWeight: weight === 'inherit' ? 'inherit' : undefined, ...style }}
      {...props}
    >
      {children}
    </Component>
  );
};
