const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const idx = content.indexOf('chatContainerRef', 1000000);
console.log('--- Chat screen JSX ---');
console.log(content.slice(idx - 1500, idx + 200));
