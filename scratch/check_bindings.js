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

const functionsToCheck = ['getMaxMarkupForTier', 'getMarkupAnalysis', 'calculateSellerFloors', 'calculateDealExposure', 'TutorialModal'];

functionsToCheck.forEach(fnName => {
  let fnPath = null;
  traverse(ast, {
    FunctionDeclaration(path) {
      if (path.node.id && path.node.id.name === fnName) {
        fnPath = path;
      }
    }
  });

  if (fnPath) {
    const unresolved = [];
    fnPath.traverse({
      Identifier(idPath) {
        // Skip properties of MemberExpression (e.g., obj.prop)
        if (idPath.parentPath.isMemberExpression({ property: idPath.node }) && !idPath.parentPath.node.computed) return;
        // Skip object key definitions { key: val }
        if (idPath.parentPath.isObjectProperty({ key: idPath.node }) && !idPath.parentPath.node.computed) return;
        // Skip JSX attributes
        if (idPath.parentPath.isJSXAttribute() || idPath.parentPath.isJSXIdentifier()) return;

        const name = idPath.node.name;
        // Global / built-in whitelist
        const globals = ['window', 'document', 'performance', 'Math', 'Number', 'Boolean', 'String', 'Array', 'Date', 'JSON', 'requestAnimationFrame', 'cancelAnimationFrame', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'localStorage', 'console', 'React', 'useState', 'useEffect', 'useRef', 'useMemo', 'useCallback'];
        if (globals.includes(name)) return;

        if (!idPath.scope.hasBinding(name)) {
          unresolved.push(name);
        }
      }
    });
    console.log(`Function ${fnName} unresolved identifiers:`, [...new Set(unresolved)]);
  } else {
    console.log(`Function ${fnName} not found!`);
  }
});
