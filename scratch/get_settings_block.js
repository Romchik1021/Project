const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('handleRestartTutorial', 1600000);
const start = html.lastIndexOf('<div className="pt-2', idx);
const end = html.indexOf('</div>', idx) + 6;
console.log('ACTUAL SETTINGS BLOCK:');
console.log(JSON.stringify(html.slice(start, end)));
