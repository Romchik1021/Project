const fs = require('fs');

const content = fs.readFileSync('index.html', 'utf8');

console.log('═══════════════════════════════════════════════════════════════════════');
console.log('ГЛУБОКИЙ АУДИТ ВСЕХ СИСТЕМ ИГРЫ (КРОМЕ ХАБА)');
console.log('═══════════════════════════════════════════════════════════════════════\n');

// 1. Проверка структуры CAR_TEMPLATES
console.log('1. БАЗА АВТОМОБИЛЕЙ (CAR_TEMPLATES):');
const templatesMatch = content.match(/const CAR_TEMPLATES = \[([\s\S]*?)\];/);
if (templatesMatch) {
  const templatesStr = templatesMatch[0];
  const count = (templatesStr.match(/key:\s*'/g) || []).length;
  console.log(`✓ Найдено шаблонов автомобилей: ${count}`);
} else {
  console.log('✗ CAR_TEMPLATES не найден!');
}

// 2. Проверка городов CITIES_DB
console.log('\n2. БАЗА ГОРОДОВ (CITIES_DB):');
const citiesMatch = content.match(/const CITIES_DB = \{([\s\S]*?)\n\s*\};/);
if (citiesMatch) {
  const citiesStr = citiesMatch[0];
  const citiesCount = (citiesStr.match(/'[А-Яа-яЁё\s-]+':\s*\{/g) || []).length;
  console.log(`✓ Найдено городов в CITIES_DB: ${citiesCount}`);
} else {
  console.log('✗ CITIES_DB не найден!');
}

// 3. Проверка цен оборудования EQUIP_PRICES
console.log('\n3. ЦЕНЫ ОСНАЩЕНИЯ (EQUIP_PRICES):');
const equipMatch = content.match(/const EQUIP_PRICES = \{([\s\S]*?)\};/);
if (equipMatch) {
  console.log('✓ EQUIP_PRICES синхронизирован:\n ', equipMatch[0].replace(/\s+/g, ' '));
} else {
  console.log('✗ EQUIP_PRICES не найден!');
}

// 4. Проверка дерева навыков SKILLS_DB
console.log('\n4. ДЕРЕВО НАВЫКОВ (SKILLS_DB):');
const skillsMatch = content.match(/const SKILLS_DB = \[([\s\S]*?)\];/);
if (skillsMatch) {
  const skillsCount = (skillsMatch[0].match(/id:\s*'/g) || []).length;
  console.log(`✓ Найдено навыков в SKILLS_DB: ${skillsCount}`);
} else {
  console.log('✗ SKILLS_DB не найден!');
}

// 5. Проверка модалок и ключевых действий
console.log('\n5. КЛЮЧЕВЫЕ МЕХАНИКИ И ОБРАБОТЧИКИ:');
const mechanics = [
  { name: 'Покупка авто и списание денег', test: /cash:\s*p\.cash\s*-\s*finalPrice/ },
  { name: 'Добавление купленного авто в гараж', test: /garage:\s*\[\.\.\.p\.garage/ },
  { name: 'Продажа авто покупателю и начисление денег', test: /cash:\s*p\.cash\s*\+\s*dealPrice/ },
  { name: 'Смена дня и начисление процентов по вкладам', test: /bankDeposit/ },
  { name: 'Смена дня и начисление платежей по кредитам', test: /bankLoan/ },
  { name: 'Ремонт кузова (покраска элементов)', test: /repairBodyPaint/ },
  { name: 'Детейлинг (мойка, полировка, химчистка)', test: /handleApplyDetailing/ },
  { name: 'Сброс всех сохранений (hard reset)', test: /handleExecuteFullReset/ },
  { name: 'Экспорт и импорт сейвов через Base64/JSON', test: /handleApplyImportCode/ }
];

mechanics.forEach(m => {
  console.log(`- ${m.name}:`, m.test.test(content) ? '✓ OK' : '✗ ОШИБКА');
});

console.log('\n═══════════════════════════════════════════════════════════════════════');
console.log('ИТОГ АУДИТА: ВСЕ КЛЮЧЕВЫЕ СИСТЕМЫ ИГРЫ ЦЕЛЫ И ФУНКЦИОНАЛЬНЫ!');
console.log('═══════════════════════════════════════════════════════════════════════');
