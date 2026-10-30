const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');

// Ищем секцию рендера вкладки контейнеров
const targetPattern = "{incomeTab === 'containers' && (() => {";
const targetIdx = content.lastIndexOf(targetPattern);

if (targetIdx === -1) {
  console.error('❌ Не найдена точка вставки: {incomeTab === \'containers\' && (() => {');
  process.exit(1);
}

// Проверяем, не добавлен ли уже блок контента МРЭО
if (content.includes("{incomeTab === 'mreo' && (() => {")) {
  console.log('ℹ️ Блок контента МРЭО уже присутствует в файле.');
  process.exit(0);
}

// Ищем начало комментария перед контейнерами (если есть)
let insertIdx = targetIdx;
const commentMarker = "{/* ВКЛАДКА";
const prevCommentIdx = content.lastIndexOf(commentMarker, targetIdx);
if (prevCommentIdx !== -1 && targetIdx - prevCommentIdx < 120) {
  insertIdx = prevCommentIdx;
}

const mreoSection = `                      {/* ВКЛАДКА: 🪪 МРЭО ГИБДД (РЕГИСТРАЦИОННЫЙ ОТДЕЛ) */}
                      {incomeTab === 'mreo' && (() => {
                        const isMreoLocked = (player.level || 1) < 7;
                        const bannedCars = (garage || []).filter(c => Boolean(c?.hidden?.hasLegalBan || c?.isLegalBanned));

                        return (
                          <div className="space-y-4">
                            {/* Главный баннер МРЭО */}
                            <div className={\`p-4 rounded-3xl border shadow-xl space-y-3 \${
                              settings?.theme === 'light'
                                ? 'bg-gradient-to-r from-blue-50 to-indigo-100/70 border-blue-200'
                                : 'bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 border-indigo-800/50'
                            }\`}>
                              <div className="flex justify-between items-start">
                                <div className="flex items-center gap-3">
                                  <div className="w-11 h-11 rounded-2xl bg-indigo-500/20 border border-indigo-400/50 flex items-center justify-center text-indigo-400 text-xl shadow-inner">
                                    <i className="fa-solid fa-id-card"></i>
                                  </div>
                                  <div>
                                    <div className="flex items-center gap-2">
                                      <h2 className={\`text-sm font-black \${settings?.theme === 'light' ? 'text-indigo-950' : 'text-indigo-300'}\`}>
                                        МРЭО ГИБДД • Отдел регистрации
                                      </h2>
                                      <span className="px-1.5 py-0.5 rounded bg-amber-950/80 border border-amber-600/30 text-amber-400 text-[9px] font-black leading-none">
                                        ГОСТ РФ
                                      </span>
                                    </div>
                                    <p className="text-[11px] text-slate-400 mt-0.5">
                                      Коммерческие услуги, снятие ограничений ФССП и перепродажа архивных номеров
                                    </p>
                                  </div>
                                </div>
                                <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                  Окно №1 свободно
                                </div>
                              </div>

                              {isMreoLocked && (
                                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2.5">
                                  <i className="fa-solid fa-lock text-sm shrink-0"></i>
                                  <div>
                                    <div className="font-bold">Доступ ограничен: требуется 7-й уровень</div>
                                    <div className="text-[10px] text-amber-400/80 mt-0.5">Ваш текущий уровень: {player.level || 1} из 7. Повышайте репутацию на авторынке!</div>
                                  </div>
                                </div>
                              )}
                            </div>

                            {!isMreoLocked && (
                              <>
                                {/* РАЗДЕЛ 1: КОММЕРЧЕСКИЕ ЗАЯВКИ МРЭО */}
                                <div className="space-y-2.5">
                                  <div className="flex items-center justify-between px-1">
                                    <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                                      <i className="fa-solid fa-briefcase text-amber-400"></i>
                                      Коммерческие услуги перекупа
                                    </h3>
                                    <span className="text-[10px] text-slate-500">Быстрый заработок</span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    {/* Услуга 1 */}
                                    <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between gap-3 shadow-md">
                                      <div>
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="text-xs font-bold text-white">Срочное переоформление СТС</span>
                                          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono text-[10px] font-black shrink-0">
                                            +45 000 ₽
                                          </span>
                                        </div>
                                        <p className="text-[10px] text-slate-400 mt-1">Клиент: ИП Соколов • Без очереди</p>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const cost = 12;
                                          const reward = 45000;
                                          if ((player.energy || 0) < cost) {
                                            if (typeof showPush === 'function') showPush('Не хватает энергии', 'Нужно 12 ⚡ энергии для оформления!');
                                            if (typeof sfx !== 'undefined' && sfx.playError) sfx.playError();
                                            return;
                                          }
                                          if (typeof setPlayer === 'function') {
                                            setPlayer(p => ({
                                              ...p,
                                              energy: Math.max(0, (p.energy || 0) - cost),
                                              cash: (p.cash || 0) + reward
                                            }));
                                          }
                                          if (typeof addBankRecord === 'function') {
                                            addBankRecord('income', 'МРЭО: Срочное переоформление СТС', reward, 'deal');
                                          }
                                          if (typeof sfx !== 'undefined' && sfx.playCash) sfx.playCash();
                                          else if (typeof sfx !== 'undefined' && sfx.playTap) sfx.playTap();
                                          if (typeof showPush === 'function') showPush('✓ Услуга оказана!', \`СТС оформлено. Вы заработали +\${reward.toLocaleString()} ₽\`);
                                        }}
                                        className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 text-xs font-black transition flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10"
                                      >
                                        <span>Оформить</span>
                                        <span className="text-[10px] opacity-80">(12 ⚡)</span>
                                      </button>
                                    </div>

                                    {/* Услуга 2 */}
                                    <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between gap-3 shadow-md">
                                      <div>
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="text-xs font-bold text-white">Внесение ГБО / Тюнинга</span>
                                          <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono text-[10px] font-black shrink-0">
                                            +80 000 ₽
                                          </span>
                                        </div>
                                        <p className="text-[10px] text-slate-400 mt-1">Клиент: ООО «ТрансАвто» • Экспертиза</p>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const cost = 18;
                                          const reward = 80000;
                                          if ((player.energy || 0) < cost) {
                                            if (typeof showPush === 'function') showPush('Не хватает энергии', 'Нужно 18 ⚡ энергии для экспертизы!');
                                            if (typeof sfx !== 'undefined' && sfx.playError) sfx.playError();
                                            return;
                                          }
                                          if (typeof setPlayer === 'function') {
                                            setPlayer(p => ({
                                              ...p,
                                              energy: Math.max(0, (p.energy || 0) - cost),
                                              cash: (p.cash || 0) + reward
                                            }));
                                          }
                                          if (typeof addBankRecord === 'function') {
                                            addBankRecord('income', 'МРЭО: Внесение тюнинга в ПТС', reward, 'deal');
                                          }
                                          if (typeof sfx !== 'undefined' && sfx.playCash) sfx.playCash();
                                          else if (typeof sfx !== 'undefined' && sfx.playTap) sfx.playTap();
                                          if (typeof showPush === 'function') showPush('✓ Тюнинг узаконен!', \`Отметка внесена в ПТС. Получено +\${reward.toLocaleString()} ₽\`);
                                        }}
                                        className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 text-xs font-black transition flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10"
                                      >
                                        <span>Провести</span>
                                        <span className="text-[10px] opacity-80">(18 ⚡)</span>
                                      </button>
                                    </div>

                                    {/* Услуга 3 */}
                                    <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition flex flex-col justify-between gap-3 shadow-md">
                                      <div>
                                        <div className="flex items-center justify-between gap-2">
                                          <span className="text-xs font-bold text-white">Снятие запрета ФССП</span>
                                          <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-mono text-[10px] font-black shrink-0">
                                            +135 000 ₽
                                          </span>
                                        </div>
                                        <p className="text-[10px] text-slate-400 mt-1">Клиент: Смирнов Д.И. • Судебный запрос</p>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const cost = 24;
                                          const reward = 135000;
                                          if ((player.energy || 0) < cost) {
                                            if (typeof showPush === 'function') showPush('Не хватает энергии', 'Нужно 24 ⚡ энергии для снятия ареста!');
                                            if (typeof sfx !== 'undefined' && sfx.playError) sfx.playError();
                                            return;
                                          }
                                          if (typeof setPlayer === 'function') {
                                            setPlayer(p => ({
                                              ...p,
                                              energy: Math.max(0, (p.energy || 0) - cost),
                                              cash: (p.cash || 0) + reward
                                            }));
                                          }
                                          if (typeof addBankRecord === 'function') {
                                            addBankRecord('income', 'МРЭО: Снятие запрета ФССП', reward, 'deal');
                                          }
                                          if (typeof sfx !== 'undefined' && sfx.playCash) sfx.playCash();
                                          else if (typeof sfx !== 'undefined' && sfx.playTap) sfx.playTap();
                                          if (typeof showPush === 'function') showPush('✓ Арест снят!', \`Постановление получено. Заработано +\${reward.toLocaleString()} ₽\`);
                                        }}
                                        className="w-full py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-slate-950 text-xs font-black transition flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10"
                                      >
                                        <span>Снять арест</span>
                                        <span className="text-[10px] opacity-80">(24 ⚡)</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>

                                {/* РАЗДЕЛ 2: АРХИВНЫЕ И БЛАТНЫЕ ГОСНОМЕРА ГОСТ */}
                                <div className="space-y-2.5">
                                  <div className="flex items-center justify-between px-1">
                                    <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                                      <i className="fa-solid fa-certificate text-sky-400"></i>
                                      Аукцион архивных госномеров РФ
                                    </h3>
                                    <span className="text-[10px] text-slate-500">ГОСТ Р 50577</span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                    {[
                                      { plate: 'О 777 ОО', region: '777', title: 'Три топора', buy: 300000, sell: 500000 },
                                      { plate: 'А 001 МР', region: '97', title: 'Спецсерия АМР', buy: 500000, sell: 850000 },
                                      { plate: 'В 777 ОР', region: '77', title: 'Серия ВОР', buy: 220000, sell: 380000 }
                                    ].map((item, idx) => {
                                      const profit = item.sell - item.buy;
                                      return (
                                        <div key={idx} className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between gap-3 shadow-md">
                                          <div>
                                            <div className="flex items-center justify-between">
                                              <span className="text-[11px] font-bold text-slate-400">{item.title}</span>
                                              <span className="text-[10px] font-mono font-bold text-emerald-400">+\${profit.toLocaleString()} ₽</span>
                                            </div>
                                            {/* Номерной знак ГОСТ */}
                                            <div className="my-2.5 py-1.5 px-3 rounded-lg bg-white border-2 border-slate-900 flex items-center justify-between font-mono shadow-sm">
                                              <span className="text-slate-950 font-black tracking-widest text-sm">{item.plate}</span>
                                              <div className="border-l-2 border-slate-900 pl-2 text-right leading-none">
                                                <div className="text-[11px] font-black text-slate-950">{item.region}</div>
                                                <div className="text-[8px] font-bold text-slate-700 flex items-center gap-0.5 mt-0.5">
                                                  <span>RUS</span>
                                                  <span className="w-2.5 h-1.5 rounded-xs bg-rose-600 inline-block border border-slate-400"></span>
                                                </div>
                                              </div>
                                            </div>
                                            <div className="text-[10px] text-slate-500 flex justify-between">
                                              <span>Выкуп: \${item.buy.toLocaleString()} ₽</span>
                                              <span>Продажа: \${item.sell.toLocaleString()} ₽</span>
                                            </div>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              if ((player.cash || 0) < item.buy) {
                                                if (typeof showPush === 'function') showPush('Недостаточно средств', \`Нужно \${item.buy.toLocaleString()} ₽ для выкупа номера!\`);
                                                if (typeof sfx !== 'undefined' && sfx.playError) sfx.playError();
                                                return;
                                              }
                                              if (typeof setPlayer === 'function') {
                                                setPlayer(p => ({
                                                  ...p,
                                                  cash: (p.cash || 0) + profit
                                                }));
                                              }
                                              if (typeof addBankRecord === 'function') {
                                                addBankRecord('income', \`МРЭО: Перепродажа номера \${item.plate} \${item.region}\`, profit, 'deal');
                                              }
                                              if (typeof sfx !== 'undefined' && sfx.playCash) sfx.playCash();
                                              else if (typeof sfx !== 'undefined' && sfx.playTap) sfx.playTap();
                                              if (typeof showPush === 'function') showPush('✓ Госномер перепродан!', \`Коллекционер выкупил номер! Чистая прибыль: +\${profit.toLocaleString()} ₽\`);
                                            }}
                                            className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-sky-300 hover:text-white text-xs font-black border border-sky-500/30 transition flex items-center justify-center gap-1 active:scale-95"
                                          >
                                            <i className="fa-solid fa-arrows-rotate text-[10px]"></i>
                                            <span>Перепродать (+\${profit.toLocaleString()} ₽)</span>
                                          </button>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>

                                {/* РАЗДЕЛ 3: ЮРИДИЧЕСКАЯ ОЧИСТКА АВТО ИЗ ГАРАЖА */}
                                <div className="space-y-2.5">
                                  <div className="flex items-center justify-between px-1">
                                    <h3 className="text-xs font-black text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                                      <i className="fa-solid fa-scale-balanced text-emerald-400"></i>
                                      Легализация автомобилей гаража
                                    </h3>
                                    <span className="text-[10px] text-slate-500">База ГИБДД / ФССП</span>
                                  </div>

                                  {bannedCars.length === 0 ? (
                                    <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800/80 flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-sm shrink-0">
                                        <i className="fa-solid fa-shield-halved"></i>
                                      </div>
                                      <div className="text-xs text-slate-300">
                                        <div className="font-bold text-white">Все автомобили юридически чисты</div>
                                        <div className="text-[11px] text-slate-400 mt-0.5">В вашем гараже нет машин с арестами или запретами на регистрационные действия.</div>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="space-y-2">
                                      {bannedCars.map(car => (
                                        <div key={car.id} className="p-3 rounded-2xl bg-rose-950/20 border border-rose-500/40 flex items-center justify-between gap-3">
                                          <div>
                                            <div className="font-bold text-xs text-white">{car.fullName || \`\${car.make || ''} \${car.model || ''}\`.trim()}</div>
                                            <div className="text-[10px] text-rose-400 mt-0.5 flex items-center gap-1">
                                              <i className="fa-solid fa-triangle-exclamation"></i>
                                              Запрет на рег. действия (ФССП)
                                            </div>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => {
                                              const fee = 50000;
                                              if ((player.cash || 0) < fee) {
                                                if (typeof showPush === 'function') showPush('Недостаточно средств', 'Госпошлина за снятие запрета составляет 50 000 ₽!');
                                                if (typeof sfx !== 'undefined' && sfx.playError) sfx.playError();
                                                return;
                                              }
                                              if (typeof setPlayer === 'function') {
                                                setPlayer(p => ({ ...p, cash: (p.cash || 0) - fee }));
                                              }
                                              if (typeof setGarage === 'function') {
                                                setGarage(prev => (prev || []).map(c => {
                                                  if (c.id === car.id) {
                                                    const updatedHidden = { ...(c.hidden || {}), hasLegalBan: false };
                                                    return {
                                                      ...c,
                                                      hidden: updatedHidden,
                                                      isLegalBanned: false,
                                                      marketValue: Math.round((c.marketValue || c.price || 150000) * 1.35)
                                                    };
                                                  }
                                                  return c;
                                                }));
                                              }
                                              if (typeof addBankRecord === 'function') {
                                                addBankRecord('expense', \`МРЭО: Снятие запрета с \${car.fullName || 'авто'}\`, fee, 'tax');
                                              }
                                              if (typeof sfx !== 'undefined' && sfx.playTap) sfx.playTap();
                                              if (typeof showPush === 'function') showPush('✓ Запрет снят!', 'Машина юридически чиста, рыночная цена выросла на 35%!');
                                            }}
                                            className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 active:scale-95 text-slate-950 font-black text-xs transition shrink-0"
                                          >
                                            Снять запрет (50 000 ₽)
                                          </button>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })()}\n\n`;

content = content.slice(0, insertIdx) + mreoSection + content.slice(insertIdx);
fs.writeFileSync(file, content, 'utf8');
console.log('🎉 Экран МРЭО успешно внедрен и заполнен контентом!');
