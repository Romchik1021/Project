const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');

const indexPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

const target = '<div className="text-[10px] text-slate-400 leading-snug">Советы по марже, налогам и ремонту авто</div>';
const replacement = '<div className="text-[10px] text-slate-400 leading-snug">Подсказки в мини-играх осмотра и диагностики</div>';

if (!content.includes(target)) {
  console.error('Target text not found in index.html!');
  process.exit(1);
}

content = content.replace(target, replacement);

// Validate AST
const startTag = '<script type="text/babel">';
const endTag = '</script>';
const sIdx = content.indexOf(startTag) + startTag.length;
const eIdx = content.lastIndexOf(endTag);
const jsCode = content.slice(sIdx, eIdx);

try {
  const ast = parser.parse(jsCode, {
    sourceType: 'module',
    plugins: ['jsx']
  });
  console.log('✓ Babel AST parse SUCCESS! Root body count:', ast.program.body.length);
  fs.writeFileSync(indexPath, content, 'utf8');
  console.log('✓ Successfully updated index.html with new hint description!');
} catch (err) {
  console.error('✗ AST parse ERROR:', err.message);
  process.exit(1);
}
