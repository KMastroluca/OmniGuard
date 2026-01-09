
import { execute, ensureDependencies, hasCommand } from './utils';
import * as path from 'node:path';
import * as fs from 'node:fs';
import process from 'node:process';

async function run() {
  console.log("=== OmniGuard Android Toolchain Installer (Robust Mode) ===");

  // 1. Ensure base utilities
  ensureDependencies({
    'java': { debian: 'openjdk-17-jdk', rhel: 'java-17-openjdk-devel', arch: 'jdk17-openjdk' },
    'wget': { debian: 'wget', rhel: 'wget', arch: 'wget' },
    'unzip': { debian: 'unzip', rhel: 'unzip', arch: 'unzip' },
    'git': { debian: 'git', rhel: 'git', arch: 'git' }
  });

  // 2. Setup SDK Environment
  const SDK_ROOT = path.join(process.env.HOME || '/opt', 'android-sdk');
  const CMD_LINE_TOOLS_DIR = path.join(SDK_ROOT, 'cmdline-tools', 'latest');

  if (fs.existsSync(CMD_LINE_TOOLS_DIR)) {
    console.log(`[OmniGuard] SDK directory already exists at ${SDK_ROOT}. Skipping core download.`);
  } else {
    execute(`mkdir -p ${path.join(SDK_ROOT, 'cmdline-tools')}`, 'Creating SDK directories');
    
    const CMD_LINE_URL = 'https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip';
    execute(`wget -q ${CMD_LINE_URL} -O /tmp/cmdline.zip`, 'Downloading Android Command Line Tools');
    execute(`unzip -q /tmp/cmdline.zip -d ${path.join(SDK_ROOT, 'cmdline-tools')}`, 'Extracting Command Line Tools');
    execute(`mv ${path.join(SDK_ROOT, 'cmdline-tools', 'cmdline-tools')} ${CMD_LINE_TOOLS_DIR}`, 'Correcting toolchain path');
  }

  // 3. Component Installation (Accepting Licenses)
  const SDK_MANAGER = path.join(CMD_LINE_TOOLS_DIR, 'bin', 'sdkmanager');
  
  if (fs.existsSync(SDK_MANAGER)) {
    execute(`yes | ${SDK_MANAGER} --sdk_root=${SDK_ROOT} "platform-tools" "platforms;android-34" "build-tools;34.0.0" "ndk;26.1.10909125"`, 
      'Installing SDK Platforms and NDK (This may take several minutes)');
  } else {
    console.error('[Error] sdkmanager not found. Verification of installation paths failed.');
    process.exit(1);
  }

  console.log("\n[OmniGuard] Android toolchain is successfully configured.");
  console.log(`Location: ${SDK_ROOT}`);
}

run();
