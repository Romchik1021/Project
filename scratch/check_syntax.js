const fs = require('fs');
const babel = require('@babel/core');

const targetFile = process.argv[2] || 'index.html';
const outFile = process.argv[3] || 'scratch/compiled_bundle.js';

const html = fs.readFileSync(targetFile, 'utf8');
const match = html.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
if (!match) {
  console.error('No babel script found in ' + targetFile);
  process.exit(1);
}

try {
  const result = babel.transformSync(match[1], {
    plugins: [
      ['@babel/plugin-transform-react-jsx', { runtime: 'classic' }]
    ],
    configFile: false,
    babelrc: false,
    filename: 'index.jsx'
  });
  console.log('Babel compilation SUCCESS! Output length:', result.code.length);
  fs.writeFileSync(outFile, result.code, 'utf8');
} catch (err) {
  console.error('Babel compilation FAILED:', err.message);
  if (err.loc) console.error('Location:', err.loc);
  process.exit(1);
}
