const fs = require('fs');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const code = fs.readFileSync('index.html', 'utf8');

const scriptMatch = code.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
if (!scriptMatch) {
  console.log('No script tag found');
  process.exit(1);
}

const jsCode = scriptMatch[1];
const lineOffset = code.substring(0, scriptMatch.index).split('\n').length;

const ast = parser.parse(jsCode, {
  sourceType: 'module',
  plugins: ['jsx']
});

const nameAccesses = [];

traverse(ast, {
  MemberExpression(path) {
    if (!path.node.computed && path.node.property.name === 'name') {
      const isOptional = path.node.optional;
      const start = path.node.object.start;
      const end = path.node.object.end;
      const objText = jsCode.substring(start, end);
      const loc = path.node.loc.start;
      nameAccesses.push({
        line: loc.line + lineOffset - 1,
        objText: objText,
        isOptional: isOptional
      });
    }
  },
  OptionalMemberExpression(path) {
    if (!path.node.computed && path.node.property.name === 'name') {
      const start = path.node.object.start;
      const end = path.node.object.end;
      const objText = jsCode.substring(start, end);
      const loc = path.node.loc.start;
      nameAccesses.push({
        line: loc.line + lineOffset - 1,
        objText: objText,
        isOptional: true
      });
    }
  }
});

console.log('Total MemberExpressions accessing .name:', nameAccesses.length);
nameAccesses.filter(n => !n.isOptional).forEach(n => {
  console.log('L' + n.line + ': ' + n.objText + '.name');
});
