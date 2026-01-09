
import React, { useState, useEffect, useRef } from 'react';
import { TelegramMessage, Device } from '../types';
import { Flex } from '../primitives/Flex';
import { Box } from '../primitives/Box';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';
import { Surface } from '../primitives/Surface';
import { Icon } from '../primitives/Icon';
import { Animate } from '../primitives/Animate';
import { Input } from '../primitives/Input';
import { Button } from '../primitives/Button';
import { Header, Section } from '../primitives/Layout';

interface TelegramBotProps {
  devices: Device[];
  onTriggerAction: (deviceId: string, action: string, payload?: string) => void;
}

const TelegramBot: React.FC<TelegramBotProps> = ({ devices, onTriggerAction }) => {
  const [messages, setMessages] = useState<TelegramMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [isBotTyping, setIsBotTyping] = useState(false);
  const scrollRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isBotTyping]);

  const addMessage = (user: string, text: string, isBot: boolean) => {
    const newMessage: TelegramMessage = {
      id: Math.random().toString(36).substr(2, 9),
      user,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isBotResponse: isBot
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    const input = inputText.trim();
    addMessage('AdminUser', input, false);
    setInputText('');
    setIsBotTyping(true);
    setTimeout(() => {
      setIsBotTyping(false);
      processBotCommand(input);
    }, 1000);
  };

  const processBotCommand = (text: string) => {
    const lower = text.toLowerCase();
    if (lower === '/start') {
      addMessage('OmniGuardBot', 'Welcome to OmniGuard C2 Telegram Interface. Commands:\n/status - Overall health\n/list - All endpoints\n/restart [id] - Remote reboot', true);
      return;
    }
    if (lower === '/status') {
      const online = devices.filter(d => d.status === 'ONLINE').length;
      addMessage('OmniGuardBot', `System Health: OPTIMAL\nConnected: ${online}/${devices.length} endpoints active.`, true);
      return;
    }
    if (lower === '/list') {
      const list = devices.map(d => `${d.status === 'ONLINE' ? '🟢' : '🔴'} ${d.name} (${d.id})`).join('\n');
      addMessage('OmniGuardBot', `Registered Endpoints:\n${list}`, true);
      return;
    }
    if (lower.startsWith('/restart ')) {
      const id = text.split(' ')[1]?.toUpperCase();
      const device = devices.find(d => d.id === id);
      if (device) {
        if (device.status === 'OFFLINE') {
          addMessage('OmniGuardBot', `❌ Cannot restart ${device.name}: Endpoint is OFFLINE.`, true);
        } else {
          addMessage('OmniGuardBot', `🚀 Initiating remote RESTART on ${device.name} (${device.id})...`, true);
          onTriggerAction(device.id, 'RESTART');
          setTimeout(() => addMessage('OmniGuardBot', `✅ Restart signal acknowledged by ${device.id}.`, true), 3000);
        }
      } else {
        addMessage('OmniGuardBot', '❌ Device ID not found.', true);
      }
      return;
    }
    addMessage('OmniGuardBot', '❓ Unknown command. Type /start for help.', true);
  };

  return (
    <Animate type="slideUp">
      <Surface variant="elevated" radius="2xl" className="flex flex-col h-[600px] overflow-hidden">
        <Header className="p-6 bg-slate-900 text-white">
          <Flex align="center" justify="between">
            <Flex align="center" gap={3}>
              <Box className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <Icon size={24} color="white"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69.01-.03.01-.14-.07-.2-.08-.06-.19-.04-.27-.02-.11.02-1.93 1.23-5.46 3.62-.51.35-.98.52-1.4.51-.46-.01-1.35-.26-2.01-.48-.81-.27-1.45-.42-1.39-.88.03-.24.36-.48.99-.74 3.86-1.68 6.44-2.78 7.73-3.31 3.67-1.51 4.44-1.77 4.93-1.78.11 0 .35.03.5.15.13.1.17.23.18.33.01.07.01.21 0 .33z"/></Icon>
              </Box>
              <Box>
                <Text variant="body" weight="bold" color="white" className="block">Telegram Command Bridge</Text>
                <Text variant="caption" weight="black" color="#10b981" className="tracking-widest">Bot Online • polling enabled</Text>
              </Box>
            </Flex>
            <Box className="px-3 py-1 bg-slate-800 rounded-lg border border-slate-700">
              <Text variant="mono" color="#94a3b8" className="text-[10px]">BOT_TOKEN: **********9A4</Text>
            </Box>
          </Flex>
        </Header>

        <Box ref={scrollRef as any} className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
          <Stack space={4}>
            {messages.length === 0 && (
              <Flex direction="col" align="center" justify="center" className="h-[400px] text-center opacity-50">
                <Icon size={48} color="#94a3b8"><path d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></Icon>
                <Text variant="body" weight="medium" color="#64748b" className="mt-2 block">No recent bot activity.<br/>Simulate a command below.</Text>
              </Flex>
            )}
            {messages.map((msg) => (
              <Flex key={msg.id} direction="col" align={msg.isBotResponse ? 'start' : 'end'}>
                <Surface radius="2xl" className={`max-w-[80%] p-3 shadow-sm ${msg.isBotResponse ? 'bg-white border border-slate-200' : 'bg-blue-600'}`}>
                  <Text variant="body" color={msg.isBotResponse ? '#334155' : 'white'} className="whitespace-pre-wrap">{msg.text}</Text>
                  <Text variant="caption" weight="bold" color={msg.isBotResponse ? '#94a3b8' : '#bfdbfe'} className="mt-1 block">
                    {msg.user} • {msg.timestamp}
                  </Text>
                </Surface>
              </Flex>
            ))}
            {isBotTyping && (
              <Flex gap={1} align="center" justify="center" className="bg-slate-200/50 rounded-lg w-12 p-2">
                <Box className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" />
                <Box className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                <Box className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
              </Flex>
            )}
          </Stack>
        </Box>

        <Section className="p-4 bg-white border-t border-slate-100">
          <Flex gap={3} align="center">
            <Input 
              placeholder="Simulate Telegram user message (e.g. /status)" 
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <Button onClick={handleSend} size="md" className="h-10 w-10 p-0" icon={<Icon size={20}><path d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></Icon>} />
          </Flex>
        </Section>
      </Surface>
    </Animate>
  );
};

export default TelegramBot;
