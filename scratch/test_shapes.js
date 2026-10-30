const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const lines = content.split('\n');
const line = lines.find(l => l.includes('const TOP_BODY_SHAPES ='));

if (!line) {
  console.error('TOP_BODY_SHAPES not found in index.html');
  process.exit(1);
}

const LBL = { z: ['#4ade80', 10, 700], zs: ['#4ade80', 8, 700], g: ['#94a3b8', 7, 400], pl: ['#38bdf8', 7, 700], pr: ['#38bdf8', 7, 700] };

let TOP_BODY_SHAPES;
eval(line.replace('const TOP_BODY_SHAPES =', 'TOP_BODY_SHAPES ='));

console.log('Shapes available:', Object.keys(TOP_BODY_SHAPES));

let badCount = 0;
for (const shapeKey of Object.keys(TOP_BODY_SHAPES)) {
  const shape = TOP_BODY_SHAPES[shapeKey];
  if (!shape.labels) {
    console.log(`Shape ${shapeKey} has NO labels!`);
    continue;
  }
  shape.labels.forEach((l, idx) => {
    if (!LBL[l.k]) {
      console.log(`CRASH! Shape ${shapeKey} label #${idx} has unknown k: '${l.k}'! l:`, l);
      badCount++;
    }
  });
}
console.log('Done check. Bad count:', badCount);
