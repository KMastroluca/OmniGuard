
import React from 'react';
import { Box, BoxProps } from './Box';

export const Header: React.FC<BoxProps> = (props) => <Box as="header" {...props} />;
export const Main: React.FC<BoxProps> = (props) => <Box as="main" {...props} />;
export const Footer: React.FC<BoxProps> = (props) => <Box as="footer" {...props} />;
export const Nav: React.FC<BoxProps> = (props) => <Box as="nav" {...props} />;
export const Section: React.FC<BoxProps> = (props) => <Box as="section" {...props} />;
