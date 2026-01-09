
import React from 'react';
import { Text } from './Text';

interface LinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: 'h1' | 'h2' | 'h3' | 'body' | 'caption' | 'mono';
  hoverColor?: string;
  underlined?: boolean;
}

export const Link: React.FC<LinkProps> = ({ 
  variant = 'body', 
  hoverColor = 'text-blue-600', 
  underlined = false, 
  className = '', 
  children, 
  ...props 
}) => {
  return (
    <a 
      className={`cursor-pointer transition-colors ${hoverColor} ${underlined ? 'hover:underline' : ''} ${className}`}
      {...props}
    >
      <Text variant={variant} as="span" color="inherit" weight="inherit">
        {children}
      </Text>
    </a>
  );
};
