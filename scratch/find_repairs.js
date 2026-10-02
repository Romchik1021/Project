const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

console.log('=== search for repair / СТО ===');
lines.forEach((l, i) => {
  if (l.includes('STO') || l.includes('sto') || l.includes('ремонт') || l.includes('Ремонт') || l.includes('мойка') || l.includes('Мойка') || l.includes('полировка')) {
    if (l.includes('function') || l.includes('const ') || l.includes('onClick')) {
      console.log(`${i+1}: ${l.trim().slice(0, 110)}`);
    }
  }
});
