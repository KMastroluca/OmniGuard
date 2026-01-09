
import React from 'react';
import { Stack } from './Stack';
import { Box } from './Box';

interface ListProps {
  children: React.ReactNode;
  divider?: boolean;
  spacing?: number;
}

export const List: React.FC<ListProps> = ({ children, divider, spacing = 0 }) => (
  <Stack space={spacing}>
    {React.Children.map(children, (child, index) => (
      <>
        {child}
        {divider && index < React.Children.count(children) - 1 && (
          <Box className="border-b border-slate-100" />
        )}
      </>
    ))}
  </Stack>
);

export const ListItem: React.FC<{ children: React.ReactNode; className?: string; onClick?: () => void }> = ({ 
  children, 
  className = '',
  onClick
}) => (
  <Box 
    className={`${onClick ? 'cursor-pointer hover:bg-slate-50' : ''} ${className}`} 
    onClick={onClick}
  >
    {children}
  </Box>
);
