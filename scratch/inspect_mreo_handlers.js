const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

console.log('=== HANDLER PART ===');
console.log(html.substring(680400, 685000));
