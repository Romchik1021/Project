const fs = require('fs');
const babel = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const html = fs.readFileSync('index.html', 'utf8');
const scriptMatch = html.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
const code = scriptMatch[1];

const ast = babel.parse(code, {
  sourceType: 'module',
  plugins: ['jsx']
});

let conditionalHooks = [];

traverse(ast, {
  CallExpression(path) {
    const callee = path.node.callee;
    let hookName = null;
    if (callee.type === 'MemberExpression' && callee.object.name === 'React' && callee.property.name.startsWith('use')) {
      hookName = callee.property.name;
    } else if (callee.type === 'Identifier' && callee.name.startsWith('use')) {
      hookName = callee.name;
    }

    if (hookName) {
      // Check if inside IfStatement, ForStatement, WhileStatement, ConditionalExpression
      let parent = path.parentPath;
      while (parent) {
        if (parent.isIfStatement() || parent.isLoop() || parent.isConditionalExpression()) {
          conditionalHooks.push({ hook: hookName, line: path.node.loc?.start?.line });
          break;
        }
        parent = parent.parentPath;
      }
    }
  }
});

console.log('Conditional hooks found across entire file:', conditionalHooks);
