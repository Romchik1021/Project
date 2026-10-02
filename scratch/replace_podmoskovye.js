const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. In CITIES_DB:
html = html.replace(
  "{ id: 'mo', name: 'Подмосковье', dist: 3380, minLvl: 4 },",
  "{ id: 'podolsk', name: 'Подольск', dist: 3380, minLvl: 4 },"
);

// 2. In CITY_PLATE_REGIONS:
html = html.replace(
  "'Подмосковье': '50',",
  "'Подольск': '50',"
);

// 3. In REGIONAL_CLUSTERS:
html = html.replace(
  "{ id: 'mo', name: 'Подмосковье', reg: '50', icon: 'fa-tree-city', desc: 'Гаражная классика и строительные универсалы' },",
  "{ id: 'podolsk', name: 'Подольск', reg: '50', icon: 'fa-tree-city', desc: 'Гаражная классика и строительные универсалы Подмосковья' },"
);

// 4. In sanitization block, add migration from 'Подмосковье' to 'Подольск'
const sanitizationTarget = "if (parsedSave?.player) {";
const sanitizationAddition = `if (parsedSave?.player) {
          if (parsedSave.player.currentCity === 'Подмосковье') { parsedSave.player.currentCity = 'Подольск'; changed = true; }
          if (parsedSave.player.homeCity === 'Подмосковье') { parsedSave.player.homeCity = 'Подольск'; changed = true; }
          if (parsedSave.player.city === 'Подмосковье') { parsedSave.player.city = 'Подольск'; changed = true; }
          if (Array.isArray(parsedSave.player.boughtCities) && parsedSave.player.boughtCities.includes('Подмосковье')) {
            parsedSave.player.boughtCities = parsedSave.player.boughtCities.map(c => c === 'Подмосковье' ? 'Подольск' : c);
            changed = true;
          }`;

html = html.replace(sanitizationTarget, sanitizationAddition);

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully replaced Подмосковье with Подольск in index.html!');
