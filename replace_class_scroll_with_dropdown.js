const fs = require('fs');

let code = fs.readFileSync('index.html', 'utf8');

// 1. Находим маркер горизонтального скролла кнопок классов
const marker = 'overflow-x-auto pb-1 pr-6 custom-scrollbar no-scrollbar';
const pos = code.indexOf(marker);

if (pos === -1) {
  console.error('❌ Блок кнопок классов не найден');
  process.exit(1);
}

// 2. Находим открывающий тег <div контейнера
const startIdx = code.lastIndexOf('<div', pos);

// 3. Вычисляем точный закрывающий </div> через баланс тегов
let depth = 0;
const regex = /<\/?div\b[^>]*>/gi;
regex.lastIndex = startIdx;
let match;
let endIdx = -1;

while ((match = regex.exec(code)) !== null) {
  if (match[0].startsWith('</')) {
    depth--;
    if (depth === 0) {
      endIdx = match.index + match[0].length;
      break;
    }
  } else if (!match[0].endsWith('/>')) {
    depth++;
  }
}

if (endIdx === -1) {
  console.error('❌ Не удалось определить закрывающий тег контейнера');
  process.exit(1);
}

// 4. Разметка выпадающего списка во всю ширину
const newClassDropdown = `<div className="relative w-full z-30">
                        <button
                          type="button"
                          onClick={() => {
                            sfx.playTap?.();
                            setActiveMarketDropdown(activeMarketDropdown === 'class' ? null : 'class');
                          }}
                          className="w-full py-2.5 px-3 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-between transition active:scale-[0.99] shadow-sm"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="text-amber-400">🏷️</span>
                            <span className="text-slate-400 font-normal">Класс:</span>
                            <span className="text-white font-extrabold truncate">
                              {marketFilter?.category === 'budget' ? 'Бюджет' :
                               marketFilter?.category === 'comfort' ? 'Комфорт' :
                               marketFilter?.category === 'business' ? 'Бизнес' :
                               marketFilter?.category === 'premium' ? 'Внедорожники' :
                               marketFilter?.category === 'sport' ? 'Спорт / JDM' :
                               marketFilter?.category === 'luxury' ? 'Люкс / Гипер' : 'Все классы'}
                            </span>
                          </div>
                          <i className={\`fa-solid fa-chevron-down text-[10px] text-slate-400 transition-transform duration-200 \${activeMarketDropdown === 'class' ? 'rotate-180 text-amber-400' : ''}\`}></i>
                        </button>

                        {/* Выпадающее меню классов (во всю ширину) */}
                        {activeMarketDropdown === 'class' && (
                          <div className="absolute top-full left-0 right-0 mt-1.5 z-50 bg-slate-900/98 border border-slate-800 rounded-2xl shadow-2xl p-1.5 space-y-0.5 backdrop-blur-md">
                            {[
                              { id: 'all', label: 'Все классы', icon: '🚗' },
                              { id: 'budget', label: 'Бюджет', icon: '🪙' },
                              { id: 'comfort', label: 'Комфорт', icon: '🛋️' },
                              { id: 'business', label: 'Бизнес', icon: '💼' },
                              { id: 'premium', label: 'Внедорожники', icon: '🚙' },
                              { id: 'sport', label: 'Спорт / JDM', icon: '🏎️' },
                              { id: 'luxury', label: 'Люкс / Гипер', icon: '👑' }
                            ].map(cat => (
                              <button
                                key={cat.id}
                                type="button"
                                onClick={() => {
                                  sfx.playTap?.();
                                  setMarketFilter(prev => ({ ...prev, category: cat.id }));
                                  setActiveMarketDropdown(null);
                                }}
                                className={\`w-full text-left px-3 py-2 text-xs rounded-xl flex items-center justify-between transition \${
                                  (marketFilter?.category || 'all') === cat.id
                                    ? 'bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30'
                                    : 'text-slate-200 hover:bg-slate-800 active:bg-slate-800/80'
                                }\`}
                              >
                                <div className="flex items-center gap-2">
                                  <span className="text-xs">{cat.icon}</span>
                                  <span>{cat.label}</span>
                                </div>
                                {(marketFilter?.category || 'all') === cat.id && (
                                  <i className="fa-solid fa-check text-amber-400 text-xs"></i>
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>`;

code = code.slice(0, startIdx) + newClassDropdown + code.slice(endIdx);
fs.writeFileSync('index.html', code, 'utf8');
console.log('✅ Горизонтальный скролл успешно заменён на выпадающий список классов во всю ширину!');