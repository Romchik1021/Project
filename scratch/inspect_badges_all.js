const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const r = /animate-pulse/g;
let m;
while ((m = r.exec(html)) !== null) {
  const sub = html.substring(Math.max(0, m.index - 150), Math.min(html.length, m.index + 150));
  if (sub.includes('skill') || sub.includes('sp') || sub.includes('Прокачка') || sub.includes('upgrades') || sub.includes('+')) {
    console.log(m.index, sub.replace(/\n/g, ' '));
  }
}
