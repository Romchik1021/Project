const fs = require('fs');
const babel = require('@babel/parser');
const html = fs.readFileSync('index.html', 'utf8');

const scriptMatch = html.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.log('No babel script found');
  process.exit(1);
}
const code = scriptMatch[1];
console.log('Babel script length:', code.length);

try {
  const ast = babel.parse(code, {
    sourceType: 'module',
    plugins: ['jsx']
  });
  console.log('Babel parsed successfully! Statements count:', ast.program.body.length);
} catch (err) {
  console.error('Parse error:', err.message);
}
