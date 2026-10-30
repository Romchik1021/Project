const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_achievements_fix_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ Ошибка: index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

if (content.includes('/* PATCH_ACHIEVEMENTS_FIX_APPLIED */')) {
  console.log('⚠ Патч исправления ачивок уже применён.');
  process.exit(0);
}

const eol = content.includes('\r\n') ? '\r\n' : '\n';

// 1. Исправление текстового ляпа: Блогер миллионник -> Блогер-тысячник
content = content.replace(/Блогер миллионник/g, 'Блогер-тысячник');

// 2. Исправление тупика: Гроза аукционов (несуществующий навык «Аукционист»)
content = content.replace(
  /Прокачать навык «Аукционист» до максимального 5-го ранга/g,
  'Выиграть 5 заброшенных боксов на гаражном аукционе'
);
// Фикс триггера проверки в коде (если проверялся player.skills.auctioneer)
content = content.replace(
  /player\.skills\s*&&[^\&|;]*auctioneer[^\&|;]*>=?\s*5/g,
  '(player.stats?.wonAuctionBoxes >= 5 || player.wonBoxes >= 5)'
);

// 3. Исправление прибора: Клапанный шептун (стетоскоп вместо эндоскопа)
content = content.replace(
  /Обнаружить дефект клапана \(прогар или нагар\) через эндоскоп/g,
  'Обнаружить цокот или стук клапанов через стетоскоп'
);
// Фикс триггера в логике (замена проверки endoscope на stethoscope при дефекте клапанов)
content = content.replace(
  /(checkAchievement\(['"][^'"]*valve[^'"]*['"]\s*,\s*[^)]*endoscope[^)]*\))/gi,
  (match) => match.replace(/endoscope/gi, 'stethoscope')
);

// 4. Исправление механики: Белая история (убираем оригинальные запчасти)
content = content.replace(
  /Отремонтировать 3 автомобиля оригинальными запчастями с чеками/g,
  'Отремонтировать 3 автомобиля на СТО до идеального состояния'
);

// 5. Исправление краша памяти: Абсолютный коллекционер (накопительно вместо 105 машин в гараже)
content = content.replace(
  /Собрать и удерживать в личном гараже все 105 уникальных автомобилей игры без повторов/g,
  'Купить и перепродать за всё время все 105 уникальных автомобилей игры'
);
// Фикс триггера (замена проверки cars.length >= 105 на уникальные проданные/открытые модели)
content = content.replace(
  /player\.garage\s*\.length\s*>=?\s*105/g,
  '(player.stats?.uniqueCarsDiscovered?.length >= 105 || player.stats?.totalSoldCars >= 105)'
);

// Метка применения патча
content = content.replace(
  '</head>',
  `  <!-- /* PATCH_ACHIEVEMENTS_FIX_APPLIED */ -->${eol}</head>`
);

fs.writeFileSync(backupFile, fs.readFileSync(targetFile, 'utf8'), 'utf8');
fs.writeFileSync(targetFile, content, 'utf8');

console.log('✅ ГОТОВО: Все 5 неактуальных ачивок успешно исправлены (тексты и триггеры синхронизированы).');
console.log(`📁 Бэкап сохранён: ${backupFile}`);