const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// Find registration screen
const lines = html.split('\n');
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('setFirstName') || lines[i].includes('setNickname') || lines[i].includes('УДОСТОВЕРЕНИЕ')) {
    console.log(`L${i + 1}: ${lines[i].trim().slice(0, 100)}`);
  }
}
