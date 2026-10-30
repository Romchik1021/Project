const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const scriptMatches = [...html.matchAll(/<script\s+type=["']text\/babel["']>([\s\S]*?)<\/script>/gi)];
const lines = scriptMatches[0][1].split('\n');
console.log('--- Line 18855 to 18870 in script ---');
for (let i = 18855; i <= 18870; i++) {
  console.log(i + 1, lines[i]);
}
console.log('--- Line 19005 to 19020 in script ---');
for (let i = 19005; i <= 19020; i++) {
  console.log(i + 1, lines[i]);
}
