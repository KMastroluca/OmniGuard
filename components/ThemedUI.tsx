
import React, { useEffect } from 'react';
import { Notification } from '../types';
import { Surface } from '../primitives/Surface';
import { Box } from '../primitives/Box';
import { Text } from '../primitives/Text';
import { Flex } from '../primitives/Flex';
import { Icon } from '../primitives/Icon';
import { Animate } from '../primitives/Animate';
import { Button as PrimitiveButton } from '../primitives/Button';
import { FormStyles } from '../styles/ui';

interface BaseProps {
  children?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onClick?: () => void;
}

export const Card: React.FC<BaseProps & { title?: string }> = ({ children, className = '', style, title }) => (
  <Surface variant="elevated" className={`p-6 ${className}`} style={style}>
    {title && <Text variant="caption" weight="black" className="mb-4 block tracking-widest">{title}</Text>}
    {children}
  </Surface>
);

export const Button = PrimitiveButton;

export const Input: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = (props) => (
  <input {...props} className={`${FormStyles.input} ${props.className || ''}`} />
);

export const NotificationToast: React.FC<{ notification: Notification; onDismiss: (id: string) => void }> = ({ notification, onDismiss }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss(notification.id);
    }, notification.duration || 5000);
    return () => clearTimeout(timer);
  }, [notification, onDismiss]);

  const typeStyles = {
    SUCCESS: { bg: 'bg-emerald-500', icon: 'M5 13l4 4L19 7', label: 'Success' },
    ERROR: { bg: 'bg-rose-500', icon: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z', label: 'System Error' },
    WARNING: { bg: 'bg-amber-500', icon: 'M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z', label: 'Warning' },
    INFO: { bg: 'bg-blue-500', icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z', label: 'Information' },
  };

  const style = typeStyles[notification.type];

  return (
    <Animate type="slideRight">
      <Surface variant="elevated" className="flex items-center p-4 w-80 shadow-2xl pointer-events-auto">
        <Box className={`shrink-0 w-10 h-10 rounded-xl flex items-center justify-center text-white ${style.bg} shadow-lg shadow-current/20`}>
          <Icon size={20} color="white"><path d={style.icon} /></Icon>
        </Box>
        <Box className="ml-4 flex-1">
          <Flex align="center" justify="between">
            <Text variant="caption" weight="black">{style.label}</Text>
            <button onClick={() => onDismiss(notification.id)} className="text-slate-300 hover:text-slate-500 transition-colors">
              <Icon size={16}><path d="M6 18L18 6M6 6l12 12" /></Icon>
            </button>
          </Flex>
          <Text variant="body" weight="bold" className="block leading-tight mt-0.5">{notification.title}</Text>
          <Text variant="body" color="#64748b" className="text-xs mt-1 line-clamp-2">{notification.message}</Text>
        </Box>
      </Surface>
    </Animate>
  );
};
