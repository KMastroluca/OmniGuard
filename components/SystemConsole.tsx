
import React, { useState, useEffect, useRef } from 'react';
import { commandServer } from '../services/commandServerService';
import { Flex } from '../primitives/Flex';
import { Box } from '../primitives/Box';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';

interface ConsoleLog {
  id: string;
  timestamp: string;
  source: 'SERVER' | 'CLIENT';
  deviceId: string;
  message: string;
  level: 'INFO' | 'WARN' | 'ERR' | 'DEBUG';
}

const SystemConsole: React.FC = () => {
  const [logs, setLogs] = useState<ConsoleLog[]>([]);
  const [filter, setFilter] = useState<'ALL' | 'SERVER' | 'CLIENT'>('ALL');
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const unsubscribe = commandServer.onStdout((source, deviceId, message, level) => {
      const newLog: ConsoleLog = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date().toLocaleTimeString([], { hour12: false }),
        source,
        deviceId,
        message,
        level
      };
      setLogs(prev => [...prev.slice(-149), newLog]);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, filter]);

  const handleCommand = async () => {
    const cmd = input.trim();
    if (!cmd) return;
    setHistory(prev => [cmd, ...prev].slice(0, 50));
    setHistoryIdx(-1);
    setInput('');
    commandServer.logStdout('SERVER', 'GLOBAL', `> ${cmd}`, 'DEBUG');
    await commandServer.executeHostCommand(cmd);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCommand();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const nextIdx = Math.min(historyIdx + 1, history.length - 1);
      if (nextIdx >= 0) {
        setHistoryIdx(nextIdx);
        setInput(history[nextIdx]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = historyIdx - 1;
      setHistoryIdx(nextIdx);
      if (nextIdx >= 0) {
        setInput(history[nextIdx]);
      } else {
        setInput('');
      }
    }
  };

  const filteredLogs = logs.filter(log => filter === 'ALL' || log.source === filter);

  const getLevelColor = (level: string) => {
    switch(level) {
      case 'ERR': return '#ef4444';
      case 'WARN': return '#f59e0b';
      case 'DEBUG': return '#60a5fa';
      default: return '#10b981';
    }
  };

  return (
    <Stack space={6} className="h-[calc(100vh-160px)]">
      <Flex as="header" align="center" justify="between">
        <Box>
          <Text variant="h1">Master Control Console</Text>
          <Text variant="body">Interactive C2 master node interface with unified STDOUT stream</Text>
        </Box>
        <Flex gap={1} className="bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          {(['ALL', 'SERVER', 'CLIENT'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${filter === f ? 'bg-slate-900 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}>
              {f === 'ALL' ? 'UNIFIED' : f}
            </button>
          ))}
        </Flex>
      </Flex>

      <Box className="flex-1 min-h-0 flex flex-col og-terminal">
        <Flex align="center" justify="between" className="og-terminal-header">
          <Flex align="center" gap={4}>
            <Flex gap={1.5}>
              <Box className="w-2.5 h-2.5 rounded-full bg-rose-500/50" />
              <Box className="w-2.5 h-2.5 rounded-full bg-amber-500/50" />
              <Box className="w-2.5 h-2.5 rounded-full bg-emerald-500/50" />
            </Flex>
            <Text variant="caption" color="#475569">OmniGuard Master Process v3.4.0-STABLE</Text>
          </Flex>
          <Flex align="center" gap={4}>
            <Text variant="mono" color="#64748b">BUFFER: {logs.length}/150</Text>
            <button onClick={() => setLogs([])} className="text-[10px] font-bold text-slate-500 hover:text-white transition-colors">FLUSH</button>
          </Flex>
        </Flex>

        <Box className="flex-1 overflow-hidden flex flex-col p-0 og-terminal-body">
          <Stack ref={scrollRef} space={1.5} className="flex-1 overflow-y-auto p-5 scroll-smooth">
            {filteredLogs.length === 0 && (
              <Text variant="body" color="#334155" className="italic py-4">Waiting for process output streams...</Text>
            )}
            {filteredLogs.map(log => (
              <Flex key={log.id} gap={3} className="group">
                <Text variant="mono" color="#475569" className="shrink-0">[{log.timestamp}]</Text>
                <Text variant="mono" weight="bold" color={getLevelColor(log.level)} className="shrink-0 w-14 text-center">[{log.level}]</Text>
                <Text variant="mono" weight="bold" color={log.source === 'SERVER' ? '#3b82f6' : '#a855f7'} className="shrink-0 w-16">{log.source === 'SERVER' ? 'CORE' : log.deviceId}</Text>
                <Text variant="mono" color="#cbd5e1" className="group-hover:text-white transition-colors break-all flex-1">{log.message}</Text>
              </Flex>
            ))}
          </Stack>

          <Flex align="center" gap={3} className="bg-slate-900/50 border-t border-slate-800 p-4 shrink-0">
            <Text variant="mono" weight="bold" color="#3b82f6" className="text-sm shrink-0">root@omniguard-master:~$</Text>
            <input 
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter master command (type 'help')..."
              className="flex-1 bg-transparent border-none outline-none text-emerald-400 font-mono text-sm placeholder:text-slate-700"
              autoFocus
            />
            <Flex align="center" gap={1.5}>
              <Box className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <Text variant="caption" color="#64748b">Live</Text>
            </Flex>
          </Flex>
        </Box>
      </Box>
      
      <Box className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Core CPU Usage', value: '1.2%' },
          { label: 'Allocated Memory', value: '412 MB' },
          { label: 'Active File Handles', value: '28' }
        ].map((item, i) => (
          <Flex key={i} align="center" justify="between" className="og-card py-4">
            <Text variant="caption" color="#64748b">{item.label}</Text>
            <Text variant="body" weight="black">{item.value}</Text>
          </Flex>
        ))}
      </Box>
    </Stack>
  );
};

export default SystemConsole;
