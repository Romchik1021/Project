const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

lines.forEach((l, i) => {
  if (l.includes('transport') && (l.includes('activeApp') || l.includes('executeDirectTravel') || l.includes('Самолет') || l.includes('Поезд') || l.includes('Попутка'))) {
    console.log(`${i+1}: ${l.trim().slice(0, 110)}`);
  }
});
