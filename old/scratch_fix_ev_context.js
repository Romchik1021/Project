const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_ev_scope_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ Ошибка: index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

// 1. Вычисляем точную строку в index.html по смещению тега <script type="text/babel">
const scriptTagRegex = /<script\s+type=['"]text\/babel['"][^>]*>/i;
const scriptMatch = content.match(scriptTagRegex);

if (!scriptMatch) {
  console.error('❌ Не найден тег <script type="text/babel">');
  process.exit(1);
}

const beforeScript = content.slice(0, scriptMatch.index);
const scriptStartLineNumber = beforeScript.split(/\r?\n/).length;
const realLineInHtml = scriptStartLineNumber + 7341 - 1;

console.log(`📍 Тег <script type="text/babel"> начинается на строке: ${scriptStartLineNumber}`);
console.log(`🎯 Строка Script 1:7341 соответствует строке index.html: ~${realLineInHtml}\n`);

const lines = content.split(/\r?\n/);

// Ищем целевую строку с проблемной конструкцией getCarSpecs в районе этой строки
let targetIdx = -1;
for (let i = Math.max(0, realLineInHtml - 25); i < Math.min(lines.length, realLineInHtml + 25); i++) {
  if (lines[i].includes('getCarSpecs') && (lines[i].includes('car') || lines[i].includes('activeCar'))) {
    targetIdx = i;
    break;
  }
}

// Если по смещению не попали, ищем по всей кодовой базе
if (targetIdx === -1) {
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('getCarSpecs') && lines[i].includes('electric')) {
      targetIdx = i;
      break;
    }
  }
}

if (targetIdx === -1) {
  console.error('❌ Не удалось найти строку с проверкой getCarSpecs(...).engineType === "electric"');
  process.exit(1);
}

console.log(`🔍 Целевая строка найдена на строке index.html ${targetIdx + 1}:`);
const startContext = Math.max(0, targetIdx - 18);
const endContext = Math.min(lines.length, targetIdx + 8);

for (let i = startContext; i < endContext; i++) {
  const marker = i === targetIdx ? ' >> ' : '    ';
  console.log(`${marker}${i + 1}: ${lines[i]}`);
}

// Анализируем блок выше на предмет объявления переменной машины в этом компоненте
const upperBlock = lines.slice(Math.max(0, targetIdx - 30), targetIdx).join('\n');

let carVar = null;
const candidates = ['inspectedCar', 'selectedCar', 'modalCar', 'currentCar', 'targetCar', 'carLot', 'activeLot', 'lot', 'item'];

for (const cand of candidates) {
  const regex = new RegExp(`\\b${cand}\\b`);
  if (regex.test(upperBlock)) {
    carVar = cand;
    break;
  }
}

// Если не нашли среди стандартных, ищем пропсы или деструктуризацию в заголовке функции
if (!carVar) {
  const funcMatch = upperBlock.match(/function\s+\w+\s*\(\s*\{([^}]+)\}/);
  if (funcMatch) {
    const props = funcMatch[1].split(',').map(s => s.trim());
    const propCar = props.find(p => p.toLowerCase().includes('car'));
    if (propCar) carVar = propCar;
  }
}

if (!carVar) {
  console.warn('\n⚠️ Автоматически не удалось однозначно определить имя переменной.');
  console.log('Посмотрите на вывод контекста выше и укажите имя переменной вручную.');
  process.exit(1);
}

console.log(`\n💡 Переменная автомобиля в этом компоненте: '${carVar}'`);

// Производим замену в целевой строке
const oldLine = lines[targetIdx];
lines[targetIdx] = lines[targetIdx].replace(/\b(?:car|activeCar)\s*&&\s*getCarSpecs\((?:car\vert{}activeCar)\)/g, `${carVar} && getCarSpecs(${carVar})`);
lines[targetIdx] = lines[targetIdx].replace(/getCarSpecs\((?:car\vert{}activeCar)\)/g, `getCarSpecs(${carVar})`);

console.log(`Было:  ${oldLine.trim()}`);
console.log(`Стало: ${lines[targetIdx].trim()}\n`);

content = lines.join(content.includes('\r\n') ? '\r\n' : '\n');

// Сохраняем бэкап и применяем
fs.writeFileSync(backupFile, fs.readFileSync(targetFile, 'utf8'), 'utf8');
fs.writeFileSync(targetFile, content, 'utf8');

console.log('✅ Исправление сохранено в index.html.');
console.log(`📁 Бэкап: ${backupFile}\n`);

console.log('🔄 Запускаем валидацию (npm run sync)...');
try {
  const result = execSync('npm run sync', { stdio: 'inherit' });
} catch (e) {
  // execSync выведет ошибки сам
}