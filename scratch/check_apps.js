const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const regex = /activeApp\s*===?\s*['"]([a-zA-Z0-9_-]+)['"]/g;
const matches = new Set();
let m;
while ((m = regex.exec(content)) !== null) {
  matches.add(m[1]);
}
console.log('ActiveApp values checked with ===:', Array.from(matches));

const regexNav = /setActiveApp\(\s*['"]([a-zA-Z0-9_-]+)['"]\s*\)/g;
const navMatches = new Set();
while ((m = regexNav.exec(content)) !== null) {
  navMatches.add(m[1]);
}
console.log('setActiveApp called with:', Array.from(navMatches));
