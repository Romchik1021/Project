const fs = require('fs');
const { execSync } = require('child_process');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Убираем ошибочно попавшую кнопку ✕ из блока «снятия ништяков» (строка 22507)
html = html.replace(/<button id="btn-close-market-tip"[^>]*>[\s\S]*?<\/button>/g, '');

// 2. Добавляем кнопку ✕ в реальный блок совета на авторынке (рядом со стрелкой обновления)
const oldRotateBtnRegex = /<button\s+onClick=\{\(\)\s*=>\s*setMarketTipIdx\(prev\s*=>\s*prev\s*\+\s*1\)\}[\s\S]*?fa-arrows-rotate[\s\S]*?<\/button>/;

if (oldRotateBtnRegex.test(html)) {
  const newTipControls = `<div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => setMarketTipIdx(prev => prev + 1)}
                            className="p-1 text-slate-400 hover:text-amber-300 text-xs shrink-0 active:rotate-180 transition-transform duration-300"
                            title="Следующий совет"
                          >
                            <i className="fa-solid fa-arrows-rotate"></i>
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              const box = e.currentTarget.parentElement?.parentElement;
                              if (box) box.style.display = 'none';
                            }}
                            className="p-1 text-slate-400 hover:text-rose-400 text-xs shrink-0 transition"
                            title="Скрыть совет"
                          >
                            <i className="fa-solid fa-xmark"></i>
                          </button>
                        </div>`;
  html = html.replace(oldRotateBtnRegex, newTipControls);
  console.log('✅ Кнопка скрытия совета (✕) добавлена в блок подсказок.');
}

// 3. Заменяем полосу кнопок классов на компактный <select> (выбор кузова/класса)
const startCityIdx = html.lastIndexOf('<select', html.indexOf('value={marketFilter.city}'));
const endCategoriesIdx = html.indexOf('</div>', html.indexOf('{cat.label}')) + '</div>'.length;

if (startCityIdx !== -1 && endCategoriesIdx !== -1) {
  const newFiltersJSX = `<select
                            value={marketFilter.city}
                            onChange={(e) => setMarketFilter(prev => ({ ...prev, city: e.target.value }))}
                            className="bg-slate-950 border border-slate-800 py-1.5 px-2.5 rounded-xl text-[11px] text-slate-200 outline-none focus:border-amber-500 w-full"
                          >
                            <option value="all">📍 Все города РФ</option>
                            {CITIES_DB.map(c => (
                              <option key={c.id} value={c.name}>{c.name === player.currentCity ? \`⭐ г. \${c.name} (Вы тут)\` : \`г. \${c.name}\`}</option>
                            ))}
                          </select>

                          <select
                            value={marketFilter.category}
                            onChange={(e) => { sfx?.playTap?.(); setMarketFilter(prev => ({ ...prev, category: e.target.value })); }}
                            className="bg-slate-950 border border-slate-800 py-1.5 px-2.5 rounded-xl text-[11px] text-slate-200 outline-none focus:border-amber-500 w-full"
                          >
                            <option value="all">🚗 Все кузова и классы</option>
                            <option value="budget">🚗 Бюджетный</option>
                            <option value="comfort">🚙 Комфорт</option>
                            <option value="business">💼 Бизнес</option>
                            <option value="premium">🚙 Внедорожники</option>
                            <option value="sport">🏎️ Спорт / JDM</option>
                            <option value="luxury">👑 Люкс / Гипер</option>
                          </select>
                        </div>

                        <div className="w-full">
                          <select
                            value={marketFilter.sortBy}
                            onChange={(e) => setMarketFilter(prev => ({ ...prev, sortBy: e.target.value }))}
                            className="w-full bg-slate-950 border border-slate-800 py-1.5 px-2.5 rounded-xl text-[11px] text-amber-300 font-medium outline-none focus:border-amber-500"
                          >
                            <option value="current_city">🎯 Сначала в моём городе (г. {player.currentCity})</option>
                            <option value="price_asc">💰 Сначала дешёвые</option>
                            <option value="price_desc">💎 Сначала дорогие</option>
                            <option value="year_desc">📅 Свежие года (новые)</option>
                            <option value="year_asc">⏳ Старые года (ретро)</option>
                            <option value="make_asc">🔤 По марке, затем модели (А - Я)</option>
                          </select>
                        </div>`;

  html = html.slice(0, startCityIdx) + newFiltersJSX + html.slice(endCategoriesIdx);
  console.log('✅ Выбор кузова/класса оформлен в виде <select>, сортировка перенесена на всю ширину.');
}

fs.writeFileSync('index.html', html, 'utf8');

// Валидация
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}
