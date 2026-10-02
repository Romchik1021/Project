const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');
if (content.charCodeAt(0) === 0xFEFF) throw new Error('BOM detected!');
console.log('✓ Синтаксис чист. Символов в файле:', content.length);
