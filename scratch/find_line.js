const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const scriptMatches = [...html.matchAll(/<script\s+type=["']text\/babel["']>([\s\S]*?)<\/script>/gi)];
const code = scriptMatches[0][1];
const lines = code.split('\n');
console.log('Script lines around 18497:');
console.log(lines.slice(18490, 18505).map((l, i) => (18491 + i) + ': ' + l).join('\n'));
