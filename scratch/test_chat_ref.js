const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const p = html.indexOf('@baryga_game');
console.log('--- At @baryga_game ---');
console.log(html.slice(p - 300, p + 1000));
