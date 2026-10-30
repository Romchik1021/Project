const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const regex = /order\.type\s*===?\s*['"]([a-zA-Z0-9_-]+)['"]/g;
let m;
const types = new Set();
while ((m = regex.exec(content)) !== null) {
  types.add(m[1]);
}
console.log('Detected order.type comparisons:', Array.from(types));

// Check any occurrences of 'freelanceOrders'
let idx = 0;
while ((idx = content.indexOf('freelanceOrders', idx)) !== -1) {
  const lineNo = content.slice(0, idx).split('\n').length;
  console.log('freelanceOrders found at line:', lineNo);
  idx += 'freelanceOrders'.length;
}

// Check occurrences of 'startFreelanceInspection'
idx = 0;
while ((idx = content.indexOf('startFreelanceInspection', idx)) !== -1) {
  const lineNo = content.slice(0, idx).split('\n').length;
  console.log('startFreelanceInspection found at line:', lineNo);
  idx += 'startFreelanceInspection'.length;
}
