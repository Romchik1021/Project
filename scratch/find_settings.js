const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const p = html.indexOf('Обучение с Михалычем');
console.log('p Обучение с Михалычем:', p);
if (p !== -1) {
  console.log(html.slice(p - 100, p + 500));
} else {
  const s = html.indexOf('Настройки');
  console.log('p Настройки:', s);
  let pos = 0;
  while (true) {
    const idx = html.indexOf('handleRestartTutorial', pos);
    if (idx === -1) break;
    console.log('handleRestartTutorial at:', idx);
    console.log(html.slice(idx - 50, idx + 200));
    pos = idx + 21;
  }
}
