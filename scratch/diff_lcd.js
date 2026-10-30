const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const idx = html.indexOf('{/* Крупные цифры замера */}');
const endMarker = 'Врезка / Сварной шов ☠️';
const endIdx = html.indexOf(endMarker, idx);
const endDiv = html.indexOf('</div>\n                      </div>', endIdx) + '</div>\n                      </div>'.length;

console.log('ACTUAL LCD BLOCK:');
console.log(JSON.stringify(html.slice(idx, endDiv)));

const script = fs.readFileSync('scratch/apply_final_ftue.js', 'utf8');
const p1 = script.indexOf('const targetLcdDisplay = `');
const p2 = script.indexOf('`;', p1);
const target = script.slice(p1 + 'const targetLcdDisplay = `'.length, p2);

const actual = html.slice(idx, endDiv);
console.log('Includes?:', html.includes(target));
console.log('Diff:');
for (let i = 0; i < Math.max(actual.length, target.length); i++) {
  if (actual[i] !== target[i]) {
    console.log('Mismatch at', i, 'actual:', JSON.stringify(actual.slice(i, i + 30)), 'target:', JSON.stringify(target.slice(i, i + 30)));
    break;
  }
}
