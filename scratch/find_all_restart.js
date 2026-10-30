const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let pos = 0;
while (true) {
  const idx = html.indexOf('handleRestartTutorial', pos);
  if (idx === -1) break;
  console.log('handleRestartTutorial at:', idx);
  pos = idx + 21;
}
