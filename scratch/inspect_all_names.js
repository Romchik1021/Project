const fs = require('fs');
const parser = require('@babel/parser');
const traverse = require('@babel/traverse').default;

const code = fs.readFileSync('index.html', 'utf8');
const scriptMatch = code.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
const jsCode = scriptMatch[1];
const lineOffset = code.substring(0, scriptMatch.index).split('\n').length;

const ast = parser.parse(jsCode, {
  sourceType: 'module',
  plugins: ['jsx']
});

traverse(ast, {
  MemberExpression(path) {
    if (!path.node.computed && path.node.property.name === 'name') {
      const line = path.node.loc.start.line + lineOffset - 1;
      const start = path.node.object.start;
      const end = path.node.object.end;
      const objText = jsCode.substring(start, end);
      
      // Find enclosing function / component
      let parentFunc = path.getFunctionParent();
      let funcName = 'anonymous';
      if (parentFunc) {
        if (parentFunc.node.id) funcName = parentFunc.node.id.name;
        else if (parentFunc.parentPath && parentFunc.parentPath.node.id) funcName = parentFunc.parentPath.node.id.name;
      }
      
      console.log(`L${line} [${funcName}] ${objText}.name (optional: ${Boolean(path.node.optional)})`);
    }
  },
  OptionalMemberExpression(path) {
    if (!path.node.computed && path.node.property.name === 'name') {
      const line = path.node.loc.start.line + lineOffset - 1;
      const start = path.node.object.start;
      const end = path.node.object.end;
      const objText = jsCode.substring(start, end);
      
      let parentFunc = path.getFunctionParent();
      let funcName = 'anonymous';
      if (parentFunc) {
        if (parentFunc.node.id) funcName = parentFunc.node.id.name;
        else if (parentFunc.parentPath && parentFunc.parentPath.node.id) funcName = parentFunc.parentPath.node.id.name;
      }
      
      console.log(`L${line} [${funcName}] ${objText}?.name (OPTIONAL)`);
    }
  }
});
