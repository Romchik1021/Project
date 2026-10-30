const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const lines = html.split('\n');
lines.forEach((l, idx) => {
  if (l.includes("activeApp === 'home'") || l.includes('PhoneStatusBar') || l.includes('profile-hero-card')) {
    console.log('L' + (idx+1) + ': ' + l.trim().slice(0, 120));
  }
});
