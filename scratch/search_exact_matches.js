const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const regexes = [/1\.0\.2/g, /107/g];
regexes.forEach(r => {
  let match;
  while ((match = r.exec(content)) !== null) {
    const start = Math.max(0, match.index - 50);
    const end = Math.min(content.length, match.index + 50);
    console.log(`Match ${r}: ...${content.slice(start, end).replace(/\r?\n/g, ' ')}...`);
  }
});
