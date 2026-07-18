// Copies the chosen backend implementation to backend.js for local dev serve.
// Usage: node gen-backend.js <demo|emulator|live>
const fs = require('fs');
const [,, target] = process.argv;
if (!['demo', 'emulator', 'live'].includes(target)) {
  console.error(`Usage: node gen-backend.js <demo|emulator|live>`);
  process.exit(1);
}
fs.copyFileSync(`backend/${target}.js`, 'backend.js');
