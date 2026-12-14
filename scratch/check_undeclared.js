const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const htmlPath = path.resolve(__dirname, '..', 'index.html');
if (!fs.existsSync(htmlPath)) {
  console.error(`[check_undeclared] File not found: ${htmlPath}`);
  process.exit(1);
}

const html = fs.readFileSync(htmlPath, 'utf8');
const scriptMatches = [...html.matchAll(/<script\s+type=["']text\/babel["']>([\s\S]*?)<\/script>/gi)];

if (scriptMatches.length === 0) {
  console.error('[check_undeclared] No <script type="text/babel"> found in index.html');
  process.exit(1);
}

const targetCodes = [
  2304, // Cannot find name '...'
  2552, // Cannot find name '...'. Did you mean '...'?
  2588, // Cannot assign to '...' because it is a constant
  2451  // Cannot redeclare block-scoped variable '...'
];

const globalsFileName = 'globals.d.ts';
const globalsDts = `
  declare const React: any;
  declare const ReactDOM: any;
  declare const html2canvas: any;
  declare const tailwind: any;
  declare const Ya: any;
`;

const options = {
  allowJs: true,
  checkJs: true,
  noEmit: true,
  jsx: ts.JsxEmit.React,
  target: ts.ScriptTarget.ES2020,
  module: ts.ModuleKind.ESNext,
  lib: ['lib.es2020.d.ts', 'lib.dom.d.ts'],
  skipLibCheck: true
};

const defaultHost = ts.createCompilerHost(options);

let allFailedDiagnostics = [];

scriptMatches.forEach((m, idx) => {
  const code = m[1];
  const fileName = `extracted_script_${idx + 1}.jsx`;

  const customHost = {
    ...defaultHost,
    getSourceFile: (fName, languageVersion) => {
      if (fName === fileName) {
        return ts.createSourceFile(fName, code, languageVersion, true, ts.ScriptKind.JSX);
      }
      if (fName === globalsFileName) {
        return ts.createSourceFile(fName, globalsDts, languageVersion, true, ts.ScriptKind.TS);
      }
      return defaultHost.getSourceFile(fName, languageVersion);
    },
    writeFile: () => {},
    fileExists: (fName) => fName === fileName || fName === globalsFileName || defaultHost.fileExists(fName),
    readFile: (fName) => (fName === fileName ? code : fName === globalsFileName ? globalsDts : defaultHost.readFile(fName))
  };

  const program = ts.createProgram([globalsFileName, fileName], options, customHost);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  const targetDiagnostics = diagnostics.filter(d => targetCodes.includes(d.code));

  targetDiagnostics.forEach(d => {
    const file = d.file;
    let lineStr = '?';
    let colStr = '?';
    if (file) {
      const pos = file.getLineAndCharacterOfPosition(d.start);
      lineStr = pos.line + 1;
      colStr = pos.character + 1;
    }
    const message = ts.flattenDiagnosticMessageText(d.messageText, '\n');
    allFailedDiagnostics.push({
      scriptIdx: idx + 1,
      line: lineStr,
      col: colStr,
      code: d.code,
      message
    });
  });
});

if (allFailedDiagnostics.length > 0) {
  console.error(`\n❌ [check_undeclared] Found ${allFailedDiagnostics.length} fatal error(s) in <script type="text/babel">:\n`);
  allFailedDiagnostics.forEach(err => {
    console.error(`  [Script ${err.scriptIdx} | Line ${err.line}:${err.col}] TS${err.code}: ${err.message}`);
  });
  console.error('\nFix the errors above before continuing.\n');
  process.exit(1);
}

console.log('✅ [check_undeclared] No undeclared variables, missing names, or const reassignments found (TS2304, TS2552, TS2588, TS2451: 0 errors).');
process.exit(0);
