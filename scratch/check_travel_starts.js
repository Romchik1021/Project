const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');
cur.forEach((l, i) => {
  if (l.includes('executeDirectTravel') || l.includes('setFlightTerminalOpen') || l.includes('inTransit:') || l.includes('remainingSeconds:')) {
    console.log((i + 1) + ': ' + l.trim());
  }
});
