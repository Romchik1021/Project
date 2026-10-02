const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const saveMatches = content.match(/localStorage\.setItem\([^)]+\)/g) || [];
console.log('localStorage.setItem occurrences:');
saveMatches.forEach(m => console.log(' ', m));

const loadMatches = content.match(/localStorage\.getItem\([^)]+\)/g) || [];
console.log('\nlocalStorage.getItem occurrences:');
[...new Set(loadMatches)].forEach(m => console.log(' ', m));
