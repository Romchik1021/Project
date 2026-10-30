const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const regex = /upgrades/g;
let m;
while ((m = regex.exec(html)) !== null) {
  const sub = html.substring(Math.max(0, m.index - 200), Math.min(html.length, m.index + 300));
  if (sub.includes('badge') || sub.includes('pulse') || sub.includes('player.') || sub.includes('span className') || sub.includes('absolute')) {
    console.log('Match at', m.index);
    console.log(sub);
    console.log('--------------------\n');
  }
}
