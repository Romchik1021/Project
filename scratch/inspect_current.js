const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

function snippet(query, before = 50, after = 300) {
  const idx = html.indexOf(query);
  if (idx === -1) return 'NOT FOUND: ' + query;
  return html.substring(Math.max(0, idx - before), Math.min(html.length, idx + query.length + after));
}

console.log('=== SKILLS_DB ===');
const skillsMatch = html.match(/const SKILLS_DB = \[([\s\S]*?)\];/);
if (skillsMatch) {
  const code = skillsMatch[0];
  const keys = Array.from(code.matchAll(/key:\s*['"]([^'"]+)['"]/g), m => m[1]);
  console.log('Skills count:', keys.length);
  console.log('Keys:', keys);
  console.log('Full SKILLS_DB:\n', code);
}

console.log('\n=== getSkillPointsForLevel ===');
console.log(snippet('getSkillPointsForLevel', 50, 400));

console.log('\n=== checkLevelUp ===');
console.log(snippet('function checkLevelUp', 50, 500));

console.log('\n=== handleSavePlateToSafe ===');
console.log(snippet('handleSavePlateToSafe', 50, 600));

console.log('\n=== energy in MREO ===');
console.log(snippet('handleSpinPlate', 50, 800));
