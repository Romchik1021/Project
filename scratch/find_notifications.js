const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('setNotifications(') || l.includes('baryga_notifications')) {
    console.log((idx+1) + ': ' + l.trim());
  }
});
