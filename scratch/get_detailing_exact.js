const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('data-ftue-target="garage-detailing"', 1000000);
const start = html.lastIndexOf('<button', idx);
const end = html.indexOf('</button>', idx) + 9;
const actualBtn = html.slice(start, end);
console.log(JSON.stringify(actualBtn));
