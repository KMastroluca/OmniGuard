
import React, { forwardRef } from 'react';
import { Flex } from './Flex';
import { BoxProps } from './Box';

interface StackProps extends BoxProps {
  space?: number | string;
  align?: 'start' | 'center' | 'end' | 'stretch';
}

// Added forwardRef to fix the missing 'ref' property error on Stack components
export const Stack = forwardRef<HTMLElement, StackProps>(({ space = 4, align = 'stretch', ...props }, ref) => (
  <Flex ref={ref} direction="col" gap={space} align={align} {...props} />
));

Stack.displayName = 'Stack';
