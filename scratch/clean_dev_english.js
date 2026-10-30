const fs = require('fs');

const path = 'index.html';
let content = fs.readFileSync(path, 'utf8');

fs.writeFileSync('index.html.bak_ru_cleanup', content, 'utf8');
console.log('🔧 Очищаем Dev Studio от английских системных названий и переменных...');

// 1. Русификация бейджа в шапке
content = content.replace(
  /DEBUG ACTIVE/g,
  'ТЕСТОВЫЙ РЕЖИМ'
);

// 2. Очистка заголовков времени и городов от имен переменных
content = content.replace(
  /ПЕРЕМОТКА ДНЕЙ\s*\([^)]*PLAYER\.DAY[^)]*\)/gi,
  'ПЕРЕМОТКА ВРЕМЕНИ'
);
content = content.replace(
  /МГНОВЕННАЯ ТЕЛЕПОРТАЦИЯ\s*\([^)]*CITIES_DB[^)]*\)/gi,
  'МГНОВЕННОЕ ПЕРЕМЕЩЕНИЕ (16 ГОРОДОВ)'
);

// 3. Очистка оснащения и цеха от GAUGETIER / OBDTIER / GARAGETIER
content = content.replace(
  /★ ПОЛНЫЙ ФАРШ ЦЕХА\s*\([^)]*\)/gi,
  '★ ВЫДАТЬ ВСЁ ТОПОВОЕ ОБОРУДОВАНИЕ И ЦЕХ'
);
content = content.replace(
  /ТОЛЩИНОМЕР ЛКП\s*\([^)]*GAUGETIER[^)]*\)/gi,
  'ТОЛЩИНОМЕР ЛКП'
);
content = content.replace(
  /АВТОСКАНЕР OBD-II\s*\([^)]*OBDTIER[^)]*\)/gi,
  'ДИАГНОСТИЧЕСКИЙ СКАНЕР'
);
content = content.replace(
  /ЦЕХ И СЕРВИС\s*\([^)]*GARAGETIER[^)]*\)/gi,
  'ОБОРУДОВАНИЕ СТО И ЦЕХА'
);

// 4. Очистка репутации от player.rep
content = content.replace(
  /Ползунок репутации\s*player\.rep/gi,
  'Репутация перекупа'
);

// 5. Очистка 14 навыков от технических ключей (eye:, mechanic:, etc.)
const perkKeys = [
  'eye', 'psychologist', 'mechanic', 'bargain', 'logistics', 'media',
  'it_diagnostic', 'lawyer', 'dismantle', 'garage_boss', 'auctioneer',
  'mreoConnections', 'endoscope', 'freelance'
];

perkKeys.forEach(k => {
  const reg = new RegExp(`${k}:\\s*`, 'g');
  content = content.replace(reg, '');
});

fs.writeFileSync(path, content, 'utf8');
console.log('✅ index.html успешно очищен от английских кодовых вставок!');
