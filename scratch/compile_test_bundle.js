const fs = require('fs');
const vm = require('vm');

const babelMin = fs.readFileSync('vendor/babel.min.js', 'utf8');
const html = fs.readFileSync('scratch/test_index.html', 'utf8');
const startTag = '<script type="text/babel">';
const endTag = '</script>';
const sIdx = html.indexOf(startTag);
const eIdx = html.lastIndexOf(endTag);
const code = html.slice(sIdx + startTag.length, eIdx);

const ctx = { window: {}, console };
vm.createContext(ctx);
vm.runInContext(babelMin, ctx);
const res = ctx.Babel.transform(code, { presets: ['react'] });
fs.writeFileSync('scratch/compiled_test_bundle.js', res.code);
console.log('Successfully compiled test bundle! Length:', res.code.length);
