const fs = require('fs');

const integrated = fs.readFileSync('scratch/test_integration.html', 'utf8');
fs.writeFileSync('index.html', integrated, 'utf8');
console.log('Successfully wrote integrated index.html! Length:', integrated.length);
