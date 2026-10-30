const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_sync_fix_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ Ошибка: index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

// 1. Исправление ошибки #3: setEnergyStatement -> setEnergyStatementState
let fixedEnergyStatement = false;
if (content.includes('setEnergyStatement') && !content.includes('setEnergyStatementState')) {
  content = content.replace(/\bsetEnergyStatement\b/g, 'setEnergyStatementState');
  fixedEnergyStatement = true;
} else if (content.includes('setEnergyStatement(')) {
  // Заменяем только вызовы функции, не трогая уже существующие setEnergyStatementState
  content = content.replace(/\bsetEnergyStatement\(/g, 'setEnergyStatementState(');
  fixedEnergyStatement = true;
}

// 2. Диагностика и исправление ошибки #1 и #2: activeCar
const lines = content.split(/\r?\n/);
let activeCarLineIdx = -1;

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('activeCar')) {
    activeCarLineIdx = i;
    break;
  }
}

if (activeCarLineIdx === -1) {
  console.log('ℹ️ activeCar не обнаружен в index.html.');
} else {
  console.log(`\n🔍 Найден 'activeCar' на строке ${activeCarLineIdx + 1}:`);
  const start = Math.max(0, activeCarLineIdx - 12);
  const end = Math.min(lines.length, activeCarLineIdx + 6);
  
  for (let i = start; i < end; i++) {
    const marker = i === activeCarLineIdx ? ' >> ' : '    ';
    console.log(`${marker}${i + 1}: ${lines[i]}`);
  }

  // Анализируем 15 строк выше, чтобы определить имя переменной машины в этом контексте
  const contextAbove = lines.slice(Math.max(0, activeCarLineIdx - 20), activeCarLineIdx).join(' ');
  
  let detectedCarVar = null;
  if (/\b(?:function\s+\w*|\()([a-zA-Z0-9_]*car[a-zA-Z0-9_]*)\b/i.test(contextAbove)) {
    const match = contextAbove.match(/\b(?:function\s+\w*|\()([a-zA-Z0-9_]*car[a-zA-Z0-9_]*)\b/i);
    detectedCarVar = match[1];
  } else if (/\bconst\s+([a-zA-Z0-9_]*car[a-zA-Z0-9_]*)\b/i.test(contextAbove)) {
    const match = contextAbove.match(/\bconst\s+([a-zA-Z0-9_]*car[a-zA-Z0-9_]*)\b/i);
    detectedCarVar = match[1];
  } else if (/\bcar\b/.test(contextAbove)) {
    detectedCarVar = 'car';
  } else if (/\bselectedCar\b/.test(contextAbove)) {
    detectedCarVar = 'selectedCar';
  } else if (/\binspectedCar\b/.test(contextAbove)) {
    detectedCarVar = 'inspectedCar';
  }

  // Дефолтный контракт кодовой базы — 'car'
  const targetCarVar = detectedCarVar || 'car';
  console.log(`\n💡 Переменная в контексте функции определена как: '${targetCarVar}'`);
  
  // Заменяем activeCar на правильную переменную в этой строке
  lines[activeCarLineIdx] = lines[activeCarLineIdx].replace(/\bactiveCar\b/g, targetCarVar);
  content = lines.join(content.includes('\r\n') ? '\r\n' : '\n');
  console.log(`✅ Заменено 'activeCar' -> '${targetCarVar}'`);
}

// 3. Сохранение бэкапа и обновлённого файла
fs.writeFileSync(backupFile, fs.readFileSync(targetFile, 'utf8'), 'utf8');
fs.writeFileSync(targetFile, content, 'utf8');

console.log('\n--- Итог исправлений ---');
if (fixedEnergyStatement) console.log('✅ Исправлено: setEnergyStatement -> setEnergyStatementState');
console.log(`📁 Бэкап сохранён: ${backupFile}`);
console.log('\n🚀 Запустите проверку: npm run sync');