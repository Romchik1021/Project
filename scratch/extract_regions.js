const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const m = content.match(/const RF_REGIONS_DATABASE = \[([\s\S]*?)\];/);
if (m) {
  const list = eval('[' + m[1] + ']');
  const allCodes = list.flatMap(r => r.allCodes);
  console.log('Total region entries:', list.length);
  console.log('Total region codes:', allCodes.length);
  console.log('Codes:', allCodes.slice(0, 30).join(', '));
}
