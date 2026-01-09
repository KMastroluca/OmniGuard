
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { PlatformType, ArchitectureType, TransportType, Notification } from '../types';
import { Flex } from '../primitives/Flex';
import { Box } from '../primitives/Box';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';
import { Surface } from '../primitives/Surface';
import { Button } from '../primitives/Button';
import { Icon } from '../primitives/Icon';
import { Progress } from '../primitives/Progress';
import { Animate } from '../primitives/Animate';
import { Input, Select, Textarea } from '../primitives/Input';
import { Section, Header } from '../primitives/Layout';

const PLATFORMS = [
  { id: PlatformType.WINDOWS, icon: 'M1.5 10.5v9a1.5 1.5 0 001.5 1.5h18a1.5 1.5 0 001.5-1.5v-9m-21 0h21m-21 0v-9A1.5 1.5 0 013 1.5h18a1.5 1.5 0 011.5 1.5v9', ext: '.exe' },
  { id: PlatformType.MACOS, icon: 'M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zm1 14.5a1 1 0 11-2 0 1 1 0 012 0zm0-3.5a1 1 0 11-2 0 1 1 0 012 0zm0-3.5a1 1 0 11-2 0 1 1 0 012 0z', ext: '.pkg' },
  { id: PlatformType.LINUX, icon: 'M5.25 5.653c0-.856.917-1.398 1.667-.986l11.54 6.348a1.125 1.125 0 010 1.971l-11.54 6.347c-.75.412-1.667-.13-1.667-.986V5.653z', ext: '.bin' },
  { id: PlatformType.ANDROID, icon: 'M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3', ext: '.apk' },
  { id: PlatformType.IOS, icon: 'M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5', ext: '.ipa' },
];

interface PermissionDef { id: string; label: string; platforms: PlatformType[]; description: string; }

const PERMISSION_DEFINITIONS: PermissionDef[] = [
  { id: 'android.permission.CAMERA', label: 'Camera', platforms: [PlatformType.ANDROID], description: 'Access hardware camera' },
  { id: 'android.permission.RECORD_AUDIO', label: 'Record Audio', platforms: [PlatformType.ANDROID], description: 'Access hardware microphone' },
  { id: 'android.permission.READ_SMS', label: 'Read SMS', platforms: [PlatformType.ANDROID], description: 'Intercept incoming SMS messages' },
  { id: 'android.permission.ACCESS_FINE_LOCATION', label: 'Fine Location', platforms: [PlatformType.ANDROID], description: 'High-accuracy GPS tracking' },
  { id: 'android.permission.REQUEST_INSTALL_PACKAGES', label: 'Install Packages', platforms: [PlatformType.ANDROID], description: 'Allow remote APK installation' },
  { id: 'android.permission.READ_EXTERNAL_STORAGE', label: 'External Storage', platforms: [PlatformType.ANDROID], description: 'Read files from SD card/storage' },
  { id: 'NSCameraUsageDescription', label: 'Camera Usage', platforms: [PlatformType.IOS, PlatformType.MACOS], description: 'Privacy manifest for camera' },
  { id: 'NSMicrophoneUsageDescription', label: 'Mic Usage', platforms: [PlatformType.IOS, PlatformType.MACOS], description: 'Privacy manifest for mic' },
  { id: 'NSLocationAlwaysUsageDescription', label: 'Always Location', platforms: [PlatformType.IOS, PlatformType.MACOS], description: 'Background GPS access' },
  { id: 'com.apple.security.files.user-selected.read-write', label: 'Sandboxed Files', platforms: [PlatformType.MACOS], description: 'Read/Write outside sandbox' },
  { id: 'uac_bypass', label: 'UAC Elevation', platforms: [PlatformType.WINDOWS], description: 'Bypass User Account Control' },
  { id: 'root_privileges', label: 'Root Access', platforms: [PlatformType.LINUX], description: 'Execute with UID 0' },
  { id: 'file_system_global', label: 'Global FS', platforms: [PlatformType.WINDOWS, PlatformType.LINUX], description: 'Recursive disk access' },
];

interface ProvisioningFile { id: string; name: string; content: string; }
interface PlatformConfig { serverIp: string; ports: Record<string, number>; preferredTransport: TransportType; permissions: Record<string, boolean>; files: ProvisioningFile[]; }
interface LogEntry { message: string; isError?: boolean; isCommand?: boolean; timestamp: string; }
interface ClientBuilderProps { onNotify: (type: Notification['type'], title: string, message: string) => void; }

const DEFAULT_CONFIG: PlatformConfig = {
  serverIp: '45.77.112.4',
  ports: { TCP: 443, UDP: 53, WS: 8080, HTTP: 80, XMPP: 5222 },
  preferredTransport: TransportType.TCP,
  permissions: PERMISSION_DEFINITIONS.reduce((acc, p) => ({ ...acc, [p.id]: true }), {}),
  files: []
};

const ClientBuilder: React.FC<ClientBuilderProps> = ({ onNotify }) => {
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformType>(PlatformType.WINDOWS);
  const [arch, setArch] = useState<ArchitectureType>(ArchitectureType.X64);
  const [platformConfigs, setPlatformConfigs] = useState<Record<PlatformType, PlatformConfig>>({
    [PlatformType.WINDOWS]: { ...DEFAULT_CONFIG }, [PlatformType.MACOS]: { ...DEFAULT_CONFIG }, [PlatformType.LINUX]: { ...DEFAULT_CONFIG },
    [PlatformType.ANDROID]: { ...DEFAULT_CONFIG, preferredTransport: TransportType.WEBSOCKET }, [PlatformType.IOS]: { ...DEFAULT_CONFIG }
  });
  const currentConfig = platformConfigs[selectedPlatform];
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');
  const [isBuilding, setIsBuilding] = useState(false);
  const [buildProgress, setBuildProgress] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [buildArtifact, setBuildArtifact] = useState<string | null>(null);
  const logEndRef = useRef<HTMLElement>(null);

  useEffect(() => { logEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [logs]);
  const activePermissions = useMemo(() => PERMISSION_DEFINITIONS.filter(p => p.platforms.includes(selectedPlatform)), [selectedPlatform]);
  const updateConfig = (updates: Partial<PlatformConfig>) => setPlatformConfigs(prev => ({ ...prev, [selectedPlatform]: { ...prev[selectedPlatform], ...updates } }));
  const togglePermission = (id: string) => updateConfig({ permissions: { ...currentConfig.permissions, [id]: !currentConfig.permissions[id] } });
  
  const addProvisioningFile = () => {
    if (!newFileName.trim()) return;
    const file: ProvisioningFile = { id: Math.random().toString(36).substr(2, 9), name: newFileName, content: newFileContent };
    updateConfig({ files: [...currentConfig.files, file] });
    setNewFileName(''); setNewFileContent('');
  };

  const removeProvisioningFile = (id: string) => updateConfig({ files: currentConfig.files.filter(f => f.id !== id) });
  const addLog = useCallback((msg: string, options: { isError?: boolean; isCommand?: boolean } = {}) => {
    setLogs(prev => [...prev, { message: msg, isError: options.isError, isCommand: options.isCommand, timestamp: new Date().toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }) }]);
  }, []);

  const startBuild = () => {
    setIsBuilding(true); setBuildProgress(0); setLogs([]); setBuildArtifact(null);
    const enabledInPlatform = activePermissions.filter(p => currentConfig.permissions[p.id]).map(p => p.id);
    addLog(`>>> INITIALIZING MULTI-TARGET BUILD PIPELINE <<<`);
    addLog(`[Config] Platform: ${selectedPlatform.toUpperCase()}`);
    addLog(`[Config] Arch: ${arch}`);
    addLog(`[Config] Server: ${currentConfig.serverIp}`);
    const steps = [
      { p: 5, m: "> Auditing build host environment..." }, { p: 15, m: `> Loading platform entry points from /client/${selectedPlatform.toLowerCase()}/...` },
      { p: 35, m: "> Injecting Manifest Permissions into build symbols..." }, { p: 70, m: "> Applying LLVM-based Polymorphic Obfuscation layer..." },
      { p: 100, m: "> Build pipeline completed successfully." },
    ];
    let currentStep = 0;
    const interval = setInterval(() => {
      if (currentStep >= steps.length) {
        clearInterval(interval); setIsBuilding(false);
        const fileName = `OmniGuard_${selectedPlatform}_${arch.replace(/[^a-zA-Z0-9]/g, '_')}${PLATFORMS.find(p => p.id === selectedPlatform)?.ext}`;
        setBuildArtifact(fileName); onNotify('SUCCESS', 'Build Successful', `${fileName} is ready for deployment.`); return;
      }
      const step = steps[currentStep]; setBuildProgress(step.p); addLog(step.m); currentStep++;
    }, 400);
  };

  return (
    <Stack space={8} className="animate-in fade-in slide-in-from-bottom-4 duration-500 pb-20">
      <Header>
        <Text variant="h1">Endpoint Factory</Text>
        <Text variant="body">Consolidated multi-platform client builder with static endpoint injection.</Text>
      </Header>

      <Box className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Stack space={6} className="lg:col-span-2">
          {/* Target Selection */}
          <Surface variant="elevated" className="p-6">
            <Text variant="caption" weight="black" className="mb-4 block">1. Target Platform</Text>
            <Box className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              {PLATFORMS.map((p) => (
                <button
                  key={p.id}
                  disabled={isBuilding}
                  onClick={() => setSelectedPlatform(p.id)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border-2 transition-all ${
                    selectedPlatform === p.id ? 'border-blue-500 bg-blue-50 text-blue-600' : 'border-slate-100 text-slate-400 hover:border-blue-200'
                  } ${isBuilding ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  <Icon size={32}><path d={p.icon} /></Icon>
                  <Text variant="caption" weight="black" color="inherit" className="mt-2">{p.id}</Text>
                </button>
              ))}
            </Box>
          </Surface>

          {/* Server Config */}
          <Surface variant="elevated" className="p-6">
            <Text variant="caption" weight="black" className="mb-4 block">2. Server Uplink Configuration ({selectedPlatform})</Text>
            <Box className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Stack space={4}>
                <Box>
                  <Text variant="caption" weight="black" className="mb-2 block">Master C2 IP / Host</Text>
                  <Input disabled={isBuilding} value={currentConfig.serverIp} onChange={e => updateConfig({ serverIp: e.target.value })} />
                </Box>
                <Box>
                  <Text variant="caption" weight="black" className="mb-2 block">Preferred Transport</Text>
                  <Select disabled={isBuilding} value={currentConfig.preferredTransport} onChange={e => updateConfig({ preferredTransport: e.target.value as TransportType })}>
                    {Object.values(TransportType).map(t => <option key={t} value={t}>{t}</option>)}
                  </Select>
                </Box>
              </Stack>
              <Box>
                <Text variant="caption" weight="black" className="mb-2 block">Protocol Ports</Text>
                <Box className="grid grid-cols-3 gap-3">
                  {Object.entries(currentConfig.ports).map(([proto, port]) => (
                    <Box key={proto}>
                      <Text variant="caption" color="#94a3b8" className="text-[8px] mb-1 block">{proto}</Text>
                      <Input type="number" disabled={isBuilding} value={port} onChange={e => updateConfig({ ports: { ...currentConfig.ports, [proto]: +e.target.value } })} />
                    </Box>
                  ))}
                </Box>
              </Box>
            </Box>
          </Surface>

          {/* Permissions */}
          <Surface variant="elevated" className="p-6">
            <Text variant="caption" weight="black" className="mb-4 block">3. Manifest Permissions ({selectedPlatform})</Text>
            <Box className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activePermissions.length > 0 ? (
                activePermissions.map((p) => (
                  <label key={p.id} className={`flex items-start space-x-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-white border border-transparent hover:border-slate-200 transition-all ${isBuilding ? 'opacity-50 pointer-events-none' : ''}`}>
                    <Box className="pt-0.5">
                      <input type="checkbox" checked={currentConfig.permissions[p.id]} disabled={isBuilding} onChange={() => togglePermission(p.id)} className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500" />
                    </Box>
                    <Box>
                      <Text variant="body" weight="bold" color="#334155" className="text-xs uppercase tracking-tighter">{p.label}</Text>
                      <Text variant="mono" color="#94a3b8" className="text-[9px] mt-0.5 block">{p.id}</Text>
                    </Box>
                  </label>
                ))
              ) : (
                <Text variant="body" color="#94a3b8" className="col-span-full py-6 text-center italic text-xs">No configurable permissions required for this target.</Text>
              )}
            </Box>
          </Surface>

          {/* Provisioning Scripts */}
          <Surface variant="elevated" className="p-6">
            <Flex align="center" justify="between" className="mb-4">
              <Text variant="caption" weight="black">4. Provisioning Scripts & Assets</Text>
              <Text variant="caption" color="#94a3b8">{currentConfig.files.length} Assets Staged</Text>
            </Flex>
            <Stack space={4}>
              <Box className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Box className="md:col-span-1">
                  <Text variant="caption" weight="black" className="mb-2 block">File Name</Text>
                  <Input disabled={isBuilding} value={newFileName} onChange={e => setNewFileName(e.target.value)} placeholder="e.g. init.sh" />
                </Box>
                <Box className="md:col-span-2">
                  <Text variant="caption" weight="black" className="mb-2 block">Content</Text>
                  <Flex gap={2}>
                    <Textarea disabled={isBuilding} value={newFileContent} onChange={e => setNewFileContent(e.target.value)} placeholder="Script body..." className="h-[38px] py-2" />
                    <Button disabled={isBuilding || !newFileName} onClick={addProvisioningFile} className="px-4 h-[38px] shrink-0" icon={<Icon size={16}><path d="M12 4v16m8-8H4" /></Icon>} />
                  </Flex>
                </Box>
              </Box>
              {currentConfig.files.length > 0 && (
                <Surface variant="sunken" className="rounded-2xl overflow-hidden">
                  <Stack space={0}>
                    {currentConfig.files.map((file) => (
                      <Flex key={file.id} align="center" justify="between" className="p-3 border-b border-slate-100 last:border-0 hover:bg-white group">
                        <Flex align="center" gap={3}>
                          <Icon size={16} color="#94a3b8"><path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></Icon>
                          <Text variant="mono" weight="bold" color="#334155" className="text-xs">{file.name}</Text>
                          <Text variant="caption" color="#94a3b8" className="italic">({file.content.length} bytes)</Text>
                        </Flex>
                        <button disabled={isBuilding} onClick={() => removeProvisioningFile(file.id)} className="text-slate-300 hover:text-rose-500 opacity-0 group-hover:opacity-100">
                          <Icon size={16}><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></Icon>
                        </button>
                      </Flex>
                    ))}
                  </Stack>
                </Surface>
              )}
            </Stack>
          </Surface>

          <Button onClick={startBuild} disabled={isBuilding} size="lg" className="w-full bg-slate-900 hover:bg-black py-6">
            <Flex align="center" gap={3}>
              {isBuilding && <Box className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />}
              <Text variant="body" weight="black" color="white">{isBuilding ? `Baking Artifact... ${buildProgress}%` : 'Assemble Enrollment Package'}</Text>
            </Flex>
          </Button>
        </Stack>

        <Stack space={6}>
          <Box className="og-terminal h-[500px]">
            <Header className="og-terminal-header">
              <Text variant="caption" weight="black" color="#64748b">Build Output Pipeline</Text>
              {isBuilding && <Text variant="caption" weight="black" color="#10b981" className="animate-pulse">Live Output Stream</Text>}
            </Header>
            <Box ref={logEndRef as any} className="og-terminal-body p-6">
              {logs.length === 0 && <Text variant="body" color="#334155" className="italic">OmniGuard Builder Node v3.4.0 ready.</Text>}
              <Stack space={1}>
                {logs.map((log, i) => (
                  <Flex key={i} gap={2} className={`animate-in slide-in-from-left-2 duration-300 ${log.isError ? 'text-rose-400' : log.isCommand ? 'text-blue-400' : 'text-slate-400'}`}>
                    <Text variant="mono" className="opacity-50 shrink-0">[{log.timestamp}]</Text>
                    <Text variant="mono">{log.message}</Text>
                  </Flex>
                ))}
              </Stack>
            </Box>
          </Box>
          {buildArtifact && (
            <Animate type="zoom">
              <Surface variant="elevated" className="bg-emerald-50 border-emerald-200 p-6 shadow-lg shadow-emerald-500/10">
                <Flex align="center" gap={4}>
                  <Box className="w-12 h-12 bg-emerald-500 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/30">
                    <Icon size={24} color="white"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></Icon>
                  </Box>
                  <Box>
                    <Text variant="body" weight="bold" color="#064e3b" className="block text-xs">Artifact Signed & Ready</Text>
                    <Text variant="mono" color="#059669" className="text-[10px] truncate max-w-[150px] block">{buildArtifact}</Text>
                  </Box>
                </Flex>
              </Surface>
            </Animate>
          )}
        </Stack>
      </Box>
    </Stack>
  );
};

export default ClientBuilder;
