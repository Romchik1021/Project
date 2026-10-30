const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
const lines = content.split('\n');

console.log('--- Screen rendering for home / hub ---');
lines.forEach((l, i) => {
  if (l.includes("activeApp === 'home'") || l.includes('activeApp === "home"') || l.includes("activeApp === 'hub'") || l.includes('activeApp === "hub"')) {
    console.log(i + 1, l.trim());
  }
});

console.log('--- navigateToApp definition ---');
for (let i = 16520; i < 16555; i++) {
  console.log(i + 1, lines[i]);
}

console.log('--- navigateBack definition ---');
for (let i = 16552; i < 16588; i++) {
  console.log(i + 1, lines[i]);
}
