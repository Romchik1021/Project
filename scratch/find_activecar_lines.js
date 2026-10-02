const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const lines = content.split(/\r?\n/);
lines.forEach((l, i) => {
  if (l.includes('chatContainerRef.current.scrollTo') || (l.includes('const [activeCar') || l.includes('let [activeCar'))) {
    console.log(`Line ${i + 1}: ${l.slice(0, 100)}`);
  }
});
