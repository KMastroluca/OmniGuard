import { execute, ensureDependencies, getDistro } from './utils';

async function run() {
  console.log("=== OmniGuard Unix & iOS Prep (Robust Mode) ===");

  const distro = getDistro();

  // Base build tools
  ensureDependencies({
    'gcc': { debian: 'build-essential', rhel: 'development-tools', arch: 'base-devel' },
    'cmake': { debian: 'cmake', rhel: 'cmake', arch: 'cmake' },
    'clang': { debian: 'clang', rhel: 'clang', arch: 'clang' },
    'pkg-config': { debian: 'pkg-config', rhel: 'pkgconf-pkg-config', arch: 'pkgconf' }
  });

  // Packaging tools
  if (distro === 'debian') {
    ensureDependencies({
      'dpkg-deb': { debian: 'dpkg-dev', rhel: '', arch: '' }
    });
  } else if (distro === 'rhel') {
    ensureDependencies({
      'rpmbuild': { debian: '', rhel: 'rpm-build', arch: '' }
    });
  }

  // iOS Toolchain Prep (libplist, etc)
  ensureDependencies({
    'plistutil': { debian: 'libplist-utils', rhel: 'libplist', arch: 'libplist' },
    'openssl': { debian: 'libssl-dev', rhel: 'openssl-devel', arch: 'openssl' }
  });

  console.log("\n[OmniGuard] Unix and iOS build dependencies are prepared.");
}

run();
