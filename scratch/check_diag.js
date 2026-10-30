const fs = require('fs');
const ts = require('typescript');

const html = fs.readFileSync('index.html', 'utf8');
const scriptMatches = [...html.matchAll(/<script\s+type=["']text\/babel["']>([\s\S]*?)<\/script>/gi)];
const code = scriptMatches[0][1];
const lines = code.split('\n');

console.log('Total script lines:', lines.length);

const sf = ts.createSourceFile('test.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
const diags = sf.parseDiagnostics;
console.log('Diagnostics count:', diags.length);

diags.forEach(d => {
  const pos = sf.getLineAndCharacterOfPosition(d.start);
  console.log(`Line ${pos.line + 1}: ${d.messageText}`);
  console.log('CODE AT LINE:');
  console.log(lines.slice(Math.max(0, pos.line - 2), pos.line + 3).join('\n'));
});
