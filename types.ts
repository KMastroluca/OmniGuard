
export enum DeviceStatus {
  ONLINE = 'ONLINE',
  OFFLINE = 'OFFLINE',
  WARNING = 'WARNING'
}

export enum TransportType {
  TCP = 'TCP',
  UDP = 'UDP',
  HTTP = 'HTTP',
  WEBSOCKET = 'WS',
  XMPP = 'XMPP'
}

export enum PlatformType {
  WINDOWS = 'Windows',
  MACOS = 'macOS',
  LINUX = 'Linux',
  ANDROID = 'Android',
  IOS = 'iOS'
}

export enum ArchitectureType {
  X64 = 'x86_64',
  ARM64 = 'ARM64',
  X86 = 'x86'
}

export interface AppProcess {
  name: string;
  cpu: number;
  memory: number;
  status: 'Running' | 'Suspended' | 'Background';
  isSystem?: boolean;
}

export interface DeviceTelemetry {
  cpu: number;
  memory: number;
  networkUp: number; // KB/s
  networkDown: number; // KB/s
}

export type RemoteActionType = 
  | 'RESTART' 
  | 'SHUTDOWN' 
  | 'CUSTOM_COMMAND'
  | 'SEND_SMS'
  | 'MAKE_CALL'
  | 'INSTALL_APP'
  | 'REMOVE_APP'
  | 'TERMINATE_PROCESS'
  | 'WIPE_DATA'
  | 'TOGGLE_GPS';

export interface CommandResult {
  timestamp: string;
  action: string;
  status: 'SUCCESS' | 'FAILED' | 'PENDING';
  message: string;
  source?: 'WEB_CONSOLE' | 'TELEGRAM_BOT';
}

export interface Notification {
  id: string;
  type: 'SUCCESS' | 'ERROR' | 'INFO' | 'WARNING';
  title: string;
  message: string;
  duration?: number;
}

export interface SMSMessage {
  id: string;
  from: string;
  content: string;
  timestamp: string;
  isSent: boolean;
}

export interface MobileData {
  gps: { lat: number; lng: number; accuracy: number };
  callStatus: 'IDLE' | 'DIALING' | 'ACTIVE' | 'ON_HOLD';
  activeCallNumber?: string;
  smsHistory: SMSMessage[];
  keylogs: string[];
  actionLog: { timestamp: string; action: string }[];
}

export interface TelegramMessage {
  id: string;
  user: string;
  text: string;
  timestamp: string;
  isBotResponse: boolean;
}

export interface Device {
  id: string;
  name: string;
  status: DeviceStatus;
  os: string;
  architecture: string;
  uptime: string;
  ipAddress: string;
  currentTelemetry: DeviceTelemetry;
  history: DeviceTelemetry[];
  apps: AppProcess[];
  lastCommand?: CommandResult;
  preferredTransport: TransportType;
  mobileData?: MobileData;
}

export interface DashboardStats {
  totalEnrolled: number;
  onlineCount: number;
  warningCount: number;
  averageCpu: number;
  averageMemory: number;
}
