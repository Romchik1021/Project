const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const s = html.indexOf('let isHit = Math.abs');
const endMarker = 'return;\n          }\n          paintMissRef.current = 0;';
const end = html.indexOf(endMarker, s) + 'return;\n          }'.length;
const actualProbe = html.slice(s, end);

console.log('ACTUAL PROBE:');
console.log(JSON.stringify(actualProbe));

const script = fs.readFileSync('scratch/apply_comprehensive_ftue_v2.js', 'utf8');
const p1 = script.indexOf('const targetFinishProbeBlock = `');
const p2 = script.indexOf('`;', p1);
const targetFinishProbeBlock = script.slice(p1 + 'const targetFinishProbeBlock = `'.length, p2);

console.log('Includes actualProbe?:', html.includes(actualProbe));
console.log('Equal?:', actualProbe === targetFinishProbeBlock);
for (let i = 0; i < Math.max(actualProbe.length, targetFinishProbeBlock.length); i++) {
  if (actualProbe[i] !== targetFinishProbeBlock[i]) {
    console.log('Mismatch at', i, 'actual:', JSON.stringify(actualProbe.slice(i, i + 30)), 'target:', JSON.stringify(targetFinishProbeBlock.slice(i, i + 30)));
    break;
  }
}
