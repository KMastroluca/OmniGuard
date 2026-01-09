
import React, { useEffect, useRef, useState } from 'react';
import { commandServer } from '../services/commandServerService';
import { TransportType } from '../types';
import { Box } from '../primitives/Box';
import { Flex } from '../primitives/Flex';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';
import { Header, Footer } from '../primitives/Layout';

interface LogEntry { id: string; timestamp: string; direction: 'TX' | 'RX'; hex: string; type: string; transport: TransportType; }

const ProtocolInspector: React.FC<{ deviceId: string }> = ({ deviceId }) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const scrollRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const unsubscribe = commandServer.onPacket((direction, hex, type, transport) => {
      const entry: LogEntry = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        direction, hex, type, transport
      };
      setLogs(prev => [...prev.slice(-49), entry]);
    });
    return unsubscribe;
  }, [deviceId]);

  useEffect(() => { if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight; }, [logs]);

  return (
    <Box className="og-terminal h-[400px]">
      <Header className="og-terminal-header">
        <Flex align="center" gap={2}>
          <Flex gap={1.5}>
            <Box className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            <Box className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            <Box className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          </Flex>
          <Text variant="caption" weight="black" color="#64748b" className="tracking-widest ml-2">Byte-Stream Inspector v2.0</Text>
        </Flex>
        <Flex align="center" gap={3}>
          <Text variant="mono" className="text-[9px] text-emerald-500/50">PACKET_SIG_OK</Text>
          <button onClick={() => setLogs([])} className="text-[10px] font-bold text-slate-500 hover:text-slate-300 transition-colors">CLEAR</button>
        </Flex>
      </Header>
      
      <Box ref={scrollRef as any} className="og-terminal-body p-6">
        {logs.length === 0 && <Text variant="body" color="#334155" className="italic">Listening for protocol handshake...</Text>}
        <Stack space={1.5}>
          {logs.map((log) => (
            <Flex key={log.id} gap={3} className="group animate-in fade-in slide-in-from-left-2 duration-300">
              <Text variant="mono" color="#475569" className="shrink-0">[{log.timestamp}]</Text>
              <Text variant="mono" weight="bold" color={log.direction === 'TX' ? '#60a5fa' : '#34d399'} className="shrink-0 w-4 text-center">{log.direction}</Text>
              <Text variant="mono" weight="bold" color="#64748b" className="shrink-0 w-12 text-center">[{log.transport.padEnd(4)}]</Text>
              <Text variant="mono" color="#94a3b8" className="shrink-0">[{log.type.padEnd(9)}]</Text>
              <Text variant="mono" color="#cbd5e1" className="break-all group-hover:text-white transition-colors flex-1">{log.hex}</Text>
            </Flex>
          ))}
        </Stack>
      </Box>

      <Footer className="px-4 py-2 bg-slate-900/50 border-t border-slate-800 flex justify-between items-center">
        <Flex gap={4}>
          <Flex align="center" gap={1.5}>
            <Box className="w-1.5 h-1.5 rounded-full bg-blue-400" />
            <Text variant="caption" weight="black" color="#64748b">TX</Text>
          </Flex>
          <Flex align="center" gap={1.5}>
            <Box className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <Text variant="caption" weight="black" color="#64748b">RX</Text>
          </Flex>
        </Flex>
        <Text variant="caption" weight="black" color="#475569" className="tracking-widest">C2 PROTOCOL v1.1 • RAW SOCKET</Text>
      </Footer>
    </Box>
  );
};

export default ProtocolInspector;
