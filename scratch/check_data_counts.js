const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

console.log('=== EXACT GAME DATA COUNTS ===');

// CITIES
const citiesMatch = content.match(/const CITIES_DB = \[([\s\S]*?)\];/);
if (citiesMatch) {
  const count = (citiesMatch[1].match(/name:\s*'/g) || []).length;
  console.log(`CITIES_DB cities: ${count}`);
}

// SKILLS
const skillsMatch = content.match(/const SKILLS_DB = \[([\s\S]*?)\];/);
if (skillsMatch) {
  const count = (skillsMatch[1].match(/key:\s*'/g) || []).length;
  console.log(`SKILLS_DB skills: ${count}`);
}

// CAR_TEMPLATES
const carMatch = content.match(/const CAR_TEMPLATES = \[([\s\S]*?)\];/);
if (carMatch) {
  const count = (carMatch[1].match(/model:\s*'/g) || []).length;
  console.log(`CAR_TEMPLATES cars: ${count}`);
}

// ACHIEVEMENTS
const achMatch = content.match(/const ACHIEVEMENTS = \[([\s\S]*?)\];/);
if (achMatch) {
  const count = (achMatch[1].match(/id:\s*'/g) || []).length;
  console.log(`ACHIEVEMENTS: ${count}`);
}
