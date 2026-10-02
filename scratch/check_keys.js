const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
const keys = new Set();
lines.forEach((l) => {
  const m = l.match(/localStorage\.(?:setItem|getItem|removeItem)\(\s*['"`]([^'"`]+)['"`]/g);
  if (m) {
    m.forEach(call => {
      const match = call.match(/['"`]([^'"`]+)['"`]/);
      if (match) keys.add(match[1]);
    });
  }
});
console.log('localStorage string keys:', Array.from(keys));
