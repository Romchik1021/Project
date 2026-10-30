const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');
console.log(cur.slice(19545, 19655).join('\n'));
