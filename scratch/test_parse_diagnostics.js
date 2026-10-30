const fs = require('fs');
const ts = require('typescript');

const html = fs.readFileSync('index.html', 'utf8');
const scriptMatches = [...html.matchAll(/<script\s+type=["']text\/babel["']>([\s\S]*?)<\/script>/gi)];

console.log('Found Babel scripts:', scriptMatches.length);

let totalParseErrors = 0;
scriptMatches.forEach((m, idx) => {
  const sf = ts.createSourceFile(`script_${idx+1}.jsx`, m[1], ts.ScriptTarget.ES2020, true, ts.ScriptKind.JSX);
  const diag = sf.parseDiagnostics || [];
  console.log(`Script ${idx + 1} parse diagnostics count: ${diag.length}`);
  if (diag.length > 0) {
    totalParseErrors += diag.length;
    diag.slice(0, 10).forEach(d => {
      const pos = sf.getLineAndCharacterOfPosition(d.start);
      console.log(`  Line ${pos.line + 1}:${pos.character + 1} [TS${d.code}]: ${ts.flattenDiagnosticMessageText(d.messageText, '\n')}`);
    });
  }
});

console.log('Total parse errors:', totalParseErrors);
