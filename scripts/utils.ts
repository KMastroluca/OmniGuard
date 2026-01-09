
import { execSync, spawnSync } from 'node:child_process';
import * as fs from 'node:fs';
import process from 'node:process';

export type Distro = 'debian' | 'rhel' | 'arch' | 'unknown';

export function getDistro(): Distro {
  try {
    const osRelease = fs.readFileSync('/etc/os-release', 'utf8');
    if (osRelease.includes('ID=debian') || osRelease.includes('ID=ubuntu') || osRelease.includes('ID_LIKE=debian')) return 'debian';
    if (osRelease.includes('ID=fedora') || osRelease.includes('ID=rhel') || osRelease.includes('ID=centos') || osRelease.includes('ID_LIKE=rhel')) return 'rhel';
    if (osRelease.includes('ID=arch') || osRelease.includes('ID_LIKE=arch')) return 'arch';
  } catch (e) {
    console.warn('[OmniGuard] Could not detect distro via /etc/os-release. Falling back to unknown.');
  }
  return 'unknown';
}

export function hasCommand(cmd: string): boolean {
  try {
    execSync(`command -v ${cmd}`, { stdio: 'ignore' });
    return true;
  } catch {
    return false;
  }
}

export function execute(command: string, description: string, silent = false) {
  if (!silent) {
    console.log(`\n[OmniGuard] ${description}`);
    console.log(`$ ${command}`);
  }
  try {
    execSync(command, { stdio: silent ? 'ignore' : 'inherit' });
    return true;
  } catch (error) {
    if (!silent) console.error(`[Error] Failed to execute: ${description}`);
    return false;
  }
}

export function installPackages(packages: string[]) {
  const distro = getDistro();
  let cmd = '';

  switch (distro) {
    case 'debian':
      cmd = `sudo apt-get update -qq && sudo apt-get install -y ${packages.join(' ')}`;
      break;
    case 'rhel':
      cmd = `sudo dnf install -y ${packages.join(' ')}`;
      break;
    case 'arch':
      cmd = `sudo pacman -Sy --noconfirm ${packages.join(' ')}`;
      break;
    default:
      console.error(`[Error] Unsupported distribution for automatic installation. Please install manually: ${packages.join(', ')}`);
      process.exit(1);
  }

  execute(cmd, `Installing system dependencies: ${packages.join(', ')}`);
}

/**
 * Intelligent dependency checker.
 * Map: { binaryName: { debian: "pkg", rhel: "pkg", arch: "pkg" } }
 */
export function ensureDependencies(depMap: Record<string, Partial<Record<Distro, string>>>) {
  const distro = getDistro();
  const toInstall: string[] = [];

  for (const [binary, pkgMap] of Object.entries(depMap)) {
    if (!hasCommand(binary)) {
      const pkg = pkgMap[distro];
      if (pkg) toInstall.push(pkg);
    }
  }

  if (toInstall.length > 0) {
    installPackages(toInstall);
  } else {
    console.log('[OmniGuard] All required binary dependencies are already present.');
  }
}

export function isRoot(): boolean {
  return process.getuid?.() === 0;
}
