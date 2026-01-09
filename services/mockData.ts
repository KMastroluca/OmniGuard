
import { Device, DeviceStatus, DeviceTelemetry, AppProcess, TransportType, MobileData } from '../types';

const OS_VARIANTS = ["Windows 11 Pro", "macOS Sonoma", "Ubuntu 22.04 LTS", "Windows Server 2022", "Debian 12"];
const APP_NAMES = ["Chrome", "VS Code", "Docker Desktop", "Slack", "Zoom", "PostgreSQL", "Node.js", "Terminal", "System Idle", "Security Agent"];
const MOBILE_APP_NAMES = ["WhatsApp", "Instagram", "Facebook", "Gmail", "System UI", "Settings", "Camera", "Messages", "Maps", "Banking App"];

const generateRandomApps = (isMobile: boolean = false): AppProcess[] => {
  const names = isMobile ? MOBILE_APP_NAMES : APP_NAMES;
  return names.map((name): AppProcess => ({
    name,
    cpu: Math.floor(Math.random() * 15),
    memory: Math.floor(Math.random() * (isMobile ? 300 : 800)) + 50,
    status: Math.random() > 0.1 ? 'Running' : 'Suspended',
    isSystem: Math.random() > 0.8
  })).sort((a, b) => b.cpu - a.cpu);
};

const generateHistory = (): DeviceTelemetry[] => {
  return Array.from({ length: 20 }, () => ({
    cpu: Math.floor(Math.random() * 100),
    memory: Math.floor(Math.random() * 100),
    networkUp: Math.floor(Math.random() * 500),
    networkDown: Math.floor(Math.random() * 2000),
  }));
};

const generateMobileData = (): MobileData => ({
  gps: { lat: 37.7749 + (Math.random() - 0.5) * 0.1, lng: -122.4194 + (Math.random() - 0.5) * 0.1, accuracy: 5 },
  callStatus: 'IDLE',
  smsHistory: [
    { id: '1', from: '+15550192', content: 'Verification code: 8821', timestamp: '10:45 AM', isSent: false },
    { id: '2', from: '+15550122', content: 'Meeting moved to 3PM', timestamp: 'Yesterday', isSent: false },
    { id: '3', from: 'OmniGuard', content: 'System update available', timestamp: '2 days ago', isSent: true },
  ],
  keylogs: [
    "user_login_admin", "p@ssw0rd123", "search: how to hide files", "typing in WhatsApp..."
  ],
  actionLog: [
    { timestamp: '11:00 AM', action: 'Opened Camera' },
    { timestamp: '10:55 AM', action: 'Screen Unlocked' },
    { timestamp: '10:30 AM', action: 'Connected to WiFi: Guest_Net' },
  ]
});

export const MOCK_DEVICES: Device[] = [
  {
    id: "DEV-001",
    name: "Engineering-WS-01",
    status: DeviceStatus.ONLINE,
    os: "Windows 11 Pro",
    architecture: "x64",
    uptime: "12d 4h 22m",
    ipAddress: "192.168.1.45",
    currentTelemetry: { cpu: 24, memory: 62, networkUp: 45, networkDown: 120 },
    history: generateHistory(),
    apps: generateRandomApps(),
    preferredTransport: TransportType.TCP
  },
  {
    id: "DEV-002",
    name: "Marketing-MBP-14",
    status: DeviceStatus.ONLINE,
    os: "macOS Sonoma",
    architecture: "ARM64 (M2)",
    uptime: "2d 18h 05m",
    ipAddress: "192.168.1.102",
    currentTelemetry: { cpu: 8, memory: 44, networkUp: 12, networkDown: 400 },
    history: generateHistory(),
    apps: generateRandomApps(),
    preferredTransport: TransportType.WEBSOCKET
  },
  {
    id: "DEV-003",
    name: "Build-Server-Linux",
    status: DeviceStatus.WARNING,
    os: "Ubuntu 22.04 LTS",
    architecture: "x64",
    uptime: "156d 12h 30m",
    ipAddress: "10.0.0.54",
    currentTelemetry: { cpu: 92, memory: 88, networkUp: 1200, networkDown: 850 },
    history: generateHistory(),
    apps: generateRandomApps(),
    preferredTransport: TransportType.UDP
  },
  {
    id: "DEV-004",
    name: "HR-Laptop-04",
    status: DeviceStatus.OFFLINE,
    os: "Windows 11 Pro",
    architecture: "x64",
    uptime: "0m",
    ipAddress: "192.168.1.22",
    currentTelemetry: { cpu: 0, memory: 0, networkUp: 0, networkDown: 0 },
    history: generateHistory(),
    apps: [],
    preferredTransport: TransportType.HTTP
  },
  {
    id: "DEV-005",
    name: "CEO-iPad-Pro",
    status: DeviceStatus.ONLINE,
    os: "iPadOS 17",
    architecture: "ARM64",
    uptime: "5h 12m",
    ipAddress: "192.168.5.11",
    currentTelemetry: { cpu: 15, memory: 30, networkUp: 5, networkDown: 20 },
    history: generateHistory(),
    apps: generateRandomApps(true),
    preferredTransport: TransportType.TCP,
    mobileData: generateMobileData()
  },
  {
    id: "DEV-006",
    name: "Field-Agent-S24",
    status: DeviceStatus.ONLINE,
    os: "Android 14",
    architecture: "ARM64",
    uptime: "14h 44m",
    ipAddress: "172.16.2.88",
    currentTelemetry: { cpu: 44, memory: 72, networkUp: 150, networkDown: 800 },
    history: generateHistory(),
    apps: generateRandomApps(true),
    preferredTransport: TransportType.WEBSOCKET,
    mobileData: generateMobileData()
  }
];
