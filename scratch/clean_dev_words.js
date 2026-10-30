const fs = require('fs');

const path = 'index.html';
let content = fs.readFileSync(path, 'utf8');

// 1. Вкладка «Капитал & Энергия»
content = content.replace(/НАЛИЧНЫЕ СРЕДСТВА\s*\([^)]*PLAYER\.BALANCE[^)]*\)/gi, 'НАЛИЧНЫЕ СРЕДСТВА');
content = content.replace(/Плавный\s+range-ползунок/gi, 'Плавный ползунок');
content = content.replace(/ЭНЕРГИЯ И СИЛЫ\s*\([^)]*PLAYER\.ENERGY[^)]*\)/gi, 'ЭНЕРГИЯ И СИЛЫ');
content = content.replace(/Range-ползунок\s+сил/gi, 'Ползунок сил');

// 2. Вкладка «Оснащение & Цех»
content = content.replace(/★ ПОЛНЫЙ ФАРШ ЦЕХА\s*\([^)]*\)/gi, '★ ВЫДАТЬ ВСЁ ТОПОВОЕ ОБОРУДОВАНИЕ');
content = content.replace(/ТОЛЩИНОМЕР ЛКП\s*\([^)]*GAUGETIER[^)]*\)/gi, 'ТОЛЩИНОМЕР ЛКП');
content = content.replace(/АВТОСКАНЕР OBD-II\s*\([^)]*OBDTIER[^)]*\)/gi, 'ДИАГНОСТИЧЕСКИЙ СКАНЕР');
content = content.replace(/ЦЕХ И СЕРВИС\s*\([^)]*GARAGETIER[^)]*\)/gi, 'ОБОРУДОВАНИЕ СТО И ЦЕХА');
content = content.replace(/\[1\]\s*ETARI ET-555/gi, '[1] Этари 555');
content = content.replace(/\[1\]\s*ELM 327/gi, '[1] Базовый сканер');
content = content.replace(/\[2\]\s*Launch\/VAS/gi, '[2] Дилерский сканер');
content = content.replace(/\[3\]\s*LAUNCH PROS/gi, '[3] Проф-сканер');
content = content.replace(/\[2\]\s*Инструмент PRO/gi, '[2] Проф-инструмент');

// 3. Вкладка «Мир, Дни & Телепорт»
content = content.replace(/ПЕРЕМОТКА ДНЕЙ\s*\([^)]*PLAYER\.DAY[^)]*\)/gi, 'ПЕРЕМОТКА ВРЕМЕНИ');
content = content.replace(/МГНОВЕННАЯ ТЕЛЕПОРТАЦИЯ\s*\([^)]*CITIES_DB[^)]*\)/gi, 'МГНОВЕННОЕ ПЕРЕМЕЩЕНИЕ (16 ГОРОДОВ)');

// 4. Вкладка «Навыки»
content = content.replace(/УРОВЕНЬ АВТОРИТЕТА,\s*SP\s*И РЕПУТАЦИЯ/gi, 'УРОВЕНЬ АВТОРИТЕТА И РЕПУТАЦИЯ');
content = content.replace(/Очки навыков\s*\(SP\):/gi, 'Очки навыков:');
content = content.replace(/\+5\s*SP/gi, '+5 Очков');
content = content.replace(/Сбросить\s*SP\s*\(0\)/gi, 'Сбросить очки (0)');
content = content.replace(/Ползунок репутации\s*player\.rep/gi, 'Репутация авторитета');

fs.writeFileSync(path, content, 'utf8');
console.log('✅ Все технические вставки и английские слова успешно заменены!');
