
import { OmniCore } from '../common/core';
import { IPlatformShim } from '../common/types';
import * as fs from 'node:fs';
import { exec } from 'node:child_process';
import { RemoteActionType } from '../../types';

/**
 * Linux Platform Shim
 * A robust implementation that interfaces directly with the Linux kernel via /proc.
 * Handles system metrics and secure remote command execution.
 */
class LinuxPlatformShim implements IPlatformShim {
  private lastCpuStats: { total: number; idle: number } | null = null;
  private lastNetStats: { rx: number; tx: number; time: number } | null = null;

  /**
   * Reads /proc/stat to calculate CPU load percentage.
   */
  private async getCpuLoad(): Promise<number> {
    try {
      const data = fs.readFileSync('/proc/stat', 'utf8');
      const lines = data.split('\n');
      const cpuLine = lines.find(l => l.startsWith('cpu '));
      if (!cpuLine) return 0;

      const parts = cpuLine.split(/\s+/).slice(1).map(Number);
      const idle = parts[3];
      const total = parts.reduce((acc, curr) => acc + curr, 0);

      if (this.lastCpuStats) {
        const idleDiff = idle - this.lastCpuStats.idle;
        const totalDiff = total - this.lastCpuStats.total;
        this.lastCpuStats = { total, idle };
        return Math.max(0, Math.min(100, (1 - idleDiff / totalDiff) * 100));
      }

      this.lastCpuStats = { total, idle };
      return 0;
    } catch (e) {
      console.error('[LinuxShim] Error reading /proc/stat:', e);
      return 0;
    }
  }

  /**
   * Reads /proc/meminfo to calculate memory usage percentage.
   */
  private getMemoryUsage(): number {
    try {
      const data = fs.readFileSync('/proc/meminfo', 'utf8');
      const totalMatch = data.match(/MemTotal:\s+(\d+)\s+kB/);
      const freeMatch = data.match(/MemFree:\s+(\d+)\s+kB/);
      const buffersMatch = data.match(/Buffers:\s+(\d+)\s+kB/);
      const cachedMatch = data.match(/Cached:\s+(\d+)\s+kB/);

      if (!totalMatch || !freeMatch) return 0;

      const total = parseInt(totalMatch[1]);
      const free = parseInt(freeMatch[1]);
      const buffers = buffersMatch ? parseInt(buffersMatch[1]) : 0;
      const cached = cachedMatch ? parseInt(cachedMatch[1]) : 0;

      const used = total - (free + buffers + cached);
      return Math.max(0, Math.min(100, (used / total) * 100));
    } catch (e) {
      console.error('[LinuxShim] Error reading /proc/meminfo:', e);
      return 0;
    }
  }

  /**
   * Reads /proc/uptime to get system uptime string.
   */
  private getUptime(): string {
    try {
      const data = fs.readFileSync('/proc/uptime', 'utf8');
      const seconds = parseFloat(data.split(' ')[0]);
      
      const d = Math.floor(seconds / (3600 * 24));
      const h = Math.floor((seconds % (3600 * 24)) / 3600);
      const m = Math.floor((seconds % 3600) / 60);

      return `${d}d ${h}h ${m}m`;
    } catch (e) {
      return "Unknown";
    }
  }

  /**
   * Implementation of IPlatformShim.getSystemInfo
   */
  async getSystemInfo() {
    return {
      cpu: await this.getCpuLoad(),
      memory: this.getMemoryUsage(),
      uptime: this.getUptime()
    };
  }

  /**
   * Implementation of IPlatformShim.getNetworkStats
   * Reads /proc/net/dev to calculate RX/TX rates.
   */
  async getNetworkStats() {
    try {
      const data = fs.readFileSync('/proc/net/dev', 'utf8');
      const lines = data.split('\n');
      
      // Focus on eth0 or wlan0, or sum all non-lo interfaces
      let totalRx = 0;
      let totalTx = 0;

      lines.slice(2).forEach(line => {
        const parts = line.trim().split(/\s+/);
        if (parts.length < 10 || parts[0].startsWith('lo:')) return;
        totalRx += parseInt(parts[1]); // RX bytes
        totalTx += parseInt(parts[9]); // TX bytes
      });

      const now = Date.now();
      if (this.lastNetStats) {
        const timeDiff = (now - this.lastNetStats.time) / 1000;
        const rxRate = (totalRx - this.lastNetStats.rx) / 1024 / timeDiff; // KB/s
        const txRate = (totalTx - this.lastNetStats.tx) / 1024 / timeDiff; // KB/s
        this.lastNetStats = { rx: totalRx, tx: totalTx, time: now };
        return { up: Math.max(0, txRate), down: Math.max(0, rxRate) };
      }

      this.lastNetStats = { rx: totalRx, tx: totalTx, time: now };
      return { up: 0, down: 0 };
    } catch (e) {
      return { up: 0, down: 0 };
    }
  }

  /**
   * Implementation of IPlatformShim.executeAction
   * Uses node:child_process to execute commands.
   * Handles root privileges if configured in the build permissions.
   */
  async executeAction(action: RemoteActionType, payload?: string): Promise<string> {
    const config = (window as any).OMNI_BUILD_CONFIG || {};
    const hasRoot = config.permissions?.includes('root_privileges');
    
    let command = '';
    switch (action) {
      case 'RESTART': command = 'reboot'; break;
      case 'SHUTDOWN': command = 'shutdown -h now'; break;
      case 'CUSTOM_COMMAND': command = payload || ''; break;
      case 'TERMINATE_PROCESS': command = `pkill -f "${payload}"`; break;
      default:
        return `Action ${action} not implemented for Linux native shim.`;
    }

    if (!command) return "Error: No command specified.";

    // Prepend sudo if root privileges are required and allowed
    const finalCommand = hasRoot ? `sudo ${command}` : command;

    return new Promise((resolve, reject) => {
      exec(finalCommand, (error, stdout, stderr) => {
        if (error) {
          resolve(`Error: ${error.message}${stderr ? ' | ' + stderr : ''}`);
          return;
        }
        resolve(stdout || stderr || "Command executed with no output.");
      });
    });
  }
}

// Config is injected by the builder as a global constant OMNI_BUILD_CONFIG
const config = (window as any).OMNI_BUILD_CONFIG || {
  serverIp: '127.0.0.1',
  ports: { TCP: 443, UDP: 53, WS: 8080, HTTP: 80, XMPP: 5222 },
  deviceId: 'LIN-' + Math.random().toString(36).substr(2, 5).toUpperCase(),
  version: '1.5.0-linux-native',
  permissions: ['files', 'shell', 'root_privileges']
};

const LinuxShim = new LinuxPlatformShim();
const client = new OmniCore(config, LinuxShim);

// Initialize client
client.start().catch(err => {
  console.error('[OmniGuard] Failed to start Linux client:', err);
});
