
import React, { forwardRef } from 'react';
import { FormStyles } from '../styles/ui';
import { Box } from './Box';
import { Flex } from './Flex';
import { Text } from './Text';

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>((props, ref) => (
  <input ref={ref} {...props} className={`${FormStyles.input} ${props.className || ''}`} />
));

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>((props, ref) => (
  <select 
    ref={ref} 
    {...props} 
    className={`${FormStyles.input} appearance-none bg-no-repeat bg-[right_1rem_center] ${props.className || ''}`}
    style={{ 
      backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2364748b'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E")`, 
      backgroundSize: '1rem',
      ...props.style
    }}
  />
));

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>((props, ref) => (
  <textarea ref={ref} {...props} className={`${FormStyles.input} resize-none ${props.className || ''}`} />
));

// Define interfaces to include custom properties like 'label'
interface InputWithLabelProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Checkbox = forwardRef<HTMLInputElement, InputWithLabelProps>(({ label, ...props }, ref) => (
  <Flex as="label" align="center" gap={3} className="cursor-pointer group">
    <Box className="relative flex items-center justify-center">
      <input 
        ref={ref} 
        type="checkbox" 
        className="peer sr-only" 
        {...props} 
      />
      <Box className="w-5 h-5 border-2 border-slate-200 rounded-md transition-all peer-checked:bg-blue-600 peer-checked:border-blue-600 group-hover:border-blue-400" />
      <svg className="absolute w-3 h-3 text-white opacity-0 peer-checked:opacity-100 transition-opacity pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
      </svg>
    </Box>
    {label && <Text variant="body" weight="medium" color="#334155">{label}</Text>}
  </Flex>
));

export const Switch = forwardRef<HTMLInputElement, InputWithLabelProps>(({ label, ...props }, ref) => (
  <Flex as="label" align="center" gap={3} className="cursor-pointer group">
    <Box className="relative">
      <input 
        ref={ref} 
        type="checkbox" 
        className="peer sr-only" 
        {...props} 
      />
      <Box className="w-10 h-6 bg-slate-200 rounded-full transition-all peer-checked:bg-blue-600 group-hover:bg-slate-300 peer-checked:group-hover:bg-blue-500" />
      <Box className="absolute left-1 top-1 w-4 h-4 bg-white rounded-full transition-all peer-checked:left-5 shadow-sm" />
    </Box>
    {label && <Text variant="body" weight="medium" color="#334155">{label}</Text>}
  </Flex>
));

Input.displayName = 'Input';
Select.displayName = 'Select';
Textarea.displayName = 'Textarea';
Checkbox.displayName = 'Checkbox';
Switch.displayName = 'Switch';
