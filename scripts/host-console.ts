
/**
 * OmniGuard Master Node CLI
 * A convenience REPL for interacting with the host machine's backend services.
 * Compatible with Node.js, Bun, and Deno via 'node:' prefix.
 */
import * as readline from 'node:readline';
import process from 'node:process';
import { exec } from 'node:child_process';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
  prompt: '\x1b[34madmin@omniguard-master\x1b[0m:\x1b[32m~\x1b[0m$ '
});

console.log("\x1b[1m\x1b[34m==================================================\x1b[0m");
console.log("\x1b[1m   OMNIGUARD MASTER NODE CLI CONSOLE (v3.4.0)   \x1b[0m");
console.log("\x1b[34m==================================================\x1b[0m");
console.log("Type 'help' for a list of available host commands.");
console.log("Press Ctrl+C to exit session.\n");

rl.prompt();

rl.on('line', (line) => {
  const input = line.trim();
  const args = input.split(' ');
  const cmd = args[0].toLowerCase();

  switch (cmd) {
    case '':
      break;
    case 'help':
      console.log("\nAvailable Commands:");
      console.log("  status        - Show master node system health");
      console.log("  list          - List all currently tracked devices (simulated)");
      console.log("  logs          - Show last 10 system log entries");
      console.log("  version       - Print build and protocol version");
      console.log("  uptime        - Print system uptime via native calls");
      console.log("  exit / quit   - Close this console session");
      console.log("  [system]      - Passthrough for standard OS commands (ls, ps, top)\n");
      break;
    case 'status':
      console.log("\x1b[32m[OK]\x1b[0m Master Node Service is active.");
      console.log("\x1b[32m[OK]\x1b[0m C2 Uplink Tunnels: 5 established.");
      console.log("\x1b[32m[OK]\x1b[0m DB Integrity Check: Passed.");
      break;
    case 'list':
      console.log("\nEnrolled Device Table:");
      console.log("ID         NAME                   IP              STATUS");
      console.log("---------------------------------------------------------");
      console.log("DEV-001    Engineering-WS-01      192.168.1.45    ONLINE");
      console.log("DEV-002    Marketing-MBP-14       192.168.1.102   ONLINE");
      console.log("DEV-003    Build-Server-Linux     10.0.0.54       WARNING");
      console.log("DEV-005    CEO-iPad-Pro           192.168.5.11    ONLINE");
      console.log("DEV-006    Field-Agent-S24        172.16.2.88     ONLINE\n");
      break;
    case 'version':
      console.log("OmniGuard Master Node: v3.4.0-RELEASE");
      console.log("Protocol Implementation: v1.1-BINARY-XOR");
      break;
    case 'uptime':
      exec('uptime', (err, stdout) => {
        if (err) console.error("Error fetching uptime:", err.message);
        else console.log(stdout.trim());
        rl.prompt();
      });
      return; // Return to prevent immediate prompt
    case 'exit':
    case 'quit':
      console.log("Terminating Master Node CLI Session...");
      process.exit(0);
      break;
    default:
      // Try to execute as system command if allowed
      if (['ls', 'ps', 'top', 'df', 'free', 'whoami', 'pwd'].includes(cmd)) {
        exec(input, (err, stdout, stderr) => {
          if (err) console.log(`\x1b[31m[Error]\x1b[0m ${err.message}`);
          else {
            if (stdout) console.log(stdout.trim());
            if (stderr) console.log(`\x1b[33m[Stderr]\x1b[0m ${stderr.trim()}`);
          }
          rl.prompt();
        });
        return;
      } else {
        console.log(`Command not found: ${cmd}. Type 'help' for info.`);
      }
      break;
  }
  rl.prompt();
}).on('close', () => {
  console.log('\nSession closed.');
  process.exit(0);
});
