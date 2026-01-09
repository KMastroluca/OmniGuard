
import React from 'react';
import { Stack } from './Stack';
import { Text } from './Text';
import { Box } from './Box';

export const Label: React.FC<{ children: React.ReactNode; htmlFor?: string; required?: boolean }> = ({ children, htmlFor, required }) => (
  <Text 
    as="label" 
    variant="caption" 
    weight="black" 
    color="#64748b" 
    htmlFor={htmlFor} 
    className="mb-1.5 block cursor-pointer"
  >
    {children}
    {required && <span className="text-rose-500 ml-1">*</span>}
  </Text>
);

export const FormError: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Text variant="caption" color="#e11d48" weight="bold" className="mt-1 block animate-in fade-in slide-in-from-top-1">
    {children}
  </Text>
);

interface FormFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  children: React.ReactNode;
  hint?: string;
}

export const FormField: React.FC<FormFieldProps> = ({ label, error, required, children, hint }) => (
  <Stack space={0} className="w-full">
    {label && <Label required={required}>{label}</Label>}
    {children}
    {hint && !error && <Text variant="caption" color="#94a3b8" className="mt-1 block italic">{hint}</Text>}
    {error && <FormError>{error}</FormError>}
  </Stack>
);
