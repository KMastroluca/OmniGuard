
import React, { forwardRef } from 'react';
import { Box } from './Box';
import { Text } from './Text';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ 
  variant = 'primary', 
  size = 'md', 
  icon, 
  loading, 
  children, 
  className = '', 
  ...props 
}, ref) => {
  const baseClasses = "inline-flex items-center justify-center font-bold transition-all active:scale-95 disabled:opacity-50 disabled:pointer-events-none";
  
  const variantClasses = {
    primary: 'bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-500/20',
    secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50',
    danger: 'bg-rose-500 text-white hover:bg-rose-600 shadow-md shadow-rose-500/20',
    ghost: 'bg-transparent text-slate-500 hover:bg-slate-100',
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-[10px] rounded-lg gap-1.5',
    md: 'px-5 py-2.5 text-xs rounded-xl gap-2',
    lg: 'px-8 py-4 text-sm rounded-2xl gap-3',
  };

  return (
    <button
      ref={ref}
      className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
      {...props}
    >
      {loading ? (
        <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : icon}
      <Text variant="body" as="span" weight="bold" color="inherit">
        {children}
      </Text>
    </button>
  );
});

Button.displayName = 'Button';
