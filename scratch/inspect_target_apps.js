const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');

const apps = ['market', 'garage', 'bank', 'blog', 'transport'];

apps.forEach(app => {
  console.log(`\n================ APP: ${app} ================`);
  let inApp = false;
  let count = 0;
  for (let i = 0; i < cur.length; i++) {
    const l = cur[i];
    if (l.includes(`activeApp === '${app}'`) || l.includes(`activeApp === "${app}"`)) {
      inApp = true;
      console.log(`Start at line ${i + 1}: ${l.trim()}`);
    }
    if (inApp) {
      if (l.includes('overflow-y-auto') || l.includes('530px') || l.includes('pb-')) {
        console.log(`  Line ${i + 1}: ${l.trim()}`);
        count++;
      }
      if (count > 8 || (l.startsWith('            {activeApp === ') && !l.includes(app))) {
        if (!l.includes(app)) inApp = false;
      }
    }
  }
});
