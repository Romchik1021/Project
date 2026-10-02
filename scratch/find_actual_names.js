const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

function findDecl(name) {
  const idx = content.indexOf(name);
  if (idx !== -1) {
    console.log(`Found "${name}" at index ${idx}:`);
    console.log(content.slice(idx, idx + 120).replace(/\r?\n/g, ' '));
  } else {
    console.log(`"${name}" NOT found!`);
  }
}

findDecl('CAR_TEMPLATES');
findDecl('CITIES');
findDecl('SKILLS');
findDecl('buyCar');
findDecl('sellCar');
findDecl('nextDay');
findDecl('garage');
findDecl('bank');
findDecl('detail');
