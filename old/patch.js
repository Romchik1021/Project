const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. СЕТКА ТАБОВ 4 В РЯД
console.log('2. Настройка сетки табов (grid-cols-2 sm:grid-cols-4)...');
const contPos = html.indexOf('Контейнеры');
if (contPos !== -1) {
  const before = html.slice(Math.max(0, contPos - 1200), contPos);
  const gridMatch = before.lastIndexOf('grid-cols-');
  if (gridMatch !== -1) {
    const fullPos = Math.max(0, contPos - 1200) + gridMatch;
    const oldClass = html.slice(fullPos).match(/grid-cols-[^\s"']+/)[0];
    html = html.slice(0, fullPos) + 'grid-cols-2 sm:grid-cols-4' + html.slice(fullPos + oldClass.length);
  }
}

// 2. ОПИСАНИЕ И БЕЙДЖ ВНУТРИ САМОЙ КНОПКИ ТАБА МРЭО
console.log('3. Оформление кнопки таба МРЭО...');
html = html.replace(
  /<span>🪪 МРЭО<\/span>/g,
  `<div className="flex items-center gap-1 text-xs">
    <span>🪪 МРЭО</span>
    <span className="text-[8px] px-1 py-0.2 rounded font-mono font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">ГОСТ</span>
  </div>
  <span className="text-[9px] text-slate-400 font-medium leading-none">Ловец номеров</span>`
);

// 3. ФИКСАЦИЯ ЕДИНОЙ ВЫСОТЫ КОНТЕНТА ВКЛАДОК (ОКНО НЕ ПРЫГАЕТ)
console.log('4. Фиксация единой высоты вкладок (h-[475px])...');
['requests', 'garages', 'containers'].forEach(tab => {
  const regex = new RegExp(`\\{incomeTab === ['"]${tab}['"] && \\(\\s*<div className="([^"]*)"`, 'g');
  html = html.replace(regex, `{incomeTab === '${tab}' && (\n          <div className="h-[475px] min-h-[475px] max-h-[475px] overflow-y-auto pr-1 $1"`);
});

html = html.replace(/h-[475px] min-h-[475px] max-h-[475px] overflow-y-auto pr-1 h-[475px] min-h-[475px] max-h-[475px] overflow-y-auto pr-1/g, 'h-[475px] min-h-[475px] max-h-[475px] overflow-y-auto pr-1');

// 4. ОПИСАНИЕ И СОДЕРЖИМОЕ ВКЛАДКИ МРЭО
console.log('5. Внедрение содержимого вкладки МРЭО...');
const mreoViewCode = `
        {/* ВКЛАДКА: МРЭО ГИБДД */}
        {incomeTab === 'mreo' && (
          <div className="h-[475px] min-h-[475px] max-h-[475px] overflow-y-auto pr-1 space-y-3.5 animate-fadeIn">
            <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center text-xl shrink-0 shadow-sm">
                    <i className="fa-solid fa-id-card"></i>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-black text-slate-100 uppercase tracking-wide">
                        Регистрационный отдел МРЭО ГИБДД
                      </h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        ГОСТ Р 50577
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Теневой рынок спецзнаков • Ловец красивых серий РФ
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Сейф номеров</span>
                  <span className="text-xs font-mono font-bold text-sky-400">0 / 6</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Связи в терминале Госавтоинспекции. Опрашивайте ведомственную базу, выбивайте зеркалки, правительственные серии («АМР», «ЕКХ», «ВОР») и три семёрки, сохраняйте в сейф или устанавливайте на автомобили в гараже для резкого роста маржи!
              </p>

              <div className="p-3 rounded-2xl bg-sky-950/40 border border-sky-500/25 flex items-start gap-2.5 text-xs text-sky-200">
                <i className="fa-solid fa-circle-question text-sky-400 text-sm mt-0.5 shrink-0"></i>
                <div className="text-[11px] leading-relaxed text-sky-200/90">
                  Крутки оплачиваются строго из <strong>чистой прибыли в П-Банке</strong> (не расходует энергию дня). Установка редкого знака на авто в гараже привлекает платёжеспособных покупателей и даёт наценку <strong>до +60%</strong>.
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0 text-sm">
                  <i className="fa-solid fa-dice"></i>
                </div>
                <div>
                  <div className="font-bold text-slate-200 text-xs">Ловец спецсерий и цифр</div>
                  <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    Крутите отдельно цифры, буквы или весь номер целиком. Тариф зависит от региона.
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0 text-sm">
                  <i className="fa-solid fa-map-location-dot"></i>
                </div>
                <div>
                  <div className="font-bold text-slate-200 text-xs">Все 89 регионов РФ</div>
                  <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    Бесплатный выбор любого субъекта РФ и кодов серий (от 77/777 до Сибири и ДВ).
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 text-sm">
                  <i className="fa-solid fa-arrow-trend-up"></i>
                </div>
                <div>
                  <div className="font-bold text-slate-200 text-xs">Перевесы и рост маржи</div>
                  <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    Устанавливайте знаки на машины в гараже. Мажоры выкупают блатные лоты без торга.
                  </div>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-indigo-500/15 text-indigo-400 flex items-center justify-center shrink-0 text-sm">
                  <i className="fa-solid fa-vault"></i>
                </div>
                <div>
                  <div className="font-bold text-slate-200 text-xs">Сейф и биржа выкупа</div>
                  <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    Храните до 6 редких номеров в коллекции или мгновенно сдавайте серии на биржу.
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                if (typeof sfx !== 'undefined' && sfx?.playTap) sfx.playTap();
              }}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition active:scale-[0.98]"
            >
              <i className="fa-solid fa-id-card"></i>
              <span>ВОЙТИ В ТЕРМИНАЛ МРЭО ГИБДД</span>
            </button>
          </div>
        )}
`;

const mreoRegex = /\{incomeTab === ['"]mreo['"] && \([\s\S]*?\)\}/;
if (mreoRegex.test(html)) {
  html = html.replace(mreoRegex, mreoViewCode.trim());
} else {
  const contMatch = html.match(/\{incomeTab === ['"]containers['"] && \([\s\S]*?\)\}/);
  if (contMatch) {
    const after = contMatch.index + contMatch[0].length;
    html = html.slice(0, after) + '\n\n' + mreoViewCode.trim() + html.slice(after);
  }
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('6. index.html сохранён.');

try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('✅ Валидация пройдена (0 ошибок)!');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 Синхронизация завершена!');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}