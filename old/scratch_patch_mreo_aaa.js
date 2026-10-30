const fs = require('fs');
const path = require('path');

const indexPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

function replaceExactlyOnce(str, target, replacement, label) {
  const idx = str.indexOf(target);
  if (idx === -1) {
    throw new Error(`Target not found for: ${label}`);
  }
  const nextIdx = str.indexOf(target, idx + target.length);
  if (nextIdx !== -1) {
    throw new Error(`Target found multiple times for: ${label}`);
  }
  return str.replace(target, replacement);
}

const targetLetters = `      } else if (lStr === 'САС' || lStr === 'КРА') {
        letterBase = 75000;
        letterDesc = \`Серия \${lStr} (Спецгараж)\`;
        letterRarity = 'rare';
      } else if (lArr[0] === lArr[1] && lArr[1] === lArr[2]) {
        letterBase = 90000;
        letterDesc = \`Серия \${lStr} (Одинаковые буквы)\`;
        letterRarity = 'elite';
      }`;

const replacementLetters = `      } else if (lStr === 'САС' || lStr === 'КРА') {
        letterBase = 75000;
        letterDesc = \`Серия \${lStr} (Спецгараж)\`;
        letterRarity = 'rare';
      } else if (lStr === 'ААА') {
        letterBase = isMoscow ? 220000 : 130000;
        letterDesc = isMoscow ? 'Правительственная серия ААА' : 'Серия ААА (Три туза)';
        letterRarity = 'legendary';
      } else if (lStr === 'ООО' || lStr === 'МММ') {
        letterBase = isMoscow ? 180000 : 110000;
        letterDesc = \`Спецсерия \${lStr}\`;
        letterRarity = 'elite';
      } else if (lArr[0] === lArr[1] && lArr[1] === lArr[2]) {
        letterBase = isMoscow ? 120000 : 80000;
        letterDesc = \`Серия \${lStr} (Одинаковые буквы)\`;
        letterRarity = 'elite';
      }`;

content = replaceExactlyOnce(content, targetLetters, replacementLetters, 'Enhance AAA and triple letters in evaluateLicensePlate');

fs.writeFileSync(indexPath, content, 'utf8');
console.log('Successfully updated AAA and triple letters valuation in evaluateLicensePlate!');
