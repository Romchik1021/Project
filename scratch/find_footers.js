const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

lines.forEach((l, i) => {
  if (l.includes('sticky bottom') || l.includes('fixed bottom') || l.includes('ChatInputBar') || (l.includes('border-t') && l.includes('shrink-0') && (l.includes('bg-slate-900') || l.includes('p-')))) {
    console.log((i+1) + ': ' + l.trim());
  }
});
