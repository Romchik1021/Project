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

console.log('Inspecting TutorialModal...');
let tutorialNode = null;
traverse(ast, {
  FunctionDeclaration(path) {
    if (path.node.id && path.node.id.name === 'TutorialModal') {
      tutorialNode = path;
    }
  }
});

if (tutorialNode) {
  console.log('TutorialModal found! Param count:', tutorialNode.node.params.length);
  const hooks = [];
  const stateVars = [];
  const undeclaredAccesses = [];

  tutorialNode.traverse({
    CallExpression(path) {
      const callee = path.node.callee;
      if (callee.type === 'MemberExpression' && callee.object.name === 'React') {
        hooks.push(callee.property.name);
      } else if (callee.type === 'Identifier' && callee.name.startsWith('use')) {
        hooks.push(callee.name);
      }
    }
  });

  console.log('Hooks used in TutorialModal:', hooks);
} else {
  console.log('TutorialModal not found!');
}
