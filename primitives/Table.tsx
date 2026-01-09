
import React from 'react';
import { Box } from './Box';
import { Text } from './Text';

export const Table: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = '' }) => (
  <Box as="table" className={`og-table ${className}`}>{children}</Box>
);

export const THead: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Box as="thead">{children}</Box>
);

export const TBody: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Box as="tbody">{children}</Box>
);

export const TR: React.FC<{ children: React.ReactNode; onClick?: () => void; className?: string }> = ({ children, onClick, className = '' }) => (
  <Box as="tr" className={`${onClick ? 'cursor-pointer' : ''} ${className}`} onClick={onClick}>{children}</Box>
);

export const TH: React.FC<{ children: React.ReactNode; align?: 'left' | 'center' | 'right' }> = ({ children, align = 'left' }) => (
  <Box as="th" className={`text-${align}`}>
    <Text variant="caption" weight="black">{children}</Text>
  </Box>
);

export const TD: React.FC<{ children: React.ReactNode; align?: 'left' | 'center' | 'right' }> = ({ children, align = 'left' }) => (
  <Box as="td" className={`text-${align}`}>{children}</Box>
);
