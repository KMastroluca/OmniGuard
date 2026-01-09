
import { execute } from './utils';

async function run() {
  console.log("==========================================");
  console.log("   OMNIGUARD BUILD NODE INITIALIZATION    ");
  console.log("==========================================");

  execute('node -v', 'Checking Node.js version');
  
  const scripts = [
    'scripts/install-android.ts',
    'scripts/install-windows.ts',
    'scripts/install-unix-ios.ts'
  ];

  console.log("\n[OmniGuard] Sequentializing toolchain installations...");

  for (const script of scripts) {
    execute(`npx tsx ${script}`, `Running ${script}`);
  }

  console.log("\n==========================================");
  console.log("   SYSTEM READY FOR MULTI-PLATFORM BUILD  ");
  console.log("==========================================");
}

run();
