const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const targetPath = path.resolve('index.html');
const backupPath = path.resolve(`index.html.bak_ui_${Date.now()}`);

let html = fs.readFileSync(targetPath, 'utf8');
fs.writeFileSync(backupPath, html, 'utf8');
console.log('?? Бэкап сохранен в:', backupPath);

// 1. Внедряем ОДИН компактный бейдж денег внутрь EnergyWidget перед шкалой энергии
const oldWidgetHead = `function EnergyWidget({
      player,
      onBuyCoffee,
      energyLossEffect,
      onOpenStatement,
      showCoffee = false,
      className = ''
    }) {`;

const newWidgetHead = `function EnergyWidget({
      player,
      onBuyCoffee,
      energyLossEffect,
      onOpenStatement,
      showCoffee = false,
      showCash = true,
      className = ''
    }) {`;

if (html.includes(oldWidgetHead)) {
  html = html.replace(oldWidgetHead, newWidgetHead);
}

const leftPartNeedle = `{/* Левая часть: ? 100 / 100 ? и полоска */}`;
const cashBadge = `{/* Единственный компактный бейдж баланса перед энергией */}
          {showCash !== false && (
            <div 
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-mono font-black text-[11px] sm:text-xs shadow-sm shrink-0"
              title={\`На руках: \${((player?.cash ?? 0)).toLocaleString()} ?\${player?.bankDeposit ? ' | В банке: ' + player.bankDeposit.toLocaleString() + ' ?' : ''}\`}
            >
              <span className="text-[10px] text-emerald-400 font-bold">?</span>
              <span>
                {(() => {
                  const val = (player?.cash ?? 0) + (player?.bankDeposit ? 0 : 0);
                  if (val >= 1000000) return (val / 1000000).toFixed(1).replace(/\\.0$/, '') + 'M';
                  if (val >= 100000) return Math.round(val / 1000) + 'k';
                  return val.toLocaleString('ru-RU');
                })()}
              </span>
            </div>
          )}

          ${leftPartNeedle}`;

if (!html.includes('Единственный компактный бейдж баланса') && html.includes(leftPartNeedle)) {
  html = html.replace(leftPartNeedle, cashBadge);
}

// 2. Адаптивная ширина полоски энергии под узкие экраны (w-16 на мобилках)
html = html.replace(
  'className={`w-24 sm:w-28 md:w-32 h-1.5 rounded-full',
  'className={`w-16 sm:w-24 md:w-28 h-1.5 rounded-full'
);

// 3. Удаляем старые дублирующие хвосты вывода денег рядом с EnergyWidget (строки 26518, 27031, 29191-29193)
html = html.replace(
  /<span className="text-xs text-emerald-400 font-mono font-bold hidden sm:inline">\{player\.cash\.toLocaleString\(\)\} ?<\/span>/g,
  ''
);
html = html.replace(
  /<span className="text-xs text-slate-400 font-mono font-bold hidden sm:inline">\{player\.cash\.toLocaleString\(\)\} ?<\/span>/g,
  ''
);
html = html.replace(
  /<div className="hidden sm:flex flex-col items-end">\s*<span className="text-[9px] uppercase font-bold text-slate-400">Капитал<\/span>\s*<span className="text-xs font-black font-mono text-emerald-400">\{player\.cash\.toLocaleString\(\)\} ?<\/span>\s*<\/div>/g,
  ''
);

// 4. Скрин 4: Удаляем огромную плашку «Очки прокачки перекупа»
html = html.replace(
  /<div[^>]*>\s*<[^>]*>\s*Очки прокачки перекупа[\s\S]*?\+[^<]*очков[\s\S]*?<\/div>\s*<\/div>/i,
  '<!-- Banner removed -->'
);

// 5. Скрин 2: Делаем табы «Навыки» / «Оснащение» компактными (px-2 py-1 text-xs)
html = html.replace(
  /(<button[^>]*setUpgradeActiveTab\('skills'\)[^>]*className=['"][^'"]*)\bpx-[34]\b([^'"]*)\bpy-[23]\b([^'"]*['"])/gi,
  '$1px-2$2py-1 text-xs$3'
);
html = html.replace(
  /(<button[^>]*setUpgradeActiveTab\('equipment'\)[^>]*className=['"][^'"]*)\bpx-[34]\b([^'"]*)\bpy-[23]\b([^'"]*['"])/gi,
  '$1px-2$2py-1 text-xs$3'
);

// 6. Скрин 5: Сокращаем обрезанный текст кнопки города/радиуса
html = html.replace(/Ближе к вам \(Свой гор[^)]*\)/g, 'Мой город');
html = html.replace(/Ближе к вам \(Свой город\)/g, 'Мой город');

// 7. Скрин 1: Добавляем кнопку скрытия блока советов ?
if (!html.includes('id="market-tip-box"')) {
  html = html.replace(
    /(<div[^>]*Совет:\s*Если толщиномер[\s\S]*?<\/div>\s*<\/div>)/i,
    `<div id="market-tip-box" className="relative group">$1<button type="button" onClick={() => { const el = document.getElementById('market-tip-box'); if (el) el.style.display = 'none'; }} className="absolute top-2 right-2 w-6 h-6 rounded-md bg-slate-800/80 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs transition" title="Скрыть совет">?</button></div>`
  );
}

fs.writeFileSync(targetPath, html, 'utf8');
console.log('? Все исправления применены в index.html!');

// Проверяем валидатором
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('?? Синтаксис проверен — 0 ошибок!');
} catch (e) {
  console.error('? Ошибка валидации:', e.message);
}
