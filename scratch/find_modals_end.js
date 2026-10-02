const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

console.log('Total lines:', lines.length);
for (let i = lines.length - 120; i < lines.length; i++) {
  if (lines[i] && (lines[i].includes('Modal') || lines[i].includes('Toast') || lines[i].includes('</script>') || lines[i].includes('ReactDOM') || lines[i].includes('return ('))) {
    console.log(`${i+1}: ${lines[i].trim().slice(0, 100)}`);
  }
}
