
import React, { useState, useEffect, useRef, useMemo, memo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Device, DeviceStatus, RemoteActionType, CommandResult, TransportType } from '../types';
import { getDeviceInsights } from '../services/geminiService';
import { commandServer } from '../services/commandServerService';
import ProtocolInspector from './ProtocolInspector';
import { Card } from './ThemedUI';
import { Flex } from '../primitives/Flex';
import { Box } from '../primitives/Box';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';
import { Surface } from '../primitives/Surface';
import { Button } from '../primitives/Button';
import { Icon } from '../primitives/Icon';
import { Progress } from '../primitives/Progress';
import { Animate } from '../primitives/Animate';
import { Header, Main } from '../primitives/Layout';
import { ModalStyles as S, TabStyles as TS } from '../styles/ui';

interface ShellLog { id: string; command: string; output: string; timestamp: string; status: 'SUCCESS' | 'FAILED' | 'PENDING'; }
interface ClientStdoutLog { id: string; timestamp: string; message: string; level: 'INFO' | 'WARN' | 'ERR' | 'DEBUG'; }

// Memoized components for log entries to minimize re-renders during high-frequency updates
const ShellLogEntry = memo(({ log }: { log: ShellLog }) => (
  <Box className="mb-3 animate-in fade-in slide-in-from-left-1 duration-200">
    <Flex gap={2} align="center">
      <Text variant="mono" weight="bold" color="#60a5fa" className="shrink-0">admin@omniguard:~$</Text>
      <Text variant="mono" color="white" className="break-all">{log.command}</Text>
      {log.status === 'PENDING' && <Box className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse ml-2" />}
    </Flex>
    <Box className="pl-4 mt-1 border-l border-slate-800/50 ml-2 py-1">
      <pre className="font-mono text-[11px] leading-relaxed text-slate-300 whitespace-pre-wrap break-words max-h-[300px] overflow-y-auto custom-scrollbar">
        {log.output}
      </pre>
      <Text variant="caption" color="#475569" className="text-[9px] mt-1 block">
        {log.timestamp} • {log.status}
      </Text>
    </Box>
  </Box>
));

const StdoutLogEntry = memo(({ log }: { log: ClientStdoutLog }) => (
  <Flex gap={4} className="mb-1.5 group hover:bg-white/5 p-1 rounded transition-colors animate-in fade-in duration-150">
    <Text variant="mono" color="#475569" className="shrink-0 w-20">[{log.timestamp}]</Text>
    <Text variant="mono" weight="bold" color={log.level === 'ERR' ? '#ef4444' : log.level === 'WARN' ? '#f59e0b' : '#10b981'} className="w-12 text-center shrink-0">
      [{log.level}]
    </Text>
    <Text variant="mono" color="#cbd5e1" className="break-all flex-1 select-text selection:bg-blue-500/30">
      {log.message}
    </Text>
  </Flex>
));

interface DeviceDetailsModalProps {
  device: Device;
  onClose: () => void;
  onExecuteAction: (deviceId: string, action: RemoteActionType, payload?: string) => Promise<CommandResult>;
}

const LOG_BUFFER_SIZE = 100;

const DeviceDetailsModal: React.FC<DeviceDetailsModalProps> = ({ device, onClose, onExecuteAction }) => {
  const [activeView, setActiveView] = useState<'general' | 'mobile' | 'protocol' | 'shell' | 'logs'>('general');
  const [insight, setInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);
  const [isConfirming, setIsConfirming] = useState<{ type: RemoteActionType; payload?: string } | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [shellInput, setShellInput] = useState('');
  const [shellLogs, setShellLogs] = useState<ShellLog[]>([]);
  const [clientStdout, setClientStdout] = useState<ClientStdoutLog[]>([]);
  const [autoScroll, setAutoScroll] = useState(true);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const shellInputRef = useRef<HTMLInputElement>(null);

  const isMobile = device.os.includes('Android') || device.os.includes('iOS') || device.os.includes('iPadOS');
  const historyData = useMemo(() => device.history.map((h, i) => ({ time: `-${device.history.length - i}m`, cpu: h.cpu, memory: h.memory })), [device.history]);

  // Handle auto-scrolling efficiently
  useEffect(() => {
    if (autoScroll && scrollContainerRef.current) {
      const el = scrollContainerRef.current;
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [shellLogs, clientStdout, activeView, autoScroll]);

  useEffect(() => {
    const unsubscribe = commandServer.onStdout((source, devId, message, level) => {
      if (source === 'CLIENT' && devId === device.id) {
        setClientStdout(prev => {
          const newEntry = { 
            id: Math.random().toString(36).substr(2, 9), 
            timestamp: new Date().toLocaleTimeString([], { hour12: false }), 
            message, 
            level 
          };
          // Sliding window buffer for high-volume logs
          const updated = [...prev, newEntry];
          return updated.slice(-LOG_BUFFER_SIZE);
        });
      }
    });
    return unsubscribe;
  }, [device.id]);

  useEffect(() => {
    if (activeView === 'shell') {
      setTimeout(() => shellInputRef.current?.focus(), 100);
    }
  }, [activeView]);

  const fetchInsight = async () => {
    setLoadingInsight(true);
    setInsight(await getDeviceInsights(device));
    setLoadingInsight(false);
  };

  const handleActionClick = (type: RemoteActionType, payload?: string) => setIsConfirming({ type, payload });
  const confirmAction = async () => {
    if (!isConfirming) return;
    setIsExecuting(true);
    const { type, payload } = isConfirming;
    setIsConfirming(null);
    try { await onExecuteAction(device.id, type, payload); } finally { setIsExecuting(false); }
  };

  const executeShellCommand = async () => {
    const cmd = shellInput.trim();
    if (!cmd || isExecuting) return;
    
    const logId = Math.random().toString(36).substr(2, 9);
    setShellLogs(prev => {
      const newLogs = [...prev, { 
        id: logId, 
        command: cmd, 
        output: 'Executing remote instruction...', 
        timestamp: new Date().toLocaleTimeString(), 
        status: 'PENDING' as const 
      }];
      return newLogs.slice(-50); // Keep last 50 shell commands
    });
    
    setShellInput('');
    setIsExecuting(true);
    
    try {
      const result = await onExecuteAction(device.id, 'CUSTOM_COMMAND', cmd);
      setShellLogs(prev => prev.map(log => 
        log.id === logId ? { ...log, output: result.message, status: result.status as any } : log
      ));
    } catch (err) {
      setShellLogs(prev => prev.map(log => 
        log.id === logId ? { ...log, output: 'Uplink disruption: Command timeout.', status: 'FAILED' } : log
      ));
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <Box className={S.overlay}>
      <Animate type="zoom" duration={400} className={S.container}>
        {isExecuting && <Box className="absolute top-0 left-0 right-0 z-[70] h-1 bg-blue-100 overflow-hidden"><Box className="h-full bg-blue-500 animate-loading-bar" style={{ width: '30%' }} /></Box>}

        {isConfirming && (
          <Box className="absolute inset-0 z-[100] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-6">
            <Surface variant="elevated" radius="2xl" className="max-w-md w-full p-8 text-center space-y-6">
              <Box className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mx-auto">
                <Icon size={32}><path d="M13 10V3L4 14h7v7l9-11h-7z" /></Icon>
              </Box>
              <Box>
                <Text variant="h2">Authorize Execution</Text>
                <Text variant="body" className="mt-2 block">Targeting: <strong>{device.name}</strong><br/>Action: <span className="text-blue-600 font-bold uppercase">{isConfirming.type}</span></Text>
              </Box>
              <Flex gap={3}>
                <Button onClick={() => setIsConfirming(null)} variant="secondary" className="flex-1">Abort</Button>
                <Button onClick={confirmAction} variant="primary" className="flex-1">Dispatch</Button>
              </Flex>
            </Surface>
          </Box>
        )}

        <Header className={S.header}>
          <Flex align="center" gap={6}>
            <Box className={`w-3 h-3 rounded-full animate-pulse ${device.status === DeviceStatus.ONLINE ? 'bg-emerald-500' : 'bg-slate-500'}`} />
            <Box>
              <Flex align="center" gap={3}>
                <Text variant="h2" color="white">{device.name}</Text>
                <Text variant="caption" className="bg-white/10 px-2 py-0.5 rounded border border-white/20 text-white">{device.os}</Text>
              </Flex>
              <Text variant="mono" className="text-slate-400 opacity-70 block tracking-tight">{device.id} • {device.ipAddress}</Text>
            </Box>
          </Flex>
          <Flex align="center" gap={6}>
             <Flex gap={1} className="bg-slate-800 p-1 rounded-2xl border border-slate-700">
                <button onClick={() => setActiveView('general')} className={TS.button(activeView === 'general')}>TELEMETRY</button>
                <button onClick={() => setActiveView('shell')} className={TS.button(activeView === 'shell')}>SHELL</button>
                <button onClick={() => setActiveView('logs')} className={TS.button(activeView === 'logs')}>LOGS</button>
                <button onClick={() => setActiveView('protocol')} className={TS.button(activeView === 'protocol')}>STREAM</button>
             </Flex>
             <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full text-white transition-colors"><Icon size={24}><path d="M6 18L18 6M6 6l12 12" /></Icon></button>
          </Flex>
        </Header>

        <Main className={S.content}>
          {activeView === 'general' && (
            <Box className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               <Stack space={6} className="lg:col-span-2">
                 <Box className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                   <Card title="CPU LOAD">
                      <Flex align="end" gap={2}>
                        <Text variant="h1" className="text-4xl">{device.currentTelemetry.cpu.toFixed(1)}%</Text>
                        <Text variant="caption">RT</Text>
                      </Flex>
                      <Progress value={device.currentTelemetry.cpu} color={device.currentTelemetry.cpu > 80 ? 'bg-rose-500' : 'bg-blue-500'} className="mt-4" />
                   </Card>
                   <Card title="MEM LOAD">
                      <Flex align="end" gap={2}>
                        <Text variant="h1" className="text-4xl">{device.currentTelemetry.memory.toFixed(1)}%</Text>
                        <Text variant="caption">RT</Text>
                      </Flex>
                      <Progress value={device.currentTelemetry.memory} color={device.currentTelemetry.memory > 80 ? 'bg-rose-500' : 'bg-indigo-500'} className="mt-4" />
                   </Card>
                 </Box>

                 <Card title="DIAGNOSTIC CHART">
                   <Box style={{ height: 280, width: '100%' }}>
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={historyData}>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis dataKey="time" hide />
                          <YAxis domain={[0, 100]} hide />
                          <Area type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={3} fill="#3b82f6" fillOpacity={0.1} />
                        </AreaChart>
                     </ResponsiveContainer>
                   </Box>
                 </Card>

                 <Card title="ACTIVE PROCESSES">
                   <Stack space={2} className="max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                     {device.apps.map((app, i) => (
                       <Flex key={i} align="center" justify="between" className="p-3 bg-slate-50 rounded-2xl border border-slate-100 group">
                         <Flex align="center" gap={4}>
                            <Box className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs ${app.isSystem ? 'bg-amber-100 text-amber-600' : 'bg-blue-100 text-blue-600'}`}>
                              {app.name.charAt(0)}
                            </Box>
                            <Box>
                              <Text variant="body" weight="bold" color="#1e293b">{app.name}</Text>
                              <Text variant="caption" color="#94a3b8" className="block">{app.status}</Text>
                            </Box>
                         </Flex>
                         <Flex align="center" gap={6}>
                           <Text variant="caption" weight="black">{app.cpu}% CPU</Text>
                           <button onClick={() => handleActionClick('TERMINATE_PROCESS', app.name)} className="p-2 opacity-0 group-hover:opacity-100 text-rose-500 hover:bg-rose-50 rounded-lg transition-all"><Icon size={20}><path d="M6 18L18 6M6 6l12 12" /></Icon></button>
                         </Flex>
                       </Flex>
                     ))}
                   </Stack>
                 </Card>
               </Stack>

               <Stack space={6}>
                 <Surface variant="flat" radius="2xl" className="bg-blue-600 p-8 text-white relative overflow-hidden">
                    <Text variant="caption" weight="black" color="white" className="flex items-center gap-2 mb-4">
                      <Icon size={16} color="white"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></Icon>
                      AI DIAGNOSTICS
                    </Text>
                    <Text variant="body" color="#dbeafe" className="italic block mb-8 leading-relaxed">
                      {insight ? `"${insight}"` : "Leverage Neural Pattern Recognition for this specific endpoint."}
                    </Text>
                    {!insight && (
                      <Button onClick={fetchInsight} loading={loadingInsight} className="w-full py-4 bg-white/20 hover:bg-white/30 border-none">
                        Execute Scan
                      </Button>
                    )}
                 </Surface>

                 <Card title="GLOBAL CONTROLS">
                   <Stack space={3}>
                     <Button onClick={() => handleActionClick('RESTART')} variant="secondary" className="w-full py-4 justify-between">
                       SIGNAL REBOOT
                       <Icon size={16}><path d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></Icon>
                     </Button>
                     <Button onClick={() => handleActionClick('SHUTDOWN')} variant="danger" className="w-full py-4 justify-between">
                       KILL SIGNAL
                       <Icon size={16}><path d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></Icon>
                     </Button>
                   </Stack>
                 </Card>
               </Stack>
            </Box>
          )}

          {(activeView === 'shell' || activeView === 'logs') && (
            <Stack space={6} className="h-full flex flex-col">
              <Flex align="center" justify="between">
                <Box>
                  <Text variant="h3">{activeView === 'shell' ? 'Remote System Terminal' : 'Endpoint Binary Stream'}</Text>
                  <Text variant="caption" className="lowercase text-slate-400">
                    {activeView === 'shell' ? `Interactive shell session with ${device.id}` : `Real-time STDOUT capture from ${device.id}`}
                  </Text>
                </Box>
                <Flex align="center" gap={3}>
                  <Flex align="center" gap={2} as="button" onClick={() => setAutoScroll(!autoScroll)} className={`px-3 py-1.5 rounded-lg border transition-all ${autoScroll ? 'bg-blue-600 text-white border-blue-500' : 'bg-slate-100 text-slate-500 border-slate-200'}`}>
                    <Box className={`w-2 h-2 rounded-full ${autoScroll ? 'bg-white animate-pulse' : 'bg-slate-400'}`} />
                    <Text variant="caption" weight="black" color="inherit">Auto-scroll</Text>
                  </Flex>
                  <Button onClick={() => activeView === 'shell' ? setShellLogs([]) : setClientStdout([])} variant="secondary" size="sm">
                    {activeView === 'shell' ? 'FLUSH TTY' : 'FLUSH LOGS'}
                  </Button>
                </Flex>
              </Flex>

              <Box className="og-terminal flex-1 min-h-0 flex flex-col relative group">
                <Header className="og-terminal-header border-b border-slate-800/50 bg-slate-900/80 backdrop-blur-sm shrink-0">
                  <Flex align="center" gap={4}>
                    <Flex gap={1.5}>
                      <Box className="w-2.5 h-2.5 rounded-full bg-rose-500/30" />
                      <Box className="w-2.5 h-2.5 rounded-full bg-amber-500/30" />
                      <Box className="w-2.5 h-2.5 rounded-full bg-emerald-500/30" />
                    </Flex>
                    <Text variant="caption" color="#475569">Session: {device.id}</Text>
                  </Flex>
                  <Text variant="mono" color="#475569" className="text-[10px]">
                    {activeView === 'shell' ? `${shellLogs.length} entries` : `${clientStdout.length} entries`}
                  </Text>
                </Header>

                <Box ref={scrollContainerRef as any} className="flex-1 overflow-y-auto p-6 bg-slate-950/95 scroll-smooth custom-scrollbar">
                  <Box className="min-h-full">
                    {activeView === 'shell' ? (
                      shellLogs.length === 0 ? (
                        <Text variant="mono" color="#334155" className="italic">Tunnel established. Waiting for remote command input...</Text>
                      ) : (
                        shellLogs.map(log => <ShellLogEntry key={log.id} log={log} />)
                      )
                    ) : (
                      clientStdout.length === 0 ? (
                        <Text variant="mono" color="#334155" className="italic">Awaiting binary telemetry stream from client binary...</Text>
                      ) : (
                        clientStdout.map(log => <StdoutLogEntry key={log.id} log={log} />)
                      )
                    )}
                  </Box>
                </Box>
              </Box>

              {activeView === 'shell' && (
                <Surface variant="elevated" className="bg-slate-950 p-6 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden ring-1 ring-white/5">
                   <Box className="absolute top-0 left-0 w-1 h-full bg-blue-600" />
                   <Flex align="center" gap={4}>
                     <Text variant="mono" weight="bold" color="#3b82f6" className="text-sm shrink-0 select-none">$</Text>
                     <input 
                       ref={shellInputRef}
                       value={shellInput} 
                       onChange={e => setShellInput(e.target.value)} 
                       onKeyDown={e => e.key === 'Enter' && executeShellCommand()} 
                       placeholder="Enter host instructions (e.g. systemctl status, ps aux, cat /proc/meminfo)..." 
                       className="flex-1 bg-transparent border-none outline-none text-emerald-400 font-mono text-sm placeholder:text-slate-800 focus:ring-0" 
                     />
                     <Flex align="center" gap={3} className="shrink-0 opacity-40 group-hover:opacity-100 transition-opacity">
                        <Text variant="caption" color="#475569" className="text-[9px]">↵ SEND</Text>
                     </Flex>
                   </Flex>
                </Surface>
              )}
            </Stack>
          )}

          {activeView === 'protocol' && <ProtocolInspector deviceId={device.id} />}
        </Main>
      </Animate>
    </Box>
  );
};

export default DeviceDetailsModal;
