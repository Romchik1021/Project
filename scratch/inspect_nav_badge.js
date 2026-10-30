const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /(?:['"]upgrades['"]|Прокачка|Навыки)/g;
let m;
while ((m = regex.exec(html)) !== null) {
  const sub = html.substring(Math.max(0, m.index - 300), Math.min(html.length, m.index + 500));
  if (sub.includes('badge') || sub.includes('pulse') || sub.includes('skill') || sub.includes('player.skillPoints') || sub.includes('player.sp')) {
    console.log('Match at', m.index);
    console.log(sub);
    console.log('====================\n');
  }
}
