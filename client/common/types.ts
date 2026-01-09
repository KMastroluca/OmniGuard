
import { TransportType, RemoteActionType } from '../../types';

export interface ClientConfig {
  serverIp: string;
  ports: Record<TransportType, number>;
  deviceId: string;
  version: string;
  permissions: string[];
}

export interface IPlatformShim {
  getSystemInfo(): Promise<{ cpu: number; memory: number; uptime: string }>;
  getNetworkStats(): Promise<{ up: number; down: number }>;
  executeAction(action: RemoteActionType, payload?: string): Promise<string>;
  getLocation?(): Promise<{ lat: number; lng: number; accuracy: number }>;
}
