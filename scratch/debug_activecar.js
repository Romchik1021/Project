const fs = require('fs');
const lines = fs.readFileSync('scratch/compiled_bundle.js', 'utf8').split(/\r?\n/);
console.log('Lines around 336:');
for (let i = Math.max(0, 330); i <= Math.min(lines.length - 1, 345); i++) {
  console.log(`[${i + 1}] ${lines[i].slice(0, 200)}`);
}
