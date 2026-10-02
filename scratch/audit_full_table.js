const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

console.log('═══════════════════════════════════════════════════════════════════════════════');
console.log('ЭТАП 1. ПОЛНЫЙ АУДИТ ТЕКУЩЕЙ БАЗЫ АВТОМОБИЛЕЙ И ЦЕНОВЫХ АНОМАЛИЙ');
console.log('═══════════════════════════════════════════════════════════════════════════════\n');

// 1. CAR_TEMPLATES
const carTmplRegex = /\{\s*make:\s*'([^']+)',\s*model:\s*'([^']+)',\s*category:\s*'([^']+)',\s*drive:\s*'([^']+)',\s*years:\s*\[([^\]]+)\],\s*basePrice:\s*(\d+),\s*maxPrice:\s*(\d+)/g;
let m;
const marketCars = [];
while ((m = carTmplRegex.exec(content)) !== null) {
  marketCars.push({
    id: `${m[1]}_${m[2]}`.toLowerCase().replace(/[^a-z0-9]/g, '_'),
    name: `${m[1]} ${m[2]}`,
    category: m[3],
    basePrice: parseInt(m[6], 10),
    maxPrice: parseInt(m[7], 10),
    channel: 'Рынок'
  });
}

// 2. CONTAINER_AUCTION_CARS_DB
const contCarRegex = /\{\s*(?:key:\s*'([^']+)',\s*)?make:\s*'([^']+)',\s*model:\s*'([^']+)',\s*year:\s*(\d+),\s*tier:\s*'([^']+)',\s*shape:\s*'([^']+)'(?:,\s*basePrice:\s*(\d+))?(?:,\s*minPrice:\s*(\d+))?(?:,\s*maxPrice:\s*(\d+))?,\s*mult:\s*([\d\.]+)/g;
const containerCars = [];
while ((m = contCarRegex.exec(content)) !== null) {
  containerCars.push({
    id: (m[1] || `${m[2]}_${m[3]}`).toLowerCase().replace(/[^a-z0-9]/g, '_'),
    name: `${m[2]} ${m[3]}`,
    category: m[5],
    basePrice: m[7] ? parseInt(m[7], 10) : null,
    minPrice: m[8] ? parseInt(m[8], 10) : null,
    maxPrice: m[9] ? parseInt(m[9], 10) : null,
    mult: parseFloat(m[10]),
    channel: 'Контейнеры'
  });
}

// 3. Garage Auction Cars
const garageCarRegex = /\{\s*make:\s*'([^']+)',\s*model:\s*'([^']+)',\s*year:\s*(\d+),\s*price:\s*(\d+),\s*desc:\s*'([^']+)'\s*\}/g;
const garageCars = [];
while ((m = garageCarRegex.exec(content)) !== null) {
  garageCars.push({
    id: `garage_${m[1]}_${m[2]}`.toLowerCase().replace(/[^a-z0-9]/g, '_'),
    name: `${m[1]} ${m[2]}`,
    year: parseInt(m[3], 10),
    price: parseInt(m[4], 10),
    channel: 'Аукцион гаражей'
  });
}

console.log(`Всего найдено моделей в коде:`);
console.log(`- Авторынок (CAR_TEMPLATES): ${marketCars.length}`);
console.log(`- Контейнерный конфискат (CONTAINER_AUCTION_CARS_DB): ${containerCars.length}`);
console.log(`- Аукцион заброшенных гаражей: ${garageCars.length}`);
console.log(`ИТОГО уникальных шаблонов лотов: ${marketCars.length + containerCars.length + garageCars.length}\n`);

// Analysis of Skews / Anomalies
console.log('--- АНАЛИЗ ПЕРЕКОСОВ И ЦЕНОВЫХ АНОМАЛИЙ ---');
const anomalies = [];

marketCars.forEach(c => {
  // Cheap car anomaly
  if (c.category === 'budget' && c.basePrice > 250000) {
    anomalies.push(`[РЫНОК] Бюджетка слишком дорогая: ${c.name} (${c.basePrice.toLocaleString()} ₽ > 250k)`);
  }
  // Premium / Lux skews
  if (c.category === 'premium' && c.basePrice < 1000000) {
    anomalies.push(`[РЫНОК] Премиум/Внедорожник слишком дешёвый: ${c.name} (${c.basePrice.toLocaleString()} ₽ < 1 млн ₽)`);
  }
  if (c.category === 'luxury' && c.basePrice < 15000000) {
    anomalies.push(`[РЫНОК] Люкс/Суперкар дешевле 15 млн ₽: ${c.name} (${c.basePrice.toLocaleString()} ₽ < 15 млн ₽)`);
  }
  if (c.category === 'business' && c.basePrice < 500000) {
    anomalies.push(`[РЫНОК] Бизнес-класс на уровне жигулей: ${c.name} (${c.basePrice.toLocaleString()} ₽ < 500k)`);
  }
});

containerCars.forEach(c => {
  if (c.tier === 'luxury' || c.tier === 'premium') {
    if (c.tier === 'luxury') {
      anomalies.push(`[КОНТЕЙНЕРЫ] Наличие ультра-люкса в дропе контейнеров: ${c.name} (класс ${c.tier}) — нарушает запрет лакшери в контейнерах!`);
    }
  }
});

console.log(`Обнаружено аномалий: ${anomalies.length}`);
anomalies.slice(0, 25).forEach(a => console.log('  ⚠️ ' + a));
if (anomalies.length > 25) console.log(`  ... и ещё ${anomalies.length - 25} аномалий.`);

// Print summary by class
console.log('\n--- ТЕКУЩИЕ ДИАПАЗОНЫ ЦЕН ПО КАТЕГОРИЯМ В CAR_TEMPLATES ---');
const catGroups = {};
marketCars.forEach(c => {
  if (!catGroups[c.category]) catGroups[c.category] = [];
  catGroups[c.category].push(c);
});

for (const [cat, list] of Object.entries(catGroups)) {
  const minP = Math.min(...list.map(c => c.basePrice));
  const maxP = Math.max(...list.map(c => c.basePrice));
  const minM = Math.min(...list.map(c => c.maxPrice));
  const maxM = Math.max(...list.map(c => c.maxPrice));
  console.log(`• [${cat.toUpperCase()}] (${list.length} шт.): basePrice ${minP.toLocaleString()} – ${maxP.toLocaleString()} ₽ | коридор ${minM.toLocaleString()} – ${maxM.toLocaleString()} ₽`);
}
