
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import DeviceList from './components/DeviceList';
import DeviceDetailsModal from './components/DeviceDetailsModal';
import TelegramBot from './components/TelegramBot';
import ClientBuilder from './components/ClientBuilder';
import SystemConsole from './components/SystemConsole';
import { GlobalStyles } from './components/GlobalStyles';
import { Card, NotificationToast } from './components/ThemedUI';
import { MOCK_DEVICES } from './services/mockData';
import { Device, DeviceStatus, RemoteActionType, CommandResult, TransportType, Notification } from './types';
import { commandServer } from './services/commandServerService';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'devices' | 'settings' | 'telegram' | 'builder' | 'console'>('dashboard');
  const [devices, setDevices] = useState<Device[]>(MOCK_DEVICES.map(d => ({ ...d, preferredTransport: TransportType.TCP })));
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const addNotification = useCallback((type: Notification['type'], title: string, message: string) => {
    const id = Math.random().toString(36).substr(2, 9);
    setNotifications(prev => [...prev, { id, type, title, message }]);
  }, []);

  const dismissNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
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
      <div className="og-layout">
        <Sidebar 
          activeTab={activeTab === 'telegram' || activeTab === 'builder' || activeTab === 'console' ? 'settings' : activeTab as any} 
          setActiveTab={(tab) => setActiveTab(tab as any)} 
        />
        
        <main className="flex-1 h-screen overflow-y-auto relative">
          {/* Global Notification Center */}
          <div className="fixed top-8 right-8 z-[999] flex flex-col space-y-4 pointer-events-none">
            {notifications.map(n => (
              <NotificationToast key={n.id} notification={n} onDismiss={dismissNotification} />
            ))}
          </div>

          <div className="og-header">
            <div className="flex items-center space-x-6">
               <button onClick={() => setActiveTab('dashboard')} className={`text-sm font-bold transition-colors ${activeTab === 'dashboard' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>OVERVIEW</button>
               <button onClick={() => setActiveTab('devices')} className={`text-sm font-bold transition-colors ${activeTab === 'devices' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>ENDPOINTS</button>
               <button onClick={() => setActiveTab('builder')} className={`text-sm font-bold transition-colors ${activeTab === 'builder' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>BUILD ENGINE</button>
               <button onClick={() => setActiveTab('telegram')} className={`flex items-center space-x-2 text-sm font-bold transition-colors ${activeTab === 'telegram' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>
                 <span>TELEGRAM BOT</span>
                 <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               </button>
               <button onClick={() => setActiveTab('console')} className={`text-sm font-bold transition-colors ${activeTab === 'console' ? 'text-blue-600' : 'text-slate-400 hover:text-slate-600'}`}>CONSOLE</button>
            </div>
            <div className="og-badge og-badge-online px-3 py-1.5 border border-emerald-200 font-bold text-[10px]">
              BUILDER NODES: ONLINE
            </div>
          </div>

          <div className="p-8 max-w-[1400px] mx-auto">
            {activeTab === 'dashboard' && <Dashboard devices={devices} />}
            {activeTab === 'devices' && <DeviceList devices={filteredDevices} onSelectDevice={setSelectedDevice} />}
            {activeTab === 'telegram' && <TelegramBot devices={devices} onTriggerAction={(id, action) => executeRemoteAction(id, action as any, undefined, 'TELEGRAM_BOT')} />}
            {activeTab === 'builder' && <ClientBuilder onNotify={addNotification} />}
            {activeTab === 'console' && <SystemConsole />}
            {activeTab === 'settings' && (
              <Card className="text-center py-12">
                 <h2 className="text-xl font-bold">Global System Settings</h2>
                 <p className="text-slate-500 mt-2">Manage encryption headers, protocol MTUs, and webhook destinations.</p>
              </Card>
            )}
          </div>

          {activeSelectedDevice && (
            <DeviceDetailsModal 
              device={activeSelectedDevice} 
              onClose={() => setSelectedDevice(null)}
              onExecuteAction={executeRemoteAction}
            />
          )}
        </main>
      </div>
    </>
  );
};

export default App;
