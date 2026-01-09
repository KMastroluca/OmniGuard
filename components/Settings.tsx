
import React, { useState } from 'react';
import { Flex } from '../primitives/Flex';
import { Box } from '../primitives/Box';
import { Text } from '../primitives/Text';
import { Stack } from '../primitives/Stack';
import { Surface } from '../primitives/Surface';
import { Button } from '../primitives/Button';
import { Icon } from '../primitives/Icon';
import { Input, Select, Switch, Checkbox } from '../primitives/Input';
import { FormField } from '../primitives/Field';
import { Section } from '../primitives/Layout';
import { Animate } from '../primitives/Animate';

const Settings: React.FC = () => {
  const [encryption, setEncryption] = useState(true);
  const [stealthMode, setStealthMode] = useState(false);
  const [logLevel, setLogLevel] = useState('INFO');

  return (
    <Animate type="fade">
      <Stack space={8}>
        <Box>
          <Text variant="h1">Global Infrastructure Settings</Text>
          <Text variant="body">Configure master node clustering, security protocols, and encryption headers.</Text>
        </Box>

        <Box className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <Stack space={6} className="lg:col-span-2">
            <Surface variant="elevated" className="p-8">
              <Stack space={8}>
                <Section>
                  <Text variant="h3" className="mb-6">C2 UPLINK PROTOCOL</Text>
                  <Box className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormField label="Master Node Cluster ID" hint="Used for node discovery and load balancing.">
                      <Input defaultValue="OMNI-CLUSTER-ALPHA-01" />
                    </FormField>
                    <FormField label="Default Socket MTU">
                      <Select defaultValue="1500">
                        <option value="576">Standard (576)</option>
                        <option value="1500">Ethernet (1500)</option>
                        <option value="9000">Jumbo (9000)</option>
                      </Select>
                    </FormField>
                  </Box>
                </Section>

                <Box className="h-px bg-slate-100" />

                <Section>
                  <Text variant="h3" className="mb-6">SECURITY & ENCRYPTION</Text>
                  <Stack space={6}>
                    <Flex justify="between" align="center">
                      <Box>
                        <Text variant="body" weight="bold" color="#1e293b">AES-256 Transport Encryption</Text>
                        <Text variant="caption" className="block mt-1">Encrypt all binary packets with per-device rotating keys.</Text>
                      </Box>
                      <Switch checked={encryption} onChange={() => setEncryption(!encryption)} />
                    </Flex>
                    
                    <Flex justify="between" align="center">
                      <Box>
                        <Text variant="body" weight="bold" color="#1e293b">Stealth Instruction Set</Text>
                        <Text variant="caption" className="block mt-1">Obfuscate command signatures to bypass simple EDR heuristics.</Text>
                      </Box>
                      <Switch checked={stealthMode} onChange={() => setStealthMode(!stealthMode)} />
                    </Flex>
                  </Stack>
                </Section>
              </Stack>
            </Surface>

            <Surface variant="elevated" className="p-8">
              <Text variant="h3" className="mb-6">LOGGING & AUDIT</Text>
              <Box className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField label="Audit Log Level">
                  <Select value={logLevel} onChange={(e) => setLogLevel(e.target.value)}>
                    <option value="INFO">Information (Standard)</option>
                    <option value="DEBUG">Debug (Verbose)</option>
                    <option value="WARN">Warnings Only</option>
                    <option value="ERR">Errors Only</option>
                  </Select>
                </FormField>
                <FormField label="Retention Period">
                   <Input type="number" defaultValue="30" />
                </FormField>
              </Box>
            </Surface>
          </Stack>

          <Stack space={6}>
            <Surface variant="sunken" className="p-6 border-blue-100">
              <Flex align="center" gap={3} className="mb-4">
                <Box className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30">
                  <Icon size={20} color="white"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></Icon>
                </Box>
                <Text variant="h3">NODE HEALTH</Text>
              </Flex>
              <Stack space={4}>
                <Flex justify="between">
                  <Text variant="caption">Uptime</Text>
                  <Text variant="mono" weight="bold">42d 18h 04m</Text>
                </Flex>
                <Flex justify="between">
                  <Text variant="caption">CPU usage</Text>
                  <Text variant="mono" weight="bold">1.2%</Text>
                </Flex>
                <Flex justify="between">
                  <Text variant="caption">Connected Slaves</Text>
                  <Text variant="mono" weight="bold">6/5000</Text>
                </Flex>
              </Stack>
              <Button variant="primary" className="w-full mt-6">Restart Master Node</Button>
            </Surface>

            <Surface variant="elevated" className="p-6 border-rose-100 bg-rose-50/30">
              <Text variant="h3" color="#e11d48" className="mb-4">DANGER ZONE</Text>
              <Text variant="body" color="#e11d48" className="text-xs mb-6">These actions are destructive and will disconnect all enrolled endpoints globally.</Text>
              <Button variant="danger" className="w-full">Wipe Command History</Button>
            </Surface>
          </Stack>
        </Box>
      </Stack>
    </Animate>
  );
};

export default Settings;
