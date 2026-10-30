const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const s = html.indexOf('if (travelBuff && travelBuff.inspectionsLeft > 0)', 809984);
console.log(html.slice(s, s + 1000));
