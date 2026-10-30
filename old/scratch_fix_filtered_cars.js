const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// --- 1. ДОБАВЛЕНИЕ RETURN LIST В useMemo(filteredCars) ---
const targetSortEnd = `          if (marketFilter.sortBy === 'year_asc') return a.year - b.year;
          return 0;
        });
      }, [marketCars, marketFilter, player.currentCity, targetedCarId]);`;

const replacement = `          if (marketFilter.sortBy === 'year_asc') return a.year - b.year;
          return 0;
        });
        return list;
      }, [marketCars, marketFilter, player.currentCity, targetedCarId]);`;

if (html.includes(targetSortEnd)) {
  html = html.replace(targetSortEnd, replacement);
  console.log('2. ✅ Добавлен пропущенный "return list;" в useMemo(filteredCars)!');
} else {
  // Запасной поиск через регулярное выражение
  const regex = /(const filteredCars = useMemo\(\(\) => {[\s\S]*?let list = marketCars[\s\S]*?return 0;\s*\}\);)(\s*\}, \[marketCars)/;
  if (regex.test(html)) {
    html = html.replace(regex, '$1\n        return list;$2');
    console.log('2. ✅ Добавлен "return list;" через регулярное выражение!');
  } else {
    console.log('ℹ️ Возможно, "return list;" уже присутствует в блоке useMemo.');
  }
}

// --- 2. ЗАЩИТА ВСЕХ ОБРАЩЕНИЙ К filteredCars[0] ---
let replacedCount = 0;
html = html.replace(/filteredCars[0]/g, () => {
  replacedCount++;
  return '(filteredCars && filteredCars[0])';
});
console.log(`3. ✅ Добавлена безопасная проверка (filteredCars && filteredCars[0]) (замен: ${replacedCount}).`);

// --- 3. ЗАЩИТА ОБРАЩЕНИЙ К marketCars[0] И obdErrors[0] ---
html = html.replace(/marketCars[0]/g, '(marketCars && marketCars[0])');
html = html.replace(/car\.obdErrors[0]/g, '(car?.obdErrors && car.obdErrors[0])');

fs.writeFileSync('index.html', html, 'utf8');
console.log('4. ✅ index.html успешно сохранён.');

// --- 4. ПРОВЕРКА И СИНХРОНИЗАЦИЯ ---
try {
  console.log('5. Запуск валидатора AST...');
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('6. Синхронизация ассетов (npm run sync)...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 ВСЕ ИСПРАВЛЕНИЯ ПРИМЕНЕНЫ! Перезагрузите страницу в браузере.');
} catch (e) {
  console.error('Ошибка при валидации/синхронизации:', e.message);
}