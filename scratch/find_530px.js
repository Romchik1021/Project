const fs = require('fs');

const cur = fs.readFileSync('index.html', 'utf8').split('\n');
const results = [];
cur.forEach((l, i) => {
  if (l.includes('530px')) {
    // Find enclosing component or context
    let context = 'unknown';
    for (let j = i; j >= Math.max(0, i - 40); j--) {
      if (cur[j].includes('activeApp ===') || cur[j].includes('function ') || cur[j].includes('{/* ') || cur[j].includes('activeTab ===')) {
        context = cur[j].trim();
        break;
      }
    }
    results.push({ line: i + 1, context, content: l.trim() });
  }
});
console.log('Total 530px instances:', results.length);
results.forEach(r => console.log(`Line ${r.line} [${r.context}]: ${r.content}`));
