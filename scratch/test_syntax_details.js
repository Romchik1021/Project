const fs = require('fs');
const ts = require('typescript');

const html = fs.readFileSync('index.html', 'utf8');

// Let's create a program with index.html as a source file (how VS Code treats it if language mode is TSX or JS)
const sfTsx = ts.createSourceFile('index.tsx', html, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
console.log('TSX parse diagnostics count on full index.html:', sfTsx.parseDiagnostics.length);
sfTsx.parseDiagnostics.slice(0, 10).forEach(d => {
  const pos = sfTsx.getLineAndCharacterOfPosition(d.start);
  console.log(`TSX Line ${pos.line + 1}: ${d.messageText}`);
});

// Now let's check with script offset
const scriptIdx = html.indexOf('<script type="text/babel">');
const beforeScript = html.substring(0, scriptIdx + '<script type="text/babel">'.length);
const beforeLines = beforeScript.split('\n').length - 1;
console.log('Script tag starts at line:', beforeLines + 1);

// What if the script content has TS diagnostics?
const scriptMatches = [...html.matchAll(/<script\s+type=["']text\/babel["']>([\s\S]*?)<\/script>/gi)];
const scriptContent = scriptMatches[0][1];

// Let's simulate line numbers in index.html by prepending blank lines
const paddedScript = '\n'.repeat(beforeLines) + scriptContent;
const sfPadded = ts.createSourceFile('index.padded.tsx', paddedScript, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
console.log('Padded script parse diags:', sfPadded.parseDiagnostics.length);
sfPadded.parseDiagnostics.forEach(d => {
  const pos = sfPadded.getLineAndCharacterOfPosition(d.start);
  console.log(`Padded Line ${pos.line + 1}: ${d.messageText}`);
});
