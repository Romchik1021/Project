const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');
const lines530 = [8591, 9103, 10880, 21291, 22172, 22797, 23187, 23826, 24928, 26233, 26833, 27434, 27492, 27663, 27721, 27778, 27836, 28021, 28280, 28461, 28500, 28623, 29475, 29940];

lines530.forEach(lineNum => {
  console.log(`\n================ LINE ${lineNum} ================`);
  const start = Math.max(0, lineNum - 5);
  const end = Math.min(cur.length, lineNum + 8);
  for (let i = start; i < end; i++) {
    console.log(`${i + 1 === lineNum ? '>>>' : '   '} ${i + 1}: ${cur[i]}`);
  }
});
