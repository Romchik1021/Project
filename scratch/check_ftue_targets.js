const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

const targets = [
  'energy',
  'inspect-cheburek',
  'part-fender_rr',
  'gauge-measure-btn',
  'docs-check',
  'close-docs-modal',
  'stethoscope-gbc',
  'goto-chat-btn',
  'bargain-defects',
  'buy-deal',
  'garage-open-service',
  'garage-detailing',
  'garage-list'
];

targets.forEach(t => {
  const count = (html.match(new RegExp(`data-ftue-target="${t}"`, 'g')) || []).length;
  console.log(`[target: ${t}] => ${count} occurrences`);
});
