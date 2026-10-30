const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const s = html.indexOf('Крупные цифры замера');
console.log('s:', s);
const start = html.lastIndexOf('{/*', s);
const endDiv = html.indexOf('{/* ЭКРАН ИНФОРМАЦИИ ETARI */}', s);
if (endDiv !== -1) {
  console.log('Next block at:', endDiv);
  const lcdBlock = html.slice(start, endDiv);
  console.log('Lcd block:');
  console.log(JSON.stringify(lcdBlock));
} else {
  console.log(JSON.stringify(html.slice(start, start + 2000)));
}
