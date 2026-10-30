const fs = require('fs');

const html = fs.readFileSync('index.html', 'utf8');
const scriptMatches = [...html.matchAll(/<script\s+type=["']text\/babel["']>([\s\S]*?)<\/script>/gi)];
const code = scriptMatches[0][1];
const lines = code.split('\n');

console.log('--- Lines 26050 to 26090 ---');
for (let i = 26050; i < 26090; i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
