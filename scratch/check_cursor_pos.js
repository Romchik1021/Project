const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

let pos = 0;
while (true) {
  const idx = html.indexOf('paintCursorPosRef.current =', pos);
  if (idx === -1) break;
  console.log('paintCursorPosRef.current = at:', idx);
  console.log(html.slice(idx - 100, idx + 200));
  pos = idx + 27;
}
