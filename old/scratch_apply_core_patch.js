const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
const indexPath = path.resolve('index.html');

if (!fs.existsSync(indexPath)) {
  console.error('❌ Файл index.html не найден в текущей директории!');
  process.exit(1);
}

// Создание резервной копии перед патчем
const backupPath = path.resolve('index.html.bak_core');
fs.copyFileSync(indexPath, backupPath);
console.log('📦 Создана резервная копия: index.html.bak_core');

let html = fs.readFileSync(indexPath, 'utf8');

console.log('2. Исправление стилей экрана WebView...');

const viewportFix = `
    /* Принудительная фиксация 100% экрана WebView */
    html, body {
      width: 100% !important;
      max-width: 100% !important;
      height: 100% !important;
      height: 100dvh !important;
      margin: 0 !important;
      padding: 0 !important;
      overflow: hidden !important;
    }
    #root {
      width: 100% !important;
      max-width: 100% !important;
      height: 100% !important;
      height: 100dvh !important;
      display: flex !important;
      justify-content: center !important;
      align-items: center !important;
      padding: 0 !important;
      margin: 0 !important;
    }
`;

if (!html.includes('/* Принудительная фиксация 100% экрана WebView */')) {
  html = html.replace('</style>', viewportFix + '\n  </style>');
}

html = html.replace('p-0 sm:p-4', 'p-0');
html = html.replace('hidden sm:block', 'hidden lg:block');

console.log('3. Исправление мобильной вёрстки шапок и карточек...');

// Компактная энергия на смартфонах (100⚡ вместо длинного 100 / 100 ⚡)
html = html.replace(
  /\{player\?\.energy\s*\?\?\s*100\}\s*\/\s*\{BALANCE_CONFIG\.ENERGY\.BASE_MAX\}\s*⚡/g,
  '<span className="hidden sm:inline">{player?.energy ?? 100} / {BALANCE_CONFIG.ENERGY.BASE_MAX} ⚡</span><span className="sm:hidden">{player?.energy ?? 100}⚡</span>'
);

// Убираем наезд слова ГАРАЖИ на энергию на экранах меньше 420px
html = html.replace(
  /<h1 className="text-sm sm:text-base font-black tracking-wider text-slate-100 flex items-center gap-1\.5[^"]*">([\s\S]*?ГАРАЖИ[\s\S]*?)<\/h1>/g,
  '<h1 className="text-xs sm:text-sm font-black tracking-wider text-slate-100 hidden min-[420px]:flex items-center gap-1.5 truncate max-w-[110px] sm:max-w-none">$1</h1>'
);

// Табы в «Навыках перекупа» делаем компактными, чтобы не выталкивали баланс 244k
html = html.replace(
  'px-4 py-2.5 rounded-2xl font-black text-xs transition flex items-center gap-2',
  'px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl font-black text-[11px] sm:text-xs transition flex items-center gap-1.5 shrink-0'
);
html = html.replace(
  'px-4 py-2.5 rounded-2xl font-bold text-xs text-slate-400',
  'px-2.5 sm:px-4 py-2 sm:py-2.5 rounded-xl sm:rounded-2xl font-bold text-[11px] sm:text-xs text-slate-400 shrink-0'
);

// Удаляем дублирующую плашку кошелька под табами в «Доп. доход»
html = html.replace(
  /<div className="[^"]*rounded-2xl bg-slate-900\/80[^"]*">\s*<div className="flex items-center gap-2">\s*<i className="fa-solid fa-wallet[^"]*"><\/i>[\s\S]*?\{formatCompactNumber\(player\.cash\)\}\s*₽[\s\S]*?<\/div>\s*<\/div>/g,
  ''
);
html = html.replace(
  /<div className="[^"]*border border-slate-800[^"]*">\s*<span className="text-emerald-400">👛<\/span>\s*<span[^>]*>\{formatCompactNumber\(player\??\.cash\)\}\s*₽<\/span>\s*<\/div>/g,
  ''
);

// Карточка машины: адаптивный перенос кнопок под ценой (Сохранить, Обыскано, Утиль)
html = html.replace(
  'className="flex items-center gap-2 pt-1"',
  'className="flex flex-wrap items-center gap-1.5 pt-1 w-full"'
);
html = html.replace(
  'className="flex items-center gap-1.5"',
  'className="flex flex-wrap items-center gap-1.5"'
);

console.log('4. Внедрение вечернего окна подтверждения...');

if (!html.includes('const [showDayEndConfirm, setShowDayEndConfirm] = useState(false);')) {
  const stateAnchor = 'const [activeApp, setActiveApp] = useState(';
  if (html.includes(stateAnchor)) {
    html = html.replace(stateAnchor, 'const [showDayEndConfirm, setShowDayEndConfirm] = useState(false);\n    ' + stateAnchor);
  }
}

let nextDayFnName = null;
const fnMatches = ['handleNextDay', 'nextDay', 'advanceDay', 'goToNextDay', 'finishDay', 'handleSleep'];
for (const name of fnMatches) {
  if (html.includes(`const ${name} =`) || html.includes(`function ${name}(`) || html.includes(`const ${name}=`)) {
    nextDayFnName = name;
    break;
  }
}

if (!nextDayFnName) {
  const deductIdx = html.lastIndexOf('calculateOvernightDeductions');
  if (deductIdx !== -1) {
    const chunkBefore = html.slice(Math.max(0, deductIdx - 800), deductIdx);
    const m = chunkBefore.match(/(?:const|function)\s+([a-zA-Z0-9_$]+)\s*(?:=\s*(?:async\s*)?\([^)]*\)\s*=>|\()/g);
    if (m && m.length > 0) {
      nextDayFnName = m[m.length - 1].replace(/(?:const|function)\s+/, '').split(/[\s=(]/)[0];
    }
  }
}

if (nextDayFnName && !html.includes('// __day_end_guard_wrapped__')) {
  const originalDeclRegex = new RegExp(`const\\s+${nextDayFnName}\\s*=\\s*(?:async\\s*)?\\(\\)`, 'g');
  const functionDeclRegex = new RegExp(`function\\s+${nextDayFnName}\\s*\\(\\)`, 'g');

  if (originalDeclRegex.test(html)) {
    html = html.replace(originalDeclRegex, `const executeActualNextDay = ()`);
  } else if (functionDeclRegex.test(html)) {
    html = html.replace(functionDeclRegex, `function executeActualNextDay()`);
  }

  const wrapperCode = `
    // __day_end_guard_wrapped__
    const ${nextDayFnName} = () => {
      const energyLeft = player?.energy ?? 0;
      const pendingOrders = (typeof freelanceOrders !== 'undefined' && Array.isArray(freelanceOrders))
        ? freelanceOrders.filter(o => o && o.status === 'pending')
        : [];
      const unlistedCars = (Array.isArray(garage) ? garage : []).filter(c => c && !c.isSold && !c.isListed && !c.deliveryId);
      
      const hasUnfinishedBusiness = energyLeft >= 15 || pendingOrders.length > 0 || unlistedCars.length > 0;
      const protectionEnabled = player?.settings?.protectAccidental !== false;

      if (hasUnfinishedBusiness && protectionEnabled) {
        sfx?.playBeep?.();
        setShowDayEndConfirm(true);
        return;
      }

      executeActualNextDay();
    };
  `;

  const returnIdx = html.lastIndexOf('return (');
  if (returnIdx !== -1) {
    html = html.slice(0, returnIdx) + wrapperCode + '\n    ' + html.slice(returnIdx);
  }
}

const modalJSX = `
      {/* МОДАЛЬНОЕ ОКНО ПОДТВЕРЖДЕНИЯ ЗАВЕРШЕНИЯ ДНЯ */}
      {showDayEndConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-sm animate-fadeIn select-none">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-2xl space-y-4">
            
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 text-lg shrink-0">
                <i className="fa-solid fa-moon"></i>
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="text-sm font-bold text-slate-100">Завершить день {player?.day ?? 1}?</h3>
                <p className="text-[11px] text-slate-400">У вас остались полезные ресурсы и дела</p>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              {(player?.energy ?? 0) >= 15 && (
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">⚡</span>
                    <div>
                      <div className="font-bold text-amber-300">Остаток энергии: {player?.energy} ⚡</div>
                      <div className="text-[10px] text-slate-400">Сгорит впустую до утра</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-amber-400 px-2 py-0.5 rounded-lg bg-amber-500/20">
                    ~{Math.floor((player?.energy ?? 0) / 8)} действий
                  </span>
                </div>
              )}

              {(typeof freelanceOrders !== 'undefined' && Array.isArray(freelanceOrders) && freelanceOrders.filter(o => o && o.status === 'pending').length > 0) && (
                <div className="p-3 rounded-2xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">📋</span>
                    <div>
                      <div className="font-bold text-teal-300">
                        Заявки на подбор: {freelanceOrders.filter(o => o && o.status === 'pending').length} шт.
                      </div>
                      <div className="text-[10px] text-slate-400">Утром заявки обновятся</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-teal-400 px-2 py-0.5 rounded-lg bg-teal-500/20">
                    Доп. доход
                  </span>
                </div>
              )}

              {(Array.isArray(garage) && garage.filter(c => c && !c.isSold && !c.isListed && !c.deliveryId).length > 0) && (
                <div className="p-3 rounded-2xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-base">🚗</span>
                    <div>
                      <div className="font-bold text-sky-300">
                        Авто без ценника: {garage.filter(c => c && !c.isSold && !c.isListed && !c.deliveryId).length} шт.
                      </div>
                      <div className="text-[10px] text-slate-400">Стоят без движения в гараже</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold text-sky-400 px-2 py-0.5 rounded-lg bg-sky-500/20">
                    Гараж
                  </span>
                </div>
              )}

              <div className="px-3 py-2 rounded-xl bg-slate-950/60 border border-slate-800 text-[11px] text-slate-400 flex justify-between items-center">
                <span>Ожидаемые ночные списания:</span>
                <span className="font-mono font-bold text-rose-400">
                  −{(() => {
                    try {
                      const ded = BALANCE_CONFIG.calculateOvernightDeductions(player);
                      return ((ded.totalExpenses || 0)).toLocaleString();
                    } catch (_) {
                      return '150';
                    }
                  })()} ₽
                </span>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  sfx?.playTap?.();
                  setShowDayEndConfirm(false);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 transition active:scale-[0.98]"
              >
                Остаться и доделать дела
              </button>

              <button
                type="button"
                onClick={() => {
                  sfx?.playTap?.();
                  setShowDayEndConfirm(false);
                  executeActualNextDay();
                }}
                className="w-full py-2 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 font-bold text-[11px] transition"
              >
                Всё равно закончить день
              </button>
            </div>

          </div>
        </div>
      )}
`;

if (!html.includes('{/* МОДАЛЬНОЕ ОКНО ПОДТВЕРЖДЕНИЯ ЗАВЕРШЕНИЯ ДНЯ */}')) {
  const lastDivIdx = html.lastIndexOf('</div>\n    );');
  if (lastDivIdx !== -1) {
    html = html.slice(0, lastDivIdx) + modalJSX + '\n      ' + html.slice(lastDivIdx);
  }
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log('5. index.html успешно сохранён.');

try {
  console.log('🧪 Проверка синтаксиса через check_undeclared.js...');
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('🔄 Синхронизация приложения...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 ВСЕ ИСПРАВЛЕНИЯ ПРИМЕНЕНЫ И СИНХРОНИЗИРОВАНЫ!');
} catch (e) {
  console.error('⚠️ Ошибка при финальной проверке:', e.message);
}