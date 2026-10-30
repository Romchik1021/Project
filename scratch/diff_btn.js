const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const s = html.indexOf('data-ftue-target="gauge-measure-btn"', 1060000);
const start = html.lastIndexOf('<button', s);
const end = html.indexOf('</button>', s) + 9;
const actualBtn = html.slice(start, end);

console.log('ACTUAL BTN:');
console.log(JSON.stringify(actualBtn));

const script = fs.readFileSync('scratch/apply_comprehensive_ftue_v2.js', 'utf8');
const p1 = script.indexOf('const targetEtariBtn = `');
const p2 = script.indexOf('`;', p1);
const targetEtariBtn = script.slice(p1 + 'const targetEtariBtn = `'.length, p2);

console.log('TARGET BTN:');
console.log(JSON.stringify(targetEtariBtn));

console.log('Includes actualBtn?:', html.includes(actualBtn));
console.log('Equal?:', actualBtn === targetEtariBtn);
console.log('Diff pos:');
for (let i = 0; i < Math.max(actualBtn.length, targetEtariBtn.length); i++) {
  if (actualBtn[i] !== targetEtariBtn[i]) {
    console.log('Mismatch at', i, 'actual:', JSON.stringify(actualBtn.slice(i, i + 20)), 'target:', JSON.stringify(targetEtariBtn.slice(i, i + 20)));
    break;
  }
}
