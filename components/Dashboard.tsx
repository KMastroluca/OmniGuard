
import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Device, DeviceStatus } from '../types';
import { Flex } from '../primitives/Flex';
import { Box } from '../primitives/Box';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';
import { DashboardStyles as S, CardStyles as CS, TabStyles as TS, CommonStyles as C } from '../styles/ui';

interface DashboardProps {
  devices: Device[];
}

const Dashboard: React.FC<DashboardProps> = ({ devices }) => {
  const [viewMode, setViewMode] = useState<'analytics' | 'list'>('analytics');

  const onlineCount = devices.filter(d => d.status === DeviceStatus.ONLINE).length;
  const offlineCount = devices.filter(d => d.status === DeviceStatus.OFFLINE).length;
  const warningCount = devices.filter(d => d.status === DeviceStatus.WARNING).length;

  const pieData = [
    { name: 'Online', value: onlineCount, color: '#10b981' },
    { name: 'Warning', value: warningCount, color: '#f59e0b' },
    { name: 'Offline', value: offlineCount, color: '#64748b' },
  ];

  const aggregateHistory = Array.from({ length: 20 }, (_, i) => {
    let cpuSum = 0;
    let memSum = 0;
    let count = 0;
    devices.forEach(d => {
      if (d.history[i]) {
        cpuSum += d.history[i].cpu;
        memSum += d.history[i].memory;
        count++;
      }
    });
    return {
      time: `-${20 - i}m`,
      cpu: Math.floor(cpuSum / (count || 1)),
      memory: Math.floor(memSum / (count || 1))
    };
  });

  return (
    <Stack space={6} className={S.wrapper}>
      <Flex as="header" align="center" justify="between">
        <Box>
          <Text variant="h1">Network Overview</Text>
          <Text variant="body">Real-time health monitoring for {devices.length} enrolled clients</Text>
        </Box>
        <Flex gap={1} className={TS.container}>
          <button onClick={() => setViewMode('analytics')} className={TS.button(viewMode === 'analytics')}>ANALYTICS</button>
          <button onClick={() => setViewMode('list')} className={TS.button(viewMode === 'list')}>LIST</button>
        </Flex>
      </Flex>

      <Box className={S.statsGrid}>
        {[
          { label: 'Total Enrolled', value: devices.length, icon: 'bg-blue-100 text-blue-600', svg: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197' },
          { label: 'Connected', value: onlineCount, icon: 'bg-emerald-100 text-emerald-600', svg: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
          { label: 'Warnings', value: warningCount, icon: 'bg-amber-100 text-amber-600', svg: 'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z' },
          { label: 'Avg Network Load', value: '4.2 MB/s', icon: 'bg-indigo-100 text-indigo-600', svg: 'M13 10V3L4 14h7v7l9-11h-7z' }
        ].map((stat, i) => (
          <Box key={i} className={CS.wrapper}>
            <Flex align="center" justify="between" className="mb-4">
              <Box className={`${CS.statIcon} ${stat.icon}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={stat.svg} /></svg>
              </Box>
              <Text variant="caption" className="bg-slate-50 px-2 py-1 rounded-full">+2%</Text>
            </Flex>
            <Text variant="body" weight="medium" className={CS.statLabel}>{stat.label}</Text>
            <Text variant="h2" weight="black" className={CS.statValue}>{stat.value}</Text>
          </Box>
        ))}
      </Box>

      {viewMode === 'analytics' ? (
        <Box className={S.analyticsGrid}>
          <Box className={`${CS.wrapper} lg:col-span-2`}>
            <Flex align="center" justify="between" className="mb-6">
              <Text variant="h2">Aggregate Resource Load</Text>
              <Flex gap={3}>
                <Flex align="center" gap={1.5}>
                  <Box className="w-3 h-3 rounded-full bg-blue-500" />
                  <Text variant="caption">CPU</Text>
                </Flex>
                <Flex align="center" gap={1.5}>
                  <Box className="w-3 h-3 rounded-full bg-indigo-500" />
                  <Text variant="caption">Memory</Text>
                </Flex>
              </Flex>
            </Flex>
            <Box style={{ height: 300 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={aggregateHistory}>
                  <defs>
                    <linearGradient id="colorCpu" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="time" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#94a3b8'}} />
                  <YAxis hide domain={[0, 100]} />
                  <Tooltip contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }} />
                  <Area type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorCpu)" />
                  <Area type="monotone" dataKey="memory" stroke="#6366f1" strokeWidth={2} fillOpacity={1} fill="url(#colorMem)" />
                </AreaChart>
              </ResponsiveContainer>
            </Box>
          </Box>

          <Flex direction="col" align="center" className={CS.wrapper}>
            <Text variant="h2" className="w-full mb-6">Device Distribution</Text>
            <Box style={{ height: 200, width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {pieData.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </Box>
            <Stack space={3} className="w-full mt-4">
              {pieData.map((item, i) => (
                <Flex key={i} align="center" justify="between">
                  <Flex align="center" gap={2}>
                    <Box className="w-2 h-2 rounded-full" style={{backgroundColor: item.color}} />
                    <Text variant="body" weight="medium" color="#475569">{item.name}</Text>
                  </Flex>
                  <Text weight="bold">{item.value} ({Math.round(item.value / devices.length * 100)}%)</Text>
                </Flex>
              ))}
            </Stack>
          </Flex>
        </Box>
      ) : (
        <Box className="og-card p-0 overflow-hidden bg-white">
          <Box className="overflow-x-auto">
            <table className="og-table">
              <thead>
                <tr>
                  <th><Text variant="caption">Endpoint Name</Text></th>
                  <th><Text variant="caption">Status</Text></th>
                  <th><Text variant="caption">OS</Text></th>
                  <th><Text variant="caption">CPU Load</Text></th>
                  <th><Text variant="caption">Memory</Text></th>
                  <th><Text variant="caption">Uptime</Text></th>
                </tr>
              </thead>
              <tbody>
                {devices.map((device) => (
                  <tr key={device.id}>
                    <td>
                      <Stack space={0}>
                        <Text weight="bold">{device.name}</Text>
                        <Text variant="caption">{device.id}</Text>
                      </Stack>
                    </td>
                    <td>
                      <Box as="span" className={`og-badge ${
                        device.status === DeviceStatus.ONLINE ? 'og-badge-online' :
                        device.status === DeviceStatus.WARNING ? 'og-badge-warning' : 'og-badge-offline'
                      }`}>
                        {device.status}
                      </Box>
                    </td>
                    <td>
                      <Flex align="center" gap={2}>
                        <Text variant="body" className="text-xs">{device.os}</Text>
                        <Text variant="mono" className="bg-slate-100 text-slate-400 px-1.5 py-0.5 rounded text-[9px]">{device.architecture}</Text>
                      </Flex>
                    </td>
                    <td>
                      <Flex align="center" gap={3} style={{ width: 160 }}>
                        <Box className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <Box className={`h-full ${device.currentTelemetry.cpu > 80 ? 'bg-rose-500' : 'bg-blue-500'}`} style={{ width: `${device.currentTelemetry.cpu}%` }} />
                        </Box>
                        <Text variant="body" weight="bold" className="text-xs w-12">{device.currentTelemetry.cpu.toFixed(1)}%</Text>
                      </Flex>
                    </td>
                    <td>
                      <Flex align="center" gap={3} style={{ width: 160 }}>
                        <Box className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <Box className={`h-full ${device.currentTelemetry.memory > 80 ? 'bg-rose-500' : 'bg-indigo-500'}`} style={{ width: `${device.currentTelemetry.memory}%` }} />
                        </Box>
                        <Text variant="body" weight="bold" className="text-xs w-12">{device.currentTelemetry.memory.toFixed(1)}%</Text>
                      </Flex>
                    </td>
                    <td><Text variant="mono">{device.uptime || '0m'}</Text></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Box>
        </Box>
      )}
    </Stack>
  );
};

export default Dashboard;
