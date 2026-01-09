
import { PacketProtocol, PacketType } from './packetProtocol';
import { CommandResult, RemoteActionType, TransportType } from '../types';

export type NetworkLogHandler = (direction: 'TX' | 'RX', hex: string, type: string, transport: TransportType) => void;
export type StdoutHandler = (source: 'SERVER' | 'CLIENT', deviceId: string | 'GLOBAL', message: string, level: 'INFO' | 'WARN' | 'ERR' | 'DEBUG') => void;

class CommandServerService {
  private logHandlers: Set<NetworkLogHandler> = new Set();
  private stdoutHandlers: Set<StdoutHandler> = new Set();
  private activeTransport: TransportType = TransportType.TCP;

  onPacket(handler: NetworkLogHandler) {
    this.logHandlers.add(handler);
    return () => {
      this.logHandlers.delete(handler);
    };
  }

  onStdout(handler: StdoutHandler) {
    this.stdoutHandlers.add(handler);
    return () => {
      this.stdoutHandlers.delete(handler);
    };
  }

  setTransport(transport: TransportType) {
    this.activeTransport = transport;
  }

  private broadcast(direction: 'TX' | 'RX', buffer: ArrayBuffer, type: string, transportOverride?: TransportType) {
    const hex = PacketProtocol.toHex(buffer);
    const transport = transportOverride || this.activeTransport;
    this.logHandlers.forEach(h => h(direction, hex, type, transport));
  }

  public logStdout(source: 'SERVER' | 'CLIENT', deviceId: string | 'GLOBAL', message: string, level: 'INFO' | 'WARN' | 'ERR' | 'DEBUG' = 'INFO') {
    this.stdoutHandlers.forEach(h => h(source, deviceId, message, level));
  }

  async sendCommand(deviceId: string, action: RemoteActionType, payload?: string, source: 'WEB_CONSOLE' | 'TELEGRAM_BOT' = 'WEB_CONSOLE'): Promise<CommandResult> {
    this.logStdout('SERVER', 'GLOBAL', `Dispatching ${action} command to ${deviceId} via ${source}`, 'INFO');
    
    const commandPacket = PacketProtocol.encode(PacketType.COMMAND, deviceId, { action, payload, source });
    this.broadcast('TX', commandPacket, 'COMMAND');

    // Transport simulation latency variations
    const delay = this.activeTransport === TransportType.UDP ? 400 : 1200;
    await new Promise(r => setTimeout(r, delay));

    const isSuccess = Math.random() > 0.05; // High success rate
    const responseData = {
      status: isSuccess ? 'SUCCESS' : 'FAILED',
      message: isSuccess ? `${action} confirmed via ${this.activeTransport}.` : `Connection reset on ${this.activeTransport}.`,
      timestamp: new Date().toLocaleTimeString()
    };

    if (isSuccess) {
      this.logStdout('SERVER', 'GLOBAL', `Received positive ACK from ${deviceId} for ${action}`, 'INFO');
      this.logStdout('CLIENT', deviceId, `Process [${action}] executed successfully. Exit code: 0`, 'DEBUG');
    } else {
      this.logStdout('SERVER', 'GLOBAL', `Failed to receive ACK from ${deviceId} for ${action}. Retrying...`, 'ERR');
      this.logStdout('CLIENT', deviceId, `FATAL: Command execution pipeline crashed during [${action}]`, 'ERR');
    }

    const responsePacket = PacketProtocol.encode(PacketType.COMMAND_RESPONSE, deviceId, responseData);
    this.broadcast('RX', responsePacket, 'CMD_RESP');

    return {
      timestamp: responseData.timestamp,
      action: action === 'CUSTOM_COMMAND' ? `EXEC: ${payload}` : action,
      status: responseData.status as any,
      message: responseData.message,
      source
    };
  }

  async executeHostCommand(cmd: string) {
    const args = cmd.split(' ');
    const primary = args[0].toLowerCase();

    switch (primary) {
      case 'help':
        this.logStdout('SERVER', 'GLOBAL', 'Available Master Commands:', 'INFO');
        this.logStdout('SERVER', 'GLOBAL', '  status          - Show C2 master node health', 'INFO');
        this.logStdout('SERVER', 'GLOBAL', '  list-devices    - List current connected device IDs', 'INFO');
        this.logStdout('SERVER', 'GLOBAL', '  broadcast [msg] - Send message to all active console listeners', 'INFO');
        this.logStdout('SERVER', 'GLOBAL', '  clear           - Flush current console buffer (virtual)', 'INFO');
        this.logStdout('SERVER', 'GLOBAL', '  uptime          - Show master node uptime', 'INFO');
        this.logStdout('SERVER', 'GLOBAL', '  whoami          - Current authorization context', 'INFO');
        break;
      case 'status':
        this.logStdout('SERVER', 'GLOBAL', 'HOST_STATUS: OPTIMAL | SERVICES: 12/12 ACTIVE | TUNNELS: 8 ESTABLISHED', 'INFO');
        break;
      case 'uptime':
        this.logStdout('SERVER', 'GLOBAL', 'Master Node Uptime: 42 days, 18 hours, 4 minutes', 'INFO');
        break;
      case 'whoami':
        this.logStdout('SERVER', 'GLOBAL', 'authorized_user: super_admin | context: global_master', 'DEBUG');
        break;
      case 'broadcast':
        const msg = args.slice(1).join(' ');
        this.logStdout('SERVER', 'GLOBAL', `[BROADCAST] ${msg || 'Ping from master node.'}`, 'WARN');
        break;
      case 'list-devices':
        this.logStdout('SERVER', 'GLOBAL', 'Active Tunnels: [DEV-001, DEV-002, DEV-003, DEV-005, DEV-006]', 'INFO');
        break;
      default:
        // Simulate a fallback for unknown commands (mocking a shell)
        if (['ls', 'dir', 'ps', 'top', 'df'].includes(primary)) {
          this.logStdout('SERVER', 'GLOBAL', `Executing host primitive: ${primary}...`, 'DEBUG');
          await new Promise(r => setTimeout(r, 200));
          this.logStdout('SERVER', 'GLOBAL', `Host output from ${primary} captured successfully.`, 'INFO');
        } else {
          this.logStdout('SERVER', 'GLOBAL', `Unknown command: ${primary}. Type 'help' for available commands.`, 'ERR');
        }
    }
  }

  sendHeartbeat(deviceId: string, transport?: TransportType) {
    const packet = PacketProtocol.encode(PacketType.HEARTBEAT, deviceId, { uptime: Date.now() });
    this.broadcast('RX', packet, 'HEARTBEAT', transport);
    if (Math.random() > 0.95) {
       this.logStdout('SERVER', 'GLOBAL', `Keep-alive pulse received from ${deviceId} (${transport || this.activeTransport})`, 'DEBUG');
    }
  }

  sendTelemetry(deviceId: string, telemetry: any, transport?: TransportType) {
    const packet = PacketProtocol.encode(PacketType.TELEMETRY, deviceId, telemetry);
    this.broadcast('RX', packet, 'TELEMETRY', transport);
    
    // Simulate some random client stdout logs based on telemetry
    if (telemetry.cpu > 85) {
      this.logStdout('CLIENT', deviceId, `High CPU usage detected: ${telemetry.cpu.toFixed(1)}%. Throttling background workers...`, 'WARN');
    }
    if (Math.random() > 0.98) {
      this.logStdout('CLIENT', deviceId, `Periodic file system audit completed. Found 0 integrity violations.`, 'INFO');
    }
  }

  // Periodic simulated server background noise
  startServerSimulation() {
    setInterval(() => {
      const messages = [
        { msg: "Database cleanup routine finished. 14 expired sessions purged.", level: "INFO" },
        { msg: "Geo-IP database updated to latest version (v2.12.4).", level: "INFO" },
        { msg: "SSL certificate for C2 tunnel expires in 12 days. Renewal pending.", level: "WARN" },
        { msg: "Auto-balancing builder node load across 3 available clusters.", level: "DEBUG" }
      ];
      if (Math.random() > 0.8) {
        const pick = messages[Math.floor(Math.random() * messages.length)];
        this.logStdout('SERVER', 'GLOBAL', pick.msg, pick.level as any);
      }
    }, 10000);
  }
}

export const commandServer = new CommandServerService();
commandServer.startServerSimulation();
