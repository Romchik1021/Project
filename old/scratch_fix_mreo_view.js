const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. ВЫРАВНИВАНИЕ ТАБОВ В СЕТКУ (grid-cols-2 sm:grid-cols-4)
console.log('2. Исправление сетки табов...');
const containerIdx = html.indexOf('Контейнеры');
if (containerIdx !== -1) {
  const beforeContainer = html.slice(Math.max(0, containerIdx - 800), containerIdx);
  const gridMatch = beforeContainer.match(/grid-cols-3/);
  if (gridMatch) {
    const gridPos = html.lastIndexOf('grid-cols-3', containerIdx);
    html = html.slice(0, gridPos) + 'grid-cols-2 sm:grid-cols-4' + html.slice(gridPos + 'grid-cols-3'.length);
    console.log('   ✅ Сетка табов изменена на grid-cols-2 sm:grid-cols-4');
  }
}

// 2. ПОЛНОЦЕННЫЙ ЭКРАН МРЭО (БЕЗ НЕОБЪЯВЛЕННЫХ ПЕРЕМЕННЫХ)
const cleanMreoViewJSX = `
        {/* ВКЛАДКА: МРЭО ГИБДД (ОПИСАНИЕ И ТОЧКА ВХОДА) */}
        {incomeTab === 'mreo' && (
          <div className="space-y-4 animate-fadeIn">
            {/* ГЛАВНЫЙ БАННЕР РАЗДЕЛА */}
            <div className="p-4 sm:p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-sky-500/15 border border-sky-500/30 text-sky-400 flex items-center justify-center text-xl shrink-0 shadow-sm">
                    <i className="fa-solid fa-id-card"></i>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm sm:text-base font-black text-slate-100 uppercase tracking-wide">
                        Регистрационный отдел МРЭО
                      </h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
                        ГОСТ Р 50577
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      Теневой рынок и перевесы • Ловец блатных серий РФ
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="text-[10px] text-slate-500 block uppercase font-bold">Сейф номеров</span>
                  <span className="text-xs font-mono font-bold text-sky-400">
                    0 / 6
                  </span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                Связи в регистрационном терминале Госавтоинспекции. Опрашивайте ведомственную базу, выбивайте зеркалки, спецсерии (&quot;АМР&quot;, &quot;ЕКХ&quot;, &quot;ВОР&quot;) и три семёрки, сохраняйте в коллекцию или устанавливайте на автомобили в гараже для резкого роста маржи!
              </p>

              {/* ИНФОРМАЦИОННАЯ ПЛАШКА С ВОПРОСОМ */}
              <div className="p-3 rounded-2xl bg-sky-950/40 border border-sky-500/25 flex items-start gap-2.5 text-xs text-sky-200">
                <i className="fa-solid fa-circle-question text-sky-400 text-sm mt-0.5 shrink-0"></i>
                <div className="text-[11px] leading-relaxed text-sky-200/90">
                  Крутки оплачиваются строго из <strong>чистой прибыли в П-Банке</strong> (не расходует энергию дня). Установка красивого номера на авто в гараже привлекает платёжеспособных покупателей и даёт наценку <strong>до +60%</strong>.
                </div>
              </div>
            </div>

            {/* СЕТКА 2x2 ОСОБЕННОСТЕЙ И ПРАВИЛ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0 text-sm">
                  <i className="fa-solid fa-dice"></i>
                </div>
                <div>
                  <div className="font-bold text-slate-200 text-xs">Ловец спецсерий и цифр</div>
                  <div className="text-[11px] text-slate-400 mt-0.5 leading-snug">
                    Крутите отдельно цифры, буквы или весь номер целиком. Базовый тариф зависит от региона.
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
                    Бесплатный выбор любого субъекта РФ и кодов серий (от столичных 77/777 до Сибири и ДВ).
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
                    Устанавливайте номера на машины в гараже. Мажоры и суетологи выкупают блатные лоты без торга.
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
                    Храните до 6 редких номеров в коллекции или моментально сдавайте серии на биржу за рубли.
                  </div>
                </div>
              </div>
            </div>

            {/* БОЛЬШАЯ КНОПКА ДЕЙСТВИЯ */}
            <button
              type="button"
              onClick={() => {
                sfx?.playTap?.();
              }}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 transition active:scale-[0.98]"
            >
              <i className="fa-solid fa-id-card"></i>
              <span>ВОЙТИ В ТЕРМИНАЛ МРЭО ГИБДД</span>
            </button>
          </div>
        )}
`;

// 3. ЗАМЕНА ЭКРАНА В index.html
console.log('3. Обновление содержимого вкладки МРЭО...');
const mreoBlockRegex = /\{incomeTab === 'mreo' && \([\s\S]*?\)\}/;

if (mreoBlockRegex.test(html)) {
  html = html.replace(mreoBlockRegex, cleanMreoViewJSX.trim());
} else {
  const contMatch = html.match(/\{incomeTab === 'containers' && \([\s\S]*?\)\}/);
  if (contMatch) {
    const insertAfter = contMatch.index + contMatch[0].length;
    html = html.slice(0, insertAfter) + '\n\n' + cleanMreoViewJSX.trim() + html.slice(insertAfter);
  }
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('4. index.html сохранён. Запуск проверки синтаксиса...');

try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('✅ Ошибок синтаксиса нет!');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('�� ВКЛАДКА МРЭО УСПЕШНО ОФОРМЛЕНА И СИНХРОНИЗИРОВАНА!');
} catch (e) {
  console.error('❌ Ошибка проверки:', e.message);
}