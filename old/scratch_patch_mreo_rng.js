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

const targetRNG = `        if (spinType === 'letters' || spinType === 'all') {
          const roll = Math.random();
          if (roll < 0.008) {
            newLetters = ['А', 'М', 'Р'];
          } else if (roll < 0.018) {
            newLetters = ['Е', 'К', 'Х'];
          } else if (roll < 0.040) {
            newLetters = ['В', 'О', 'Р'];
          } else if (roll < 0.065) {
            newLetters = ['Х', 'А', 'М'];
          } else if (roll < 0.090) {
            newLetters = Math.random() < 0.5 ? ['С', 'А', 'С'] : ['К', 'Р', 'А'];
          } else if (roll < 0.150) {
            const sameL = RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)];
            newLetters = [sameL, sameL, sameL];
          } else {
            newLetters = [
              RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)],
              RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)],
              RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)]
            ];
          }
        }

        if (spinType === 'digits' || spinType === 'all') {
          const roll = Math.random();
          if (roll < 0.015) {
            newDigits = '777';
          } else if (roll < 0.045) {
            const triples = ['111', '222', '333', '444', '555', '666', '888', '999'];
            newDigits = triples[Math.floor(Math.random() * triples.length)];
          } else if (roll < 0.080) {
            const d = Math.floor(1 + Math.random() * 9);
            newDigits = \`00\${d}\`;
          } else if (roll < 0.140) {
            const hundreds = ['100', '200', '300', '400', '500', '600', '700', '800', '900'];
            newDigits = hundreds[Math.floor(Math.random() * hundreds.length)];
          } else if (roll < 0.220) {
            const d1 = Math.floor(1 + Math.random() * 9);
            const d2 = Math.floor(Math.random() * 10);
            newDigits = \`\${d1}\${d2}\${d1}\`;
          } else {
            newDigits = String(Math.floor(100 + Math.random() * 899));
          }
        }`;

const replacementRNG = `        if (spinType === 'letters' || spinType === 'all') {
          const roll = Math.random();
          if (roll < 0.002) {
            newLetters = ['А', 'М', 'Р'];
          } else if (roll < 0.005) {
            newLetters = ['Е', 'К', 'Х'];
          } else if (roll < 0.010) {
            newLetters = ['В', 'О', 'Р'];
          } else if (roll < 0.016) {
            newLetters = ['Х', 'А', 'М'];
          } else if (roll < 0.024) {
            newLetters = Math.random() < 0.5 ? ['С', 'А', 'С'] : ['К', 'Р', 'А'];
          } else if (roll < 0.040) {
            const sameL = RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)];
            newLetters = [sameL, sameL, sameL];
          } else {
            newLetters = [
              RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)],
              RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)],
              RUSSIAN_PLATE_LETTERS[Math.floor(Math.random() * RUSSIAN_PLATE_LETTERS.length)]
            ];
          }
        }

        if (spinType === 'digits' || spinType === 'all') {
          const roll = Math.random();
          if (roll < 0.003) {
            newDigits = '777';
          } else if (roll < 0.015) {
            const triples = ['111', '222', '333', '444', '555', '666', '888', '999'];
            newDigits = triples[Math.floor(Math.random() * triples.length)];
          } else if (roll < 0.030) {
            const d = Math.floor(1 + Math.random() * 9);
            newDigits = \`00\${d}\`;
          } else if (roll < 0.055) {
            const hundreds = ['100', '200', '300', '400', '500', '600', '700', '800', '900'];
            newDigits = hundreds[Math.floor(Math.random() * hundreds.length)];
          } else if (roll < 0.090) {
            const d1 = Math.floor(1 + Math.random() * 9);
            const d2 = Math.floor(Math.random() * 10);
            newDigits = \`\${d1}\${d2}\${d1}\`;
          } else {
            newDigits = String(Math.floor(100 + Math.random() * 899));
          }
        }`;

content = replaceExactlyOnce(content, targetRNG, replacementRNG, 'RNG drop rates for letters and digits');

fs.writeFileSync(indexPath, content, 'utf8');
console.log('Successfully adjusted MREO drop rates!');
