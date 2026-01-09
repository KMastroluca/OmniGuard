import { execute, ensureDependencies } from './utils';

async function run() {
  console.log("=== OmniGuard Windows Cross-Toolchain (Robust Mode) ===");

  // Windows cross-compilation requires MinGW-w64 and NSIS for packaging
  // Note the package name differences across distros
  ensureDependencies({
    'x86_64-w64-mingw32-gcc': { 
      debian: 'mingw-w64', 
      rhel: 'mingw64-gcc', 
      arch: 'mingw-w64-gcc' 
    },
    'makensis': { 
      debian: 'nsis', 
      rhel: 'mingw64-nsis', 
      arch: 'mingw-w64-nsis' 
    },
    'wine': { 
      debian: 'wine64', 
      rhel: 'wine', 
      arch: 'wine' 
    }
  });

  console.log("\n[OmniGuard] Windows toolchain is ready.");
  execute('x86_64-w64-mingw32-gcc --version', 'Verifying compiler', true);
  execute('makensis /VERSION', 'Verifying NSIS', true);
}

run();
