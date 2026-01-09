
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Box } from '../primitives/Box';
import { Flex } from '../primitives/Flex';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';
import { Surface } from '../primitives/Surface';
import { Icon } from '../primitives/Icon';
import { Animate } from '../primitives/Animate';
import { Device } from '../types';
import { Footer } from '../primitives/Layout';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  devices: Device[];
  onSelectDevice: (device: Device) => void;
  onNavigate: (tab: string) => void;
}

const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose, devices, onSelectDevice, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const navigationActions = [
    { id: 'dash', label: 'Go to Dashboard', icon: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6z', tab: 'dashboard' },
    { id: 'devs', label: 'Manage Devices', icon: 'M9.75 17L9 21h6l-.75-4M3 13h18', tab: 'devices' },
    { id: 'build', label: 'Open Build Engine', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2', tab: 'builder' },
    { id: 'cons', label: 'Master Console', icon: 'M8 9l3 3-3 3m5 0h3', tab: 'console' },
  ];

  const filteredItems = [
    ...navigationActions.filter(a => a.label.toLowerCase().includes(query.toLowerCase())),
    ...devices.filter(d => d.name.toLowerCase().includes(query.toLowerCase()) || d.id.toLowerCase().includes(query.toLowerCase()))
  ].slice(0, 8);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 10);
      setSelectedIndex(0);
      setQuery('');
    }
  }, [isOpen]);

  const handleSelect = (item: any) => {
    if ('tab' in item) {
      onNavigate(item.tab);
    } else {
      onSelectDevice(item as Device);
    }
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % filteredItems.length);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
    }
    if (e.key === 'Enter') {
      handleSelect(filteredItems[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <Box className="fixed inset-0 z-[200] flex items-start justify-center pt-[15vh] px-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200" onClick={onClose}>
      <Animate type="slideUp" duration={300} className="w-full max-w-2xl" onClick={e => e.stopPropagation()}>
        <Surface variant="elevated" radius="2xl" className="overflow-hidden shadow-2xl border-slate-200">
          <Flex align="center" className="p-4 border-b border-slate-100">
            <Icon size={20} color="#94a3b8"><path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></Icon>
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Search devices, actions, or shortcuts..."
              className="flex-1 bg-transparent border-none outline-none px-4 py-2 text-slate-800 placeholder:text-slate-400 font-medium"
            />
            <Box className="px-2 py-1 bg-slate-100 rounded text-[10px] font-black text-slate-400">ESC</Box>
          </Flex>

          <Box className="max-h-[400px] overflow-y-auto p-2">
            {filteredItems.length > 0 ? (
              <Stack space={1}>
                {filteredItems.map((item, i) => {
                  const isNavAction = 'tab' in item;
                  const itemLabel = isNavAction ? (item as any).label : (item as any).name;
                  const itemIcon = isNavAction ? (item as any).icon : 'M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z';
                  const itemSubtext = isNavAction ? 'Shortcut' : `${(item as any).status} • ${(item as any).ipAddress}`;

                  return (
                    <Flex
                      key={item.id}
                      align="center"
                      gap={4}
                      onClick={() => handleSelect(item)}
                      className={`p-3 rounded-xl cursor-pointer transition-colors ${
                        selectedIndex === i ? 'bg-blue-600 text-white' : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Box className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                        selectedIndex === i ? 'bg-white/20' : 'bg-slate-100'
                      }`}>
                        <Icon size={16} color={selectedIndex === i ? 'white' : '#64748b'}>
                          <path d={itemIcon} />
                        </Icon>
                      </Box>
                      <Box className="flex-1">
                        <Text variant="body" weight="bold" color="inherit">
                          {itemLabel}
                        </Text>
                        <Text variant="caption" color={selectedIndex === i ? 'white' : '#94a3b8'} className="opacity-70">
                          {itemSubtext}
                        </Text>
                      </Box>
                      {selectedIndex === i && <Text variant="caption" color="white" weight="black">ENTER</Text>}
                    </Flex>
                  );
                })}
              </Stack>
            ) : (
              <Box className="py-12 text-center">
                <Text variant="body" color="#94a3b8" className="italic">No results found for "{query}"</Text>
              </Box>
            )}
          </Box>
          
          <Footer className="bg-slate-50 px-4 py-3 flex justify-between items-center">
            <Flex gap={4}>
              <Flex gap={1} align="center">
                 <Box className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[9px] font-bold">↑↓</Box>
                 <Text variant="caption" className="text-[9px]">Navigate</Text>
              </Flex>
              <Flex gap={1} align="center">
                 <Box className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-[9px] font-bold">↵</Box>
                 <Text variant="caption" className="text-[9px]">Select</Text>
              </Flex>
            </Flex>
            <Text variant="caption" className="text-[9px]">OmniGuard Master Bridge</Text>
          </Footer>
        </Surface>
      </Animate>
    </Box>
  );
};

export default CommandPalette;
