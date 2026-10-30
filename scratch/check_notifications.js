const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');
console.log(cur.slice(15280, 15420).join('\n'));
