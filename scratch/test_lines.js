const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const m = [...html.matchAll(/<script\s+type=["']text\/babel["']>([\s\S]*?)<\/script>/gi)];
const lines = m[0][1].split(/\r?\n/);
console.log('--- Line 3720-3735 ---');
for (let i = 3720; i <= 3735; i++) {
  console.log(i + ': ' + lines[i - 1]);
}
console.log('--- Line 4030-4045 ---');
for (let i = 4030; i <= 4045; i++) {
  console.log(i + ': ' + lines[i - 1]);
}
