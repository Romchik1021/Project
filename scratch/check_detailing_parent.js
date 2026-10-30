const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const sDetail = html.indexOf('data-ftue-target="garage-detailing"', 1000000);
console.log(html.slice(sDetail - 300, sDetail + 400));
