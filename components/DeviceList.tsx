
import React, { memo } from 'react';
import { Device, DeviceStatus } from '../types';
import { Flex } from '../primitives/Flex';
import { Box } from '../primitives/Box';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';
import { Surface } from '../primitives/Surface';
import { Button } from '../primitives/Button';
import { Icon } from '../primitives/Icon';
import { Progress } from '../primitives/Progress';
import { Animate } from '../primitives/Animate';

// Memoized Card component to prevent re-renders on sibling telemetry updates
const DeviceCard = memo(({ device, index, onSelect }: { device: Device; index: number; onSelect: (d: Device) => void }) => (
  <Animate type="slideUp" delay={index * 50}>
    <Surface 
      variant="elevated" 
      className="cursor-pointer group hover:border-blue-500 p-6"
      onClick={() => onSelect(device)}
    >
      <Flex justify="between" align="start" className="mb-4">
        <Box className="p-2 bg-slate-100 rounded-lg text-slate-600 group-hover:bg-blue-50 group-hover:text-blue-600 transition-colors">
          <Icon size={24}>
            <path d="M9.75 17L9 21h6l-.75-4M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </Icon>
        </Box>
        <Box className={`og-badge ${
          device.status === DeviceStatus.ONLINE ? 'og-badge-online' :
          device.status === DeviceStatus.WARNING ? 'og-badge-warning' : 'og-badge-offline'
        }`}>
          {device.status}
        </Box>
      </Flex>

      <Box className="mb-6">
        <Text variant="h2" weight="black" className="truncate group-hover:text-blue-600 transition-colors">
          {device.name}
        </Text>
        <Text variant="caption" weight="black" color="#94a3b8" className="tracking-tighter font-mono">
          {device.id} • {device.ipAddress}
        </Text>
      </Box>

      <Stack space={4}>
        <Box>
          <Flex align="center" justify="between" className="mb-1.5">
            <Text variant="caption" weight="black">CPU LOAD</Text>
            <Text variant="caption" weight="black" color={device.currentTelemetry.cpu > 80 ? '#e11d48' : '#0f172a'}>
              {device.currentTelemetry.cpu.toFixed(1)}%
            </Text>
          </Flex>
          <Progress value={device.currentTelemetry.cpu} color={device.currentTelemetry.cpu > 80 ? 'bg-rose-500' : 'bg-blue-500'} height={6} />
        </Box>

        <Box>
          <Flex align="center" justify="between" className="mb-1.5">
            <Text variant="caption" weight="black">MEMORY</Text>
            <Text variant="caption" weight="black" color={device.currentTelemetry.memory > 80 ? '#e11d48' : '#0f172a'}>
              {device.currentTelemetry.memory.toFixed(1)}%
            </Text>
          </Flex>
          <Progress value={device.currentTelemetry.memory} color={device.currentTelemetry.memory > 80 ? 'bg-rose-500' : 'bg-indigo-500'} height={6} />
        </Box>
      </Stack>

      <Flex align="center" justify="between" className="mt-6 pt-4 border-t border-slate-100">
        <Text variant="caption" weight="black" color="#94a3b8">{device.os}</Text>
        <Flex align="center" gap={1.5}>
          <Icon size={12} color="#94a3b8"><path d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" /></Icon>
          <Text variant="caption" weight="black" color="#94a3b8">UP: {device.uptime}</Text>
        </Flex>
      </Flex>
    </Surface>
  </Animate>
));

DeviceCard.displayName = 'DeviceCard';

interface DeviceListProps {
  devices: Device[];
  onSelectDevice: (device: Device) => void;
}

const DeviceList: React.FC<DeviceListProps> = ({ devices, onSelectDevice }) => {
  return (
    <Stack space={8}>
      <Flex as="header" align="end" justify="between">
        <Box>
          <Text variant="h1">Enrolled Devices</Text>
          <Text variant="body">Manage and inspect connected endpoints</Text>
        </Box>
        <Flex gap={3}>
          <Button variant="secondary">Export List</Button>
          <Button variant="primary" icon={<Icon size={16}><path d="M12 5v14m-7-7h14"/></Icon>}>
            New Enrollment
          </Button>
        </Flex>
      </Flex>

      <Box className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {devices.map((device, index) => (
          <DeviceCard 
            key={device.id} 
            device={device} 
            index={index} 
            onSelect={onSelectDevice} 
          />
        ))}
      </Box>
    </Stack>
  );
};

export default DeviceList;
