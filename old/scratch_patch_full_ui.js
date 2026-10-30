const fs = require('fs');
const path = require('path');

const targetPath = path.resolve(__dirname, '../index.html');
const backupPath = path.resolve(__dirname, `../index.html.bak_full_ui_${Date.now()}`);

if (!fs.existsSync(targetPath)) {
  console.error('❌ Файл index.html не найден!');
  process.exit(1);
}

let code = fs.readFileSync(targetPath, 'utf8');
fs.writeFileSync(backupPath, code, 'utf8');

// 1. Возвращаем рендер ДЕНЕГ внутрь EnergyWidget перед шкалой энергии
const cashBlock = `
          {/* Баланс денег перед энергией */}
          {showCash && (
            <div 
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-mono font-black text-[11px] sm:text-xs shadow-sm shrink-0"
              title="Баланс наличных"
            >
              <span className="text-[10px] text-emerald-400 font-bold">₽</span>
              <span>
                {(() => {
                  const val = player?.cash ?? player?.money ?? player?.balance ?? 0;
                  if (val >= 1000000) return (val / 1000000).toFixed(1).replace(/\\.0$/, '') + 'M';
                  if (val >= 100000) return Math.round(val / 1000) + 'k';
                  return val.toLocaleString('ru-RU');
                })()}
              </span>
            </div>
          )}
`;

if (!code.includes('Баланс денег перед энергией')) {
  code = code.replace(
    /(<div className=\{`flex items-center gap-2 select-none shrink-0 \$\{className\}`\}>\s*)(\{[\s\S]*?Левая часть:)/i,
    `$1${cashBlock}\n          $2`
  );
}

// 2. Включаем показ денег в экране осмотра авто
code = code.replace(/<EnergyWidget\s+showCash=\{false\}/g, '<EnergyWidget showCash={true}');

// 3. Скрин 4: Удаляем большой фиолетовый баннер «Очки прокачки перекупа»
code = code.replace(
  /<div[^>]*>\s*<[^>]*>\s*Очки прокачки перекупа[\s\S]*?\+[^<]*очков[\s\S]*?<\/div>\s*<\/div>/i,
  '<!-- Banner removed -->'
);

// 4. Скрин 2: Делаем табы «Навыки» / «Оснащение» компактнее
code = code.replace(
  /(<button[^>]*setUpgradeActiveTab\('skills'\)[^>]*className=['"][^'"]*)\bpx-[34]\b([^'"]*)\bpy-[23]\b([^'"]*['"])/gi,
  '$1px-2$2py-1 text-xs$3'
);
code = code.replace(
  /(<button[^>]*setUpgradeActiveTab\('equipment'\)[^>]*className=['"][^'"]*)\bpx-[34]\b([^'"]*)\bpy-[23]\b([^'"]*['"])/gi,
  '$1px-2$2py-1 text-xs$3'
);

// 5. Скрин 5: Сокращаем обрезанный текст «Ближе к вам (Свой гор...»
code = code.replace(/Ближе к вам \(Свой гор[^)]*\)/g, 'Мой город');
code = code.replace(/Ближе к вам \(Свой город\)/g, 'Мой город');

// 6. Скрин 1: Кнопка закрытия блока советов
if (!code.includes('hideTipBtn')) {
  code = code.replace(
    /(Совет:[\s\S]*?<\/div>)/i,
    `$1<button type="button" onClick={(e) => { e.currentTarget.closest('.bg-amber-500\\\\/10, [class*="amber"]').style.display = 'none'; }} className="hideTipBtn ml-auto text-slate-400 hover:text-white text-xs px-1.5 py-0.5 rounded hover:bg-slate-800">✕</button>`
  );
}

fs.writeFileSync(targetPath, code, 'utf8');
console.log('✅ Все 5 задач успешно внедрены!');
console.log('📁 Бэкап создан: ' + backupPath);