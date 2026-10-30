const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// --- 1. ИСПРАВЛЕНИЕ ОШИБКИ TS2304 (div): УДАЛЯЕМ JS ИЗ JSX-РАЗМЕТКИ КНОПКИ ---
const brokenJsInJsxRegex = /(<button[^>]*onClick=\{[^}]*finishLegalDiagnostic[^}]*\}[^>]*>)\s*if\s*\(\s*ftueStep\s*===[\s\S]*?handleSetFtueStep\('FTUE_06_STETHOSCOPE'\);\s*\}/g;

if (brokenJsInJsxRegex.test(html)) {
  html = html.replace(brokenJsInJsxRegex, '$1');
  console.log('2. ✅ Некорректный JS-код удалён из JSX-кнопки (ошибка TS2304 устранена).');
} else {
  // Запасная очистка строгим поиском
  html = html.replace(
    /if\s*\(\s*ftueStep\s*===\s*'FTUE_05_CLOSE_DOCS'\s*\Vert{}\Vert{}\s*ftueStep\s*===\s*'FTUE_05_DOCS_CHECK'\s*\)\s*\{\s*handleSetFtueStep\('FTUE_06_STETHOSCOPE'\);\s*\}/g,
    ''
  );
  console.log('2. ✅ Выполнена очистка вставки в JSX.');
}

// Переносим вызов перехода шага прямо в функцию finishLegalDiagnostic
html = html.replace(
  /const finishLegalDiagnostic = \(tier\) => \{/,
  `const finishLegalDiagnostic = (tier) => {
        if (ftueStep === 'FTUE_05_CLOSE_DOCS' || ftueStep === 'FTUE_05_DOCS_CHECK') {
          handleSetFtueStep('FTUE_06_STETHOSCOPE');
        }`
);

// --- 2. ИСПРАВЛЕНИЕ ОШИБКИ TS2552 (filter): ВОССТАНАВЛИВАЕМ filteredCars ---
// Ищем начало блока filteredCars до закрытия сортировки
const fcStartIdx = html.indexOf('const filteredCars = useMemo');
if (fcStartIdx !== -1) {
  const fcEndMarker = "}, [marketCars, marketFilter, player.currentCity, targetedCarId]);";
  const fcEndIdx = html.indexOf(fcEndMarker, fcStartIdx);

  if (fcEndIdx !== -1) {
    // Находим оригинальную фильтрацию внутри
    const chunk = html.slice(fcStartIdx, fcEndIdx);
    
    // Чистый, валидный блок useMemo для filteredCars с вынесением Чебурека на 1 место во время FTUE
    const cleanFilteredCars = `const filteredCars = useMemo(() => {
        let list = (marketCars || []).filter(car => {
          if (!car) return false;
          if (marketFilter.category !== 'all' && car.category !== marketFilter.category) return false;
          if (marketFilter.search) {
            const query = marketFilter.search.toLowerCase().trim();
            const fullName = \`\${car.make || ''} \${car.model || ''}\`.toLowerCase();
            if (!fullName.includes(query)) return false;
          }
          return true;
        }).sort((a, b) => {
          if (targetedCarId) {
            if (a.id === targetedCarId) return -1;
            if (b.id === targetedCarId) return 1;
          }
          if (marketFilter.sortBy === 'price_asc') return (a.basePrice || a.price || 0) - (b.basePrice || b.price || 0);
          if (marketFilter.sortBy === 'price_desc') return (b.basePrice || b.price || 0) - (a.basePrice || a.price || 0);
          if (marketFilter.sortBy === 'year_desc') return (b.year || 0) - (a.year || 0);
          if (marketFilter.sortBy === 'year_asc') return (a.year || 0) - (b.year || 0);
          return 0;
        });

        // В обучении Чебурек деда всегда на 1-м месте
        if (typeof ftueStep !== 'undefined' && ftueStep !== 'COMPLETED') {
          list = [
            ...list.filter(c => c && c.id === 'car_tutorial_cheburek'),
            ...list.filter(c => c && c.id !== 'car_tutorial_cheburek')
          ];
        }
        return list;
      }, [marketCars, marketFilter, player.currentCity, targetedCarId, ftueStep]);`;

    html = html.slice(0, fcStartIdx) + cleanFilteredCars + html.slice(fcEndIdx + fcEndMarker.length);
    console.log('3. ✅ filteredCars восстановлен в чистом виде (ошибка TS2552 устранена).');
  }
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('4. index.html сохранён.');

console.log('5. Запуск валидатора AST...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('�� 0 ОШИБОК! AST-валидатор пройден.');
  console.log('6. Синхронизация ассетов (npm run sync)...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🚀 ГОТОВО! Обновите браузер через Ctrl+F5.');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}