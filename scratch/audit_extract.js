const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const tag = '<script type="text/babel">';
const start = html.indexOf(tag) + tag.length;
const end = html.indexOf('</script>', start);
const code = html.substring(start, end);
const lines = code.split('\n');

for (let i = 5120; i < 5300; i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}
