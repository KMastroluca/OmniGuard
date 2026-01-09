
import React from 'react';
import { Flex } from '../primitives/Flex';
import { Box } from '../primitives/Box';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';
import { LayoutStyles as S, CommonStyles as C } from '../styles/ui';

interface SidebarProps {
  activeTab: 'dashboard' | 'devices' | 'settings' | 'telegram' | 'builder' | 'console';
  setActiveTab: (tab: 'dashboard' | 'devices' | 'settings' | 'telegram' | 'builder' | 'console') => void;
}

const OmniGuardLogo = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 drop-shadow-lg">
    <path d="M16 2.5L5 7.5V14.5C5 21.01 9.69 27.08 16 29.5C22.31 27.08 27 21.01 27 14.5V7.5L16 2.5Z" fill="url(#logo_grad)" />
    <path d="M16 9C12.6863 9 10 11.6863 10 15C10 18.3137 12.6863 21 16 21C19.3137 21 22 18.3137 22 15C22 14.4477 21.5523 14 21 14H16V16H20C19.8241 17.7115 18.3813 19 16 19C13.7909 19 12 17.2091 12 15C12 17.2091 13.7909 11 16 11C17.1046 11 18.1046 11.4477 18.8284 12.1716L20.2426 10.7574C19.1559 9.67064 17.6559 9 16 9Z" fill="white" />
    <defs>
      <linearGradient id="logo_grad" x1="5" y1="2.5" x2="27" y2="29.5" gradientUnits="userSpaceOnUse">
        <stop stopColor="#60A5FA" />
        <stop offset="1" stopColor="#2563EB" />
      </linearGradient>
    </defs>
  </svg>
);

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg> },
    { id: 'devices', label: 'Devices', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.75 17L9 21h6l-.75-4M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg> },
    { id: 'builder', label: 'Build Engine', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg> },
    { id: 'console', label: 'Console', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> },
    { id: 'telegram', label: 'Telegram Bot', icon: <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.52-1.4.51-.46-.01-1.35-.26-2.01-.48-.81-.27-1.45-.42-1.39-.88.03-.24.36-.48.99-.74 3.86-1.68 6.44-2.78 7.73-3.31 3.67-1.51 4.44-1.77 4.93-1.78.11 0 .35.03.5.15.13.1.17.23.18.33.01.07.01.21 0 .33z"/></svg> },
    { id: 'settings', label: 'Settings', icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg> },
  ];

  return (
    <Box as="aside" className={S.sidebar}>
      <Flex align="center" gap={3} className="og-sidebar-header">
        <OmniGuardLogo />
        <Text variant="h1" as="span" color="white" className="text-xl">OmniGuard</Text>
      </Flex>
      
      <Stack as="nav" space={1} className="og-sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id as any)}
            className={`og-nav-item ${activeTab === item.id ? 'active' : ''}`}
          >
            {item.icon}
            <Text weight="bold" as="span">{item.label}</Text>
          </button>
        ))}
      </Stack>

      <Box padding="1rem" className="border-t border-slate-800">
        <Flex align="center" gap={3} className="px-2">
          <Box className="relative">
            <img src="https://picsum.photos/seed/admin/40/40" className="w-8 h-8 rounded-full border border-slate-700" alt="Admin" />
            <Box className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-500 border-2 border-slate-900 rounded-full" />
          </Box>
          <Box className="flex-1 overflow-hidden">
            <Text variant="body" weight="black" color="white" className="truncate">Super Admin</Text>
            <Text variant="caption" color="#64748b" className="truncate">Global Node</Text>
          </Box>
        </Flex>
      </Box>
    </Box>
  );
};

export default Sidebar;
