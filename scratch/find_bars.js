const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

lines.forEach((l, i) => {
  if (l.includes("activeApp === 'chat'") || l.includes("activeApp === 'inspect'") || l.includes("activeApp === 'garage'")) {
    console.log((i+1) + ': ' + l.trim());
  }
});
