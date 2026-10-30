const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');
lines.forEach((line, idx) => {
  if (line.includes('Обыскано') || line.includes('обыск') || line.includes('Утиль') || line.includes('Сохранить')) {
    if (idx > 28000 && idx < 29000) {
      console.log((idx + 1) + ': ' + line.trim().slice(0, 100));
    }
  }
});
