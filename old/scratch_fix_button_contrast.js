const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. ПОИСК И ЗАМЕНА КНОПКИ МРЭО НА ЧЁТКУЮ КОНТРАСТНУЮ ВЕРСИЮ
let targetIdx = html.indexOf('Ловец номеров');
if (targetIdx === -1) {
  targetIdx = html.indexOf('МРЭО');
}

if (targetIdx !== -1) {
  const startBtn = html.lastIndexOf('<button', targetIdx);
  const endBtn = html.indexOf('</button>', targetIdx) + '</button>'.length;

  if (startBtn !== -1 && endBtn !== -1) {
    const contrastBtnJSX = `<button
              type="button"
              onClick={() => {
                sfx?.playTap?.();
                if ((player?.level ?? 1) < 7) {
                  sfx?.playBeep?.();
                  return;
                }
                setIncomeTab('mreo');
              }}
              className={\`h-12 px-3 rounded-2xl font-bold transition flex flex-col items-center justify-center text-center \${
                incomeTab === 'mreo'
                  ? 'bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                  : (player?.level ?? 1) < 7
                  ? 'bg-slate-900/40 text-slate-500 border border-slate-800/60'
                  : 'bg-slate-800/80 hover:bg-slate-800 text-slate-300'
              }\`}
            >
              <div className="flex items-center gap-1.5 text-xs leading-none">
                <span className={incomeTab === 'mreo' ? 'text-slate-950 font-black' : 'text-slate-100'}>
                  🪪 МРЭО
                </span>
                <span className={\`text-[8px] px-1 py-0.5 rounded font-mono font-black \${
                  incomeTab === 'mreo'
                    ? 'bg-slate-950 text-amber-400 border border-slate-900'
                    : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                }\`}>
                  ГОСТ
                </span>
              </div>
              <span className={\`text-[10px] mt-1 leading-none \${
                incomeTab === 'mreo'
                  ? 'text-slate-950 font-black'
                  : 'text-slate-400 font-medium'
              }\`}>
                {(player?.level ?? 1) < 7 ? 'с 7-го ур.' : 'Ловец номеров'}
              </span>
            </button>`;

    html = html.slice(0, startBtn) + contrastBtnJSX + html.slice(endBtn);
    console.log('2. Кнопка МРЭО обновлена: контрастные цвета применены.');
  }
} else {
  console.error('❌ Кнопка МРЭО не найдена в файле');
  process.exit(1);
}

// 2. ПЕРЕВОД СЕТКИ В 2 РЯДА (grid-cols-2)
const reqPos = html.indexOf('requests');
if (reqPos !== -1) {
  const gridPos = html.lastIndexOf('grid-cols-', reqPos);
  if (gridPos !== -1) {
    const chunk = html.slice(gridPos, gridPos + 60);
    const gridMatch = chunk.match(/grid-cols-\d+(?:\s+sm:grid-cols-\d+)?/);
    if (gridMatch) {
      html = html.slice(0, gridPos) + 'grid-cols-2' + html.slice(gridPos + gridMatch[0].length);
      console.log('3. Сетка переведена в 2 ряда (grid-cols-2).');
    }
  }
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('4. index.html сохранён.');

console.log('5. Запуск валидатора и синхронизации...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('✅ Ошибок нет!');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 Всё готово! Кнопки стоят в 2 ряда, надписи чёткие и контрастные.');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}