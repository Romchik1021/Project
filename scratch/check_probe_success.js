const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const s = html.indexOf('paintMissRef.current = 0;', 809984);
console.log('s:', s);
if (s !== -1) {
  console.log(html.slice(s, s + 1500));
}
