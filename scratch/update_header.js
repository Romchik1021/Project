const fs = require('fs');

const filePath = 'index.html';
if (!fs.existsSync(filePath)) {
  console.error('❌ Файл index.html не найден в текущей папке!');
  process.exit(1);
}

let content = fs.readFileSync(filePath, 'utf8');
const lines = content.split(/\r?\n/);

// 1. Ищем строку с переключателем навыков
let targetIdx = lines.findIndex(l => l.includes('НАВЫКИ ПЕРЕКУПА') || (l.includes('setSkillsTab') && l.includes('skills')));

if (targetIdx === -1) {
  targetIdx = lines.findIndex(l => l.includes('setSkillsTab'));
}

if (targetIdx === -1) {
  console.error('❌ Не удалось найти блок вкладок навыков (setSkillsTab).');
  process.exit(1);
}

console.log(`Найдена строка вкладки (строка ${targetIdx + 1}): "${lines[targetIdx].trim()}"`);

// 2. Ищем родительский <div> всей шапки (поднимаемся вверх)
let startIdx = -1;
for (let i = targetIdx; i >= Math.max(0, targetIdx - 35); i--) {
  if (lines[i].includes('setActiveScreen') || lines[i].includes('Меню')) {
    for (let j = i; j >= Math.max(0, i - 6); j--) {
      if (lines[j].includes('<div') && (lines[j].includes('flex') || lines[j].includes('justify-between') || lines[j].includes('mb-'))) {
        startIdx = j;
        break;
      }
    }
    if (startIdx !== -1) break;
  }
}

if (startIdx === -1) {
  for (let i = targetIdx; i >= Math.max(0, targetIdx - 20); i--) {
    if (lines[i].includes('<div') && lines[i].includes('justify-between')) {
      startIdx = i;
      break;
    }
  }
}

if (startIdx === -1) {
  console.error('❌ Не удалось найти начало блока шапки.');
  process.exit(1);
}

// 3. Ищем закрывающий </div> контейнера шапки
let depth = 0;
let endIdx = -1;
for (let i = startIdx; i < Math.min(lines.length, startIdx + 80); i++) {
  const line = lines[i];
  const opens = (line.match(/<div\b/g) || []).length;
  const closes = (line.match(/<\/div>/g) || []).length;
  depth += (opens - closes);
  if (depth === 0 && i > startIdx) {
    endIdx = i;
    break;
  }
}

if (endIdx === -1) {
  console.error('❌ Не удалось найти закрывающий тег контейнера шапки.');
  process.exit(1);
}

console.log(`Заменяем блок шапки: строки ${startIdx + 1} –${endIdx + 1}`);

const indent = (lines[startIdx].match(/^\s*/) || ['        '])[0];
const newHeader = [
  `${indent}<div className="flex flex-col gap-2.5 w-full mb-4 select-none">`,
  `${indent}  {/* Ряд 1: Меню слева, Энергия и Баланс справа */}`,
  `${indent}  <div className="flex items-center justify-between w-full gap-2">`,
  `${indent}    <button`,
  `${indent}      onClick={() => setActiveScreen('hub')}`,
  `${indent}      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-bold border border-slate-700/60 transition-all shrink-0 active:scale-95"`,
  `${indent}    >`,
  `${indent}      <i className="fa-solid fa-arrow-left text-[11px]"></i> Меню`,
  `${indent}    </button>`,
  `${indent}    <div className="flex items-center gap-2 shrink-0">`,
  `${indent}      <GlobalEnergyBar player={player} />`,
  `${indent}      <div className="px-2.5 py-1 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 font-black text-xs shadow-sm shadow-emerald-950/40">`,
  `${indent}        {(player.cash || player.balance || 0) >= 1000000`,
  `${indent}          ? \`\${((player.cash || player.balance || 0) / 1000000).toFixed(0)}M ₽\``,
  `${indent}          : \`\${((player.cash || player.balance || 0) / 1000).toFixed(0)}K ₽\`}`,
  `${indent}      </div>`,
  `${indent}    </div>`,
  `${indent}  </div>`,
  `${indent}`,
  `${indent}  {/* Ряд 2: Вкладки НАВЫКИ и УЛУЧШЕНИЯ 50/50 */}`,
  `${indent}  <div className="grid grid-cols-2 gap-2 w-full p-1 bg-slate-900/90 rounded-2xl border border-slate-800/80 shadow-inner">`,
  `${indent}    <button`,
  `${indent}      onClick={() => setSkillsTab('skills')}`,
  `${indent}      className={\`w-full py-2.5 px-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 \${`,
  `${indent}        skillsTab === 'skills'`,
  `${indent}          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 border border-purple-400/30'`,
  `${indent}          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'`,
  `${indent}      }\`}`,
  `${indent}    >`,
  `${indent}      <i className="fa-solid fa-bolt text-amber-400 text-xs"></i>`,
  `${indent}      <span>НАВЫКИ</span>`,
  `${indent}      {(player.sp > 0 || player.skillPoints > 0) && (`,
  `${indent}        <span className="ml-1 px-1.5 py-0.5 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black animate-pulse shadow-sm shadow-amber-500/50">`,
  `${indent}          +{player.sp || player.skillPoints}`,
  `${indent}        </span>`,
  `${indent}      )}`,
  `${indent}    </button>`,
  `${indent}    <button`,
  `${indent}      onClick={() => setSkillsTab('workshop')}`,
  `${indent}      className={\`w-full py-2.5 px-2 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-1.5 \${`,
  `${indent}        skillsTab === 'workshop'`,
  `${indent}          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg shadow-purple-600/30 border border-purple-400/30'`,
  `${indent}          : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'`,
  `${indent}      }\`}`,
  `${indent}    >`,
  `${indent}      <i className="fa-solid fa-toolbox text-emerald-400 text-xs"></i>`,
  `${indent}      <span>УЛУЧШЕНИЯ</span>`,
  `${indent}    </button>`,
  `${indent}  </div>`,
  `${indent}</div>`
].join('\n');

lines.splice(startIdx, endIdx - startIdx + 1, newHeader);
fs.writeFileSync(filePath, lines.join('\n'), 'utf8');
console.log('🎉 УСПЕХ: Шапка обновлена в 2 ряда, названия заменены на НАВЫКИ и УЛУЧШЕНИЯ!');
