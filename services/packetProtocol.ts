
import { RemoteActionType, DeviceStatus } from '../types';

export enum PacketType {
  HEARTBEAT = 0x01,
  TELEMETRY = 0x02,
  COMMAND = 0x03,
  COMMAND_RESPONSE = 0x04,
}

export interface Packet {
  header: number[]; // [0x4F, 0x47]
  version: number;
  type: PacketType;
  deviceId: string; // 8 chars fixed
  payload: Uint8Array;
  checksum: number;
}

export class PacketProtocol {
  private static MAGIC = [0x4F, 0x47];
  private static VERSION = 0x01;

  static encode(type: PacketType, deviceId: string, data: any): ArrayBuffer {
    const encoder = new TextEncoder();
    const payload = encoder.encode(JSON.stringify(data));
    const deviceIdBytes = encoder.encode(deviceId.padEnd(8, ' ').slice(0, 8));
    
    // Total size: Magic(2) + Ver(1) + Type(1) + DeviceID(8) + Len(2) + Payload(N) + Checksum(1)
    const buffer = new ArrayBuffer(15 + payload.length);
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);

    // Header
    view.setUint8(0, this.MAGIC[0]);
    view.setUint8(1, this.MAGIC[1]);
    view.setUint8(2, this.VERSION);
    view.setUint8(3, type);

    // Device ID
    bytes.set(deviceIdBytes, 4);

    // Length
    view.setUint16(12, payload.length);

    // Payload
    bytes.set(payload, 14);

    // Checksum (XOR)
    let checksum = 0;
    for (let i = 0; i < buffer.byteLength - 1; i++) {
      checksum ^= bytes[i];
    }
    view.setUint8(buffer.byteLength - 1, checksum);

    return buffer;
  }

  static decode(buffer: ArrayBuffer): Packet | null {
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);

    if (view.getUint8(0) !== this.MAGIC[0] || view.getUint8(1) !== this.MAGIC[1]) {
      return null;
    }

    const version = view.getUint8(2);
    const type = view.getUint8(3) as PacketType;
    
    const decoder = new TextDecoder();
    const deviceId = decoder.decode(bytes.slice(4, 12)).trim();
    const length = view.getUint16(12);
    const payload = bytes.slice(14, 14 + length);
    
    return {
      header: this.MAGIC,
      version,
      type,
      deviceId,
      payload,
      checksum: view.getUint8(buffer.byteLength - 1)
    };
  }

  static toHex(buffer: ArrayBuffer): string {
    return Array.from(new Uint8Array(buffer))
      .map(b => b.toString(16).padStart(2, '0').toUpperCase())
      .join(' ');
  }
}
