const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');
cur.forEach((l, i) => {
  if (l.includes('Доп. доход') || l.includes('activeApp === \'income\'') || l.includes('activeApp === "income"')) {
    console.log('line', i + 1, ':', l.trim());
  }
});
