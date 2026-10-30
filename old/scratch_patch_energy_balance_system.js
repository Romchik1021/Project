const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_energy_balance_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ Ошибка: index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

if (content.includes('/* PATCH_ENERGY_BALANCE_SYSTEM_APPLIED */')) {
  console.log('⚠ Патч баланса энергии уже применён.');
  process.exit(0);
}

const eol = content.includes('\r\n') ? '\r\n' : '\n';

// 1. ПЕРЕРАСЧЕТ ЧИСЛОВЫХ ЗНАЧЕНИЙ ЭНЕРГИИ В КОНФИГАХ И СТЕЙТАХ
// Кофе: 20 -> 15, Реклама: 50 -> 60
content = content.replace(/(COFFEE_ENERGY\s*[:=]\s*)20\b/g, '$115');
content = content.replace(/(ADS_ENERGY\s*[:=]\s*)50\b/g, '$160');
content = content.replace(/(COFFEE_PRICE\s*[:=]\s*)800\b/g, '$11500');

// Замена математики прибавки энергии в обработчиках
content = content.replace(/(\+\s*)20(\s*(?:;|\)|,\s*player|\s*\}))/g, (match, p1, p2) => {
  return `${p1}15${p2}`;
});
content = content.replace(/(\+\s*)50(\s*(?:;|\)|,\s*player|\s*\}))/g, (match, p1, p2) => {
  return `${p1}60${p2}`;
});

// 2. ОБНОВЛЕНИЕ ТЕКСТОВ В МОДАЛКЕ ПОПОЛНЕНИЯ ЭНЕРГИИ
// Текст кнопки кофе
content = content.replace(
  /Купить кофе\s*\(\+20\s*⚡\)/g,
  'Купить кофе (+15 ⚡)'
);
content = content.replace(
  />\s*800\s*₽?\s*</g,
  '>1 500 ₽<'
);

// Текст кнопки рекламы
content = content.replace(
  /Посмотреть рекламу\s*\(\+50\s*⚡\)/g,
  'Посмотреть рекламу (+60 ⚡)'
);
content = content.replace(
  /Короткий ролик — и снова в деле/g,
  'Хватит на 4 осмотра или 4 заказа подбора'
);

// Текст кнопки сна (Вариант 4)
content = content.replace(
  /Лечь спать\s*\(Бесплатно,\s*100\s*⚡\)/g,
  '🌙 Завершить день (+100 ⚡)'
);

// 3. ДОБАВЛЕНИЕ ПОДТВЕРЖДЕНИЯ ПЕРЕД СНОМ (Вариант 1 - FOMO)
// Находим вызов сна и оборачиваем в confirm-диалог
const sleepHandlerRegex = /(onClick=\{[^}]*(?:handleSleep|goToSleep|triggerSleep|sleep)[^}]*\})/g;

content = content.replace(sleepHandlerRegex, (match) => {
  return `onClick={(e) => {
    const ok = window.confirm('Внимание! При наступлении ночи текущие невыполненные заявки и начатые торги на авторынке сгорят. Завершить день?');
    if (!ok) return;
    ${match.slice(9, -1)}(e);
  }}`;
});

// 4. КОНТЕКСТНОЕ ОТКРЫТИЕ МОДАЛКИ ЭНЕРГИИ ПРИ НЕХВАТКЕ (Вариант 3)
// Если вызывается нотификация о нехватке энергии, автоматически триггерим открытие окна энергии
content = content.replace(
  /(showNotification\(['"][^'"]*Недостаточно энергии[^'"]*['"]\);)/g,
  `$1 if (typeof setShowEnergyModal === 'function') { setShowEnergyModal(true); } else if (typeof setIsEnergyModalOpen === 'function') { setIsEnergyModalOpen(true); }`
);

// Метка применения патча
content = content.replace(
  '</head>',
  `  <!-- /* PATCH_ENERGY_BALANCE_SYSTEM_APPLIED */ -->${eol}</head>`
);

// Запись файла с бэкапом
fs.writeFileSync(backupFile, fs.readFileSync(targetFile, 'utf8'), 'utf8');
fs.writeFileSync(targetFile, content, 'utf8');

console.log('✅ ГОТОВО: Баланс энергии (Кофе 15, Реклама 60, FOMO и контекстные вызовы) успешно применен.');
console.log(`📁 Бэкап сохранён: ${backupFile}`);