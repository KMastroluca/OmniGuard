
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import DeviceList from './components/DeviceList';
import DeviceDetailsModal from './components/DeviceDetailsModal';
import TelegramBot from './components/TelegramBot';
import ClientBuilder from './components/ClientBuilder';
import SystemConsole from './components/SystemConsole';
import Settings from './components/Settings';
import CommandPalette from './components/CommandPalette';
import { GlobalStyles } from './components/GlobalStyles';
import { Card, NotificationToast } from './components/ThemedUI';
import { MOCK_DEVICES } from './services/mockData';
import { Device, DeviceStatus, RemoteActionType, CommandResult, TransportType, Notification } from './types';
import { commandServer } from './services/commandServerService';
import { Box } from '../primitives/Box';
import { Flex } from '../primitives/Flex';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';
import { LayoutStyles as S, TabStyles as TS } from '../styles/ui';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'devices' | 'settings' | 'telegram' | 'builder' | 'console'>('dashboard');
  const [devices, setDevices] = useState<Device[]>(MOCK_DEVICES.map(d => ({ ...d, preferredTransport: TransportType.TCP })));
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);

  const addNotification = useCallback((type: Notification['type'], title: string, message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, type, title, message }]);
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setDevices(currentDevices => 
        currentDevices.map(device => {
          if (device.status === DeviceStatus.OFFLINE) return device;
          
          const t = device.preferredTransport;
          if (Math.random() > 0.8) commandServer.sendHeartbeat(device.id, t);

          const newTelemetry = {
            cpu: Math.max(0, Math.min(100, device.currentTelemetry.cpu + (Math.random() * 6 - 3))),
            memory: Math.max(0, Math.min(100, device.currentTelemetry.memory + (Math.random() * 2 - 1))),
            networkUp: Math.max(0, device.currentTelemetry.networkUp + (Math.random() * 40 - 20)),
            networkDown: Math.max(0, device.currentTelemetry.networkDown + (Math.random() * 100 - 50))
          };

          if (Math.random() > 0.6) commandServer.sendTelemetry(device.id, newTelemetry, t);

          return {
            ...device,
            currentTelemetry: newTelemetry,
            history: [...device.history.slice(1), newTelemetry]
          };
        })
      );
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const executeRemoteAction = useCallback(async (deviceId: string, action: RemoteActionType, payload?: string, source: any = 'WEB_CONSOLE'): Promise<CommandResult> => {
    try {
      const result = await commandServer.sendCommand(deviceId, action, payload, source);

      setDevices(prev => prev.map(d => {
        if (d.id === deviceId) {
          let newStatus = d.status;
          let newApps = [...d.apps];
          
          if (result.status === 'SUCCESS') {
            if (action === 'SHUTDOWN') {
              newStatus = DeviceStatus.OFFLINE;
            } else if (action === 'TERMINATE_PROCESS' && payload) {
              newApps = d.apps.filter(app => app.name !== payload);
            } else if (action === 'REMOVE_APP' && payload) {
              newApps = d.apps.filter(app => app.name !== payload);
            }
          }
          
          return { ...d, lastCommand: result, status: newStatus, apps: newApps };
        }
        return d;
      }));

      if (result.status === 'SUCCESS') {
        addNotification('SUCCESS', 'Command Executed', `${action} was successfully acknowledged by ${deviceId}.`);
      } else {
        addNotification('ERROR', 'Execution Failed', result.message || `The remote device rejected the ${action} signal.`);
      }

      return result;
    } catch (err: any) {
      const errorMsg = err?.message || 'The C2 uplink was interrupted. Command not delivered.';
      addNotification('ERROR', 'Uplink Error', errorMsg);
      return {
        timestamp: new Date().toLocaleTimeString(),
        action,
        status: 'FAILED',
        message: errorMsg
      };
    }
  }, [addNotification]);

  const filteredDevices = useMemo(() => devices.filter(d => 
    d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.ipAddress.includes(searchQuery)
  ), [devices, searchQuery]);

  const activeSelectedDevice = selectedDevice ? devices.find(d => d.id === selectedDevice.id) || selectedDevice : null;

  return (
    <>
      <GlobalStyles />
      <Box className={S.root}>
        <Sidebar 
          activeTab={activeTab as any} 
          setActiveTab={(tab) => setActiveTab(tab as any)} 
        />
        
        <Box as="main" className={S.main}>
          <Stack space={4} className={S.notificationContainer}>
            {notifications.map(n => <NotificationToast key={n.id} notification={n} onDismiss={dismissNotification} />)}
          </Stack>

          <Flex as="header" align="center" justify="between" className={S.header}>
            <Flex gap={6}>
               <button onClick={() => setActiveTab('dashboard')} className={TS.button(activeTab === 'dashboard')}>OVERVIEW</button>
               <button onClick={() => setActiveTab('devices')} className={TS.button(activeTab === 'devices')}>ENDPOINTS</button>
               <button onClick={() => setActiveTab('builder')} className={TS.button(activeTab === 'builder')}>BUILD ENGINE</button>
               <Flex align="center" gap={2} as="button" onClick={() => setActiveTab('telegram')} className={TS.button(activeTab === 'telegram')}>
                 <Text variant="caption" as="span" weight="black" color="inherit">TELEGRAM BOT</Text>
                 <Box className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
               </Flex>
               <button onClick={() => setActiveTab('console')} className={TS.button(activeTab === 'console')}>CONSOLE</button>
               <button onClick={() => setActiveTab('settings')} className={TS.button(activeTab === 'settings')}>SETTINGS</button>
            </Flex>
            <Flex align="center" gap={4}>
              <Box className="px-3 py-1 bg-slate-100 rounded-lg border border-slate-200 hidden md:block">
                <Text variant="caption" color="#94a3b8">Press ⌘K to search</Text>
              </Box>
              <Box className="og-badge og-badge-online px-3 py-1.5 border border-emerald-200">
                <Text variant="caption" weight="black" color="#059669">MASTER NODE: ACTIVE</Text>
              </Box>
            </Flex>
          </Flex>

          <Box className={S.content}>
            {activeTab === 'dashboard' && <Dashboard devices={devices} />}
            {activeTab === 'devices' && <DeviceList devices={filteredDevices} onSelectDevice={setSelectedDevice} />}
            {activeTab === 'telegram' && <TelegramBot devices={devices} onTriggerAction={(id, action) => executeRemoteAction(id, action as any, undefined, 'TELEGRAM_BOT')} />}
            {activeTab === 'builder' && <ClientBuilder onNotify={addNotification} />}
            {activeTab === 'console' && <SystemConsole />}
            {activeTab === 'settings' && <Settings />}
          </Box>

          {activeSelectedDevice && (
            <DeviceDetailsModal 
              device={activeSelectedDevice} 
              onClose={() => setSelectedDevice(null)}
              onExecuteAction={executeRemoteAction}
            />
          )}

          <CommandPalette 
            isOpen={isPaletteOpen} 
            onClose={() => setIsPaletteOpen(false)}
            devices={devices}
            onSelectDevice={setSelectedDevice}
            onNavigate={(tab) => setActiveTab(tab as any)}
          />
        </Box>
      </Box>
    </>
  );
};

export default App;
