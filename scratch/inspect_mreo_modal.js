const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');
console.log('=== showExtraIncomeModal wrapper (around 29367) ===');
console.log(cur.slice(29365, 29380).join('\n'));

console.log('=== MreoDepartmentHub start (around 11390) ===');
console.log(cur.slice(11390, 11460).join('\n'));
