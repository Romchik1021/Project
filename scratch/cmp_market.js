const fs = require('fs');

const bak = fs.readFileSync('index.html.bak_ru_cleanup', 'utf8').split('\n');
console.log('=== bak lines 24510-24535 ===');
console.log(bak.slice(24510, 24535).join('\n'));

const cur = fs.readFileSync('index.html', 'utf8').split('\n');
cur.forEach((l, i) => {
  if (l.includes("activeApp === 'market'")) {
    console.log('cur line', i + 1, ':', l.trim().slice(0, 100));
    console.log(cur.slice(i, i + 25).join('\n'));
  }
});
