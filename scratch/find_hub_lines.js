const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

console.log('--- Hub / TopBar searches ---');
lines.forEach((l, i) => {
  if (l.includes('activeApp ===') && (l.includes('hub') || l.includes('home'))) {
    console.log(`${i+1}: ${l.trim().slice(0, 100)}`);
  }
  if (l.includes('nextDay') || l.includes('СЛЕДУЮЩИЙ ДЕНЬ') || l.includes('Следующий день') || l.includes('День ') || l.includes('день')) {
    if (l.includes('button') || l.includes('onClick')) {
      console.log(`Day button ${i+1}: ${l.trim().slice(0, 100)}`);
    }
  }
});
