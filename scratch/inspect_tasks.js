const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const callIdx = html.indexOf('{incomingCall && (');
const answeredBranch = html.indexOf('/* ЭКРАН ТОРГОВ С ПОКУПАТЕЛЕМ', callIdx);
console.log('--- Answered branch start ---');
console.log(html.slice(answeredBranch - 50, answeredBranch + 1200));
