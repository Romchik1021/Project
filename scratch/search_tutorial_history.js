const fs = require('fs');
const cp = require('child_process');

const terms = [
  'data-tutorial-target',
  'data-spotlight',
  'isLiveTutorial',
  'tutorialOverlay',
  'car-card-0',
  'btn-inspect',
  'nav-market',
  'liveTutorial',
  'tutorialStep',
  'Обучение с Михалычем',
  'Покупка первого ведра',
  'guidedTour'
];

console.log('--- Checking backup files in root ---');
const files = fs.readdirSync('.').filter(f => f.startsWith('index.html.bak') || f.endsWith('.bak'));
console.log('Backup files found:', files.length);

files.forEach(f => {
  try {
    const content = fs.readFileSync(f, 'utf8');
    terms.forEach(t => {
      if (content.includes(t)) {
        console.log(`Found "${t}" in ${f}`);
      }
    });
  } catch (e) {}
});

console.log('--- Checking scratch directory ---');
const scratchFiles = fs.readdirSync('scratch');
scratchFiles.forEach(f => {
  try {
    const content = fs.readFileSync('scratch/' + f, 'utf8');
    terms.forEach(t => {
      if (content.includes(t)) {
        console.log(`Found "${t}" in scratch/${f}`);
      }
    });
  } catch (e) {}
});

console.log('--- Searching git log for tutorial commits ---');
try {
  const log = cp.execSync('git log --grep="туториал" --grep="обучени" --grep="tutorial" -i -n 20 --oneline', { encoding: 'utf8' });
  console.log(log);
} catch (e) {
  console.log('Git log error:', e.message);
}
