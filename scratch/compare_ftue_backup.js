const fs = require('fs');

const bak = fs.readFileSync('index.html.bak_devmode', 'utf8');
const cur = fs.readFileSync('index.html', 'utf8');

const targets = new Set();
const matches = bak.match(/data-ftue-target=[^\s>]+/g) || [];
matches.forEach(m => targets.add(m));

console.log('--- data-ftue-target in backup ---');
console.log(Array.from(targets));

const curTargets = new Set();
const curMatches = cur.match(/data-ftue-target=[^\s>]+/g) || [];
curMatches.forEach(m => curTargets.add(m));

console.log('--- data-ftue-target in current index.html ---');
console.log(Array.from(curTargets));
