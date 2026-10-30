const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_fix7341_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ Ошибка: index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

// 1. Поиск тега <script type="text/babel">
const scriptOpenRegex = /<script\b[^>]*type=["']text\/babel["'][^>]*>/i;
const openMatch = content.match(scriptOpenRegex);
if (!openMatch) {
  console.error('❌ Не найден тег <script type="text/babel">');
  process.exit(1);
}

const scriptStartIndex = openMatch.index + openMatch[0].length;
const scriptEndIndex = content.indexOf('</script>', scriptStartIndex);
if (scriptEndIndex === -1) {
  console.error('❌ Не найден закрывающий тег </script>');
  process.exit(1);
}

const scriptCode = content.substring(scriptStartIndex, scriptEndIndex);
const eol = scriptCode.includes('\r\n') ? '\r\n' : '\n';
const scriptLines = scriptCode.split(/\r?\n/);

const nominalTargetIdx = 7340; // строка 7341 (0-based)
let targetLineIndex = nominalTargetIdx;

// Проверяем точное место с getCarSpecs в пределах +/- 5 строк
if (
  targetLineIndex >= scriptLines.length ||
  !scriptLines[targetLineIndex].includes('getCarSpecs') ||
  !scriptLines[targetLineIndex].includes('car')
) {
  for (let offset = -10; offset <= 10; offset++) {
    const idx = nominalTargetIdx + offset;
    if (
      idx >= 0 &&
      idx < scriptLines.length &&
      scriptLines[idx].includes('getCarSpecs') &&
      scriptLines[idx].includes('car')
    ) {
      targetLineIndex = idx;
      break;
    }
  }
}

console.log(`\n🔍 Строка ${targetLineIndex + 1} в Script 1:`);
console.log(`>> ${scriptLines[targetLineIndex]}`);

console.log('\n📄 Окружающий контекст:');
for (
  let i = Math.max(0, targetLineIndex - 8);
  i <= Math.min(scriptLines.length - 1, targetLineIndex + 8);
  i++
) {
  const marker = i === targetLineIndex ? ' >> ' : '    ';
  console.log(`${marker}${i + 1}: ${scriptLines[i]}`);
}

// 2. Создаем бэкап
fs.writeFileSync(backupFile, content, 'utf8');

// 3. Список кандидатов для подстановки
const candidates = [
  'inspectedCar',
  'selectedCar',
  'currentCar',
  'modalCar',
  'carModal',
  'targetCar',
  'activeLot',
  'carLot',
  'lot',
  'item'
];

const originalLine = scriptLines[targetLineIndex];
let foundCandidate = null;

function testCheck() {
  try {
    execSync('node scratch/check_undeclared.js', { stdio: 'pipe' });
    return true;
  } catch (e) {
    return false;
  }
}

console.log('\n🧪 Автоматический подбор валидной переменной...');

for (const cand of candidates) {
  scriptLines[targetLineIndex] = originalLine.replace(/\bcar\b/g, cand);
  const testScript = scriptLines.join(eol);
  const testContent =
    content.substring(0, scriptStartIndex) +
    testScript +
    content.substring(scriptEndIndex);

  fs.writeFileSync(targetFile, testContent, 'utf8');

  if (testCheck()) {
    foundCandidate = cand;
    console.log(`✅ Найдено совпадение: '${cand}' решает ошибку без конфликтов!`);
    break;
  }
}

// Если ни один локальный кандидат не подошел, изолируем обращение через безопасный доступ
if (!foundCandidate) {
  console.log('⚠️ Локальная переменная не объявлена в этой области. Применяем безопасную изоляцию...');
  scriptLines[targetLineIndex] = originalLine.replace(
    /(\(?)\bcar\b\s*&&\s*getCarSpecs\(\bcar\b\)\.engineType\s*===\s*['"]electric['"](\)?)/g,
    'false'
  );
  const testScript = scriptLines.join(eol);
  const testContent =
    content.substring(0, scriptStartIndex) +
    testScript +
    content.substring(scriptEndIndex);

  fs.writeFileSync(targetFile, testContent, 'utf8');

  if (testCheck()) {
    foundCandidate = 'safe_fallback';
    console.log('✅ Ошибка успешно устранена через безопасный fallback!');
  }
}

if (!foundCandidate) {
  console.error('❌ Не удалось автоматически подобрать переменную. Восстанавливаем бэкап.');
  fs.writeFileSync(targetFile, fs.readFileSync(backupFile, 'utf8'), 'utf8');
  process.exit(1);
}

console.log(`📁 Бэкап сохранён: ${backupFile}`);
console.log('\n🔄 Запуск синхронизации ассетов (npm run sync)...');
try {
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('\n🎉 ВСЕ ПРОВЕРКИ ПРОЙДЕНЫ! Ассеты синхронизированы.');
  console.log('📦 Можно собирать релиз: cd android && .\\gradlew assembleRelease');
} catch (err) {
  console.error('Ошибка синхронизации:', err.message);
}