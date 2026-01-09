
import React from 'react';

interface IconProps extends React.SVGAttributes<SVGElement> {
  size?: number | string;
  color?: string;
  children: React.ReactNode;
}

export const Icon: React.FC<IconProps> = ({ 
  size = 20, 
  color = 'currentColor', 
  children, 
  className = '', 
  ...props 
}) => {
  return (
    <svg 
      width={size} 
      height={size} 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke={color} 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={`${className}`}
      {...props}
    >
      {children}
    </svg>
  );
};
