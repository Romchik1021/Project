const fs = require('fs');

const bak = fs.readFileSync('index.html.bak_ru_cleanup', 'utf8');
const cur = fs.readFileSync('index.html', 'utf8').split('\n');

const lines530 = [8591, 9103, 10880, 21291, 22172, 22797, 23187, 23826, 24928, 26233, 26833, 27434, 27492, 27663, 27721, 27778, 27836, 28021, 28280, 28461, 28500, 28623, 29475, 29940];

lines530.forEach(l => {
  const snippet = cur.slice(Math.max(0, l - 5), Math.min(cur.length, l + 5)).join('\n');
  const targetLine = cur[l - 1];
  const beforeTarget = cur.slice(Math.max(0, l - 3), l - 1).join('\n');
  const afterTarget = cur.slice(l, Math.min(cur.length, l + 2)).join('\n');
  
  // Find match in bak
  const searchPattern = cur[l - 2].trim();
  let found = -1;
  if (searchPattern) {
    found = bak.indexOf(searchPattern);
  }
  console.log(`=== Line ${l} ===`);
  console.log('CUR:', targetLine.trim());
  if (found !== -1) {
    const bakLines = bak.slice(found, found + 500).split('\n');
    console.log('BAK near match:');
    console.log(bakLines.slice(0, 5).join('\n'));
  } else {
    console.log('BAK match not found for:', searchPattern);
  }
});
