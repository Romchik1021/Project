const fs = require('fs');
const path = require('path');

const matrixData = require('./cities_matrix.json');
const matrix = matrixData.matrix;

let html = fs.readFileSync('index.html', 'utf8');

// Format matrix nicely for insertion:
const matrixLines = Object.entries(matrix).map(([c1, dists]) => {
  const inner = Object.entries(dists)
    .filter(([c2]) => c2 !== c1)
    .map(([c2, d]) => `'${c2}': ${d}`)
    .join(', ');
  return `      '${c1}': { ${inner} }`;
}).join(',\n');

const newBlock = `    const CITIES_DB = [
      { id: 'nsk', name: 'Новосибирск', dist: 3226, minLvl: 4 },
      { id: 'omsk', name: 'Омск', dist: 2577, minLvl: 3 },
      { id: 'krs', name: 'Красноярск', dist: 4001, minLvl: 4 },
      { id: 'ekb', name: 'Екатеринбург', dist: 1664, minLvl: 2 },
      { id: 'sam', name: 'Самара', dist: 1095, minLvl: 2 },
      { id: 'kzn', name: 'Казань', dist: 830, minLvl: 1 },
      { id: 'nn', name: 'Нижний Новгород', dist: 431, minLvl: 1 },
      { id: 'msk', name: 'Москва', dist: 0, minLvl: 1 },
      { id: 'podolsk', name: 'Подольск', dist: 42, minLvl: 1 },
      { id: 'tver', name: 'Тверь', dist: 182, minLvl: 1 },
      { id: 'spb', name: 'Санкт-Петербург', dist: 706, minLvl: 1 },
      { id: 'krd', name: 'Краснодар', dist: 1348, minLvl: 2 },
      { id: 'nvr', name: 'Новороссийск', dist: 1493, minLvl: 2 },
      { id: 'blg', name: 'Благовещенск', dist: 7560, minLvl: 6 },
      { id: 'khb', name: 'Хабаровск', dist: 8244, minLvl: 6 },
      { id: 'vld', name: 'Владивосток', dist: 8715, minLvl: 6 },
    ];

    // Точная симметричная матрица реальных автодорожных расстояний (км) между всеми 16 городами РФ:
    const CITY_DISTANCES = {
${matrixLines}
    };

    function getDistance(c1, c2) {
      if (!c1 || !c2 || c1 === c2) return 0;
      if (CITY_DISTANCES[c1]?.[c2] !== undefined) return CITY_DISTANCES[c1][c2];
      if (CITY_DISTANCES[c2]?.[c1] !== undefined) return CITY_DISTANCES[c2][c1];
      const city1 = CITIES_DB.find(c => c.name === c1) || CITIES_DB[0];
      const city2 = CITIES_DB.find(c => c.name === c2) || CITIES_DB[0];
      return Math.abs((city1.dist || 0) - (city2.dist || 0));
    }

    function getMaxTravelDistByLevel(lvl) {
      if (lvl <= 1) return 950;
      if (lvl === 2) return 1750;
      if (lvl === 3) return 2800;
      if (lvl === 4) return 4200;
      if (lvl === 5) return 6500;
      return 99999;
    }`;

// Target block in index.html:
const startMarker = '    const CITIES_DB = [';
const endMarker = '    const EQUIP_PRICES = {';

const startIdx = html.indexOf(startMarker);
const endIdx = html.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1) {
  console.error('Markers not found!');
  process.exit(1);
}

const before = html.substring(0, startIdx);
const after = html.substring(endIdx);

html = before + newBlock + '\n\n' + after;

// Also format the ticket distance: {formatNumber(c.dist)} км от вас
html = html.replace(
  '<span className="text-[10px] text-slate-400 font-mono">{c.dist} км от вас</span>',
  '<span className="text-[10px] text-slate-400 font-mono">{formatNumber(c.dist)} км от вас</span>'
);

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully applied realistic city distances to index.html!');
