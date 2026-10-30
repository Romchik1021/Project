const fs = require('fs');

const bak = fs.readFileSync('index.html.bak_ru_cleanup', 'utf8').split('\n');
const line5092 = bak[5091];

console.log('line 5092 starts with:', line5092.slice(0, 50));
console.log('line 5092 length:', line5092.length);

let TOP_BODY_SHAPES;
try {
  eval(line5092);
  console.log('Successfully evaled TOP_BODY_SHAPES!');
  console.log('Keys:', Object.keys(TOP_BODY_SHAPES));
} catch (e) {
  console.error('Eval error:', e);
}
