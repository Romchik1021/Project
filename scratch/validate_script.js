const fs = require('fs');
const parser = require('@babel/parser');

const content = fs.readFileSync('index.html', 'utf8');
const scriptMatch = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  throw new Error('No script tag found!');
}
console.log('Script length:', scriptMatch[1].length);

try {
  const ast = parser.parse(scriptMatch[1], {
    sourceType: 'module',
    plugins: ['jsx']
  });
  console.log('✓ Script parsed successfully with Babel! Total AST top-level statements:', ast.program.body.length);
} catch (err) {
  console.error('Parse error:', err.message, 'at', err.loc);
  process.exit(1);
}
