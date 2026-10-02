const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const p5_start = html.indexOf('{incomingCall && (');
const p5_end = html.indexOf('{/* 5. ОСНОВНАЯ РАБОЧАЯ ОБЛАСТЬ */}', p5_start);
console.log('p5_end - 150:');
console.log(JSON.stringify(html.slice(p5_end - 150, p5_end)));
