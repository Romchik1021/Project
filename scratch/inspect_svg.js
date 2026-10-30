const fs = require('fs');
const lines = fs.readFileSync('index.html', 'utf8').split('\n');

console.log('=== SVG Group headers between 5620 and 6150 ===');
lines.slice(5619, 6150).forEach((l, i) => {
  const lineNo = 5620 + i;
  if (l.includes('<g') || l.includes('</g>') || l.includes('===') || l.includes('handlePartClick')) {
    console.log(lineNo + ': ' + l.trim());
  }
});
