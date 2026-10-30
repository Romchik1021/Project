const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');
console.log('=== MreoDepartmentHub return (lines 11950-12050) ===');
console.log(cur.slice(11950, 12050).join('\n'));
