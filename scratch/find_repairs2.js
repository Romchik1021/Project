const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

for (let i = 13000; i < 16000; i++) {
  const l = lines[i];
  if (l && (l.includes('repair') || l.includes('Repair') || l.includes('wash') || l.includes('Wash') || l.includes('detail') || l.includes('Detail') || l.includes('polish') || l.includes('Polish'))) {
    console.log(`${i+1}: ${l.trim().slice(0, 100)}`);
  }
}
