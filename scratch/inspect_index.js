const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

// 1. Check default state
const sIdx = html.indexOf('const [settings, setSettings] = useState({');
console.log('--- Default settings state ---');
console.log(html.slice(sIdx, sIdx + 450));

// 2. Check loading from save
const loadIdx = html.indexOf('if (p.settings)');
console.log('--- Save loading logic ---');
console.log(html.slice(loadIdx - 50, loadIdx + 200));

// 3. Check JSX where showHints is rendered
let pos = 0;
while ((pos = html.indexOf('settings.showHints', pos)) !== -1) {
  console.log(`\n--- settings.showHints at ${pos} ---`);
  console.log(html.slice(pos - 60, pos + 250));
  pos += 18;
}
