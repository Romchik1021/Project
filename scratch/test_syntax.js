const fs = require('fs');
const ts = require('typescript');

const html = fs.readFileSync('index.html', 'utf8');
const scriptMatches = [...html.matchAll(/<script\s+type=["']text\/babel["']>([\s\S]*?)<\/script>/gi)];

scriptMatches.forEach((m, idx) => {
  const sf = ts.createSourceFile('test.tsx', m[1], ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const diags = sf.parseDiagnostics;
  console.log('Script', idx, 'parse diagnostics count:', diags.length);
  if (diags.length > 0) {
    diags.slice(0, 15).forEach(d => {
      const pos = sf.getLineAndCharacterOfPosition(d.start);
      console.log(`Line ${pos.line + 1}: ${d.messageText}`);
    });
  }
});
