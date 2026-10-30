const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Стейт модалки выхода
if (!html.includes('isExitGameModalOpen')) {
  html = html.replace(
    'const [privacyModalOpen, setPrivacyModalOpen] = useState(false);',
    'const [privacyModalOpen, setPrivacyModalOpen] = useState(false);\n    const [isExitGameModalOpen, setIsExitGameModalOpen] = useState(false);'
  );
}

// 2. Кнопка в настройках: телефонный стиль перекупа
const targetSec = '{/* 8. ОПАСНАЯ ЗОНА: СБРОС ПРОГРЕССА */}';
const phoneExitBtn = `                  {/* ТЕЛЕФОННЫЙ ВЫХОД ИЗ ИГРЫ */}
                  <section className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        sfx?.playTap?.();
                        setIsExitGameModalOpen(true);
                      }}
                      className="w-full p-3.5 bg-gradient-to-r from-slate-900 via-rose-950/20 to-slate-900 hover:from-slate-850 hover:to-rose-950/40 border border-rose-500/30 hover:border-rose-400/60 rounded-2xl text-left transition active:scale-95 shadow-xl flex items-center justify-between gap-3 group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 flex items-center justify-center text-lg shrink-0 shadow-inner group-hover:scale-105 transition-transform">
                          <i className="fa-solid fa-power-off"></i>
                        </div>
                        <div className="min-w-0">
                          <div className="text-xs font-black uppercase tracking-wider text-white group-hover:text-rose-300 transition-colors">
                            Вырубить телефон
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                            Отключить питание, чтобы клиенты не названивали • Выход
                          </div>
                        </div>
                      </div>
                      <div className="w-7 h-7 rounded-lg bg-slate-800/80 border border-slate-700 flex items-center justify-center text-slate-400 group-hover:text-white shrink-0">
                        <i className="fa-solid fa-arrow-right-from-bracket text-xs"></i>
                      </div>
                    </button>
                  </section>

                  `;

if (html.includes('Повесить замок на гараж')) {
  // Заменяем прошлый вариант, если он был добавлен
  const oldSecRegex = /\{\/\*\s*ЗАВЕРШЕНИЕ СМЕНЫ[\s\S]*?<\/section>\s*/;
  html = html.replace(oldSecRegex, phoneExitBtn);
  console.log('✅ Кнопка обновлена на «Вырубить телефон».');
} else if (html.includes(targetSec)) {
  html = html.replace(targetSec, phoneExitBtn + targetSec);
  console.log('✅ Кнопка «Вырубить телефон» добавлена перед сбросом.');
}

// 3. Модалка выключения смартфона
const phoneModalJSX = `
            {/* МОДАЛЬНОЕ ОКНО: ВЫКЛЮЧЕНИЕ ТЕЛЕФОНА */}
            {isExitGameModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
                <div className="bg-slate-900 border border-rose-500/40 rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl relative">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center text-2xl shrink-0 shadow-inner">
                      <i className="fa-solid fa-mobile-screen"></i>
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-wider">Выключаем мобилу?</h3>
                      <p className="text-[11px] text-rose-400 font-bold">Конец рабочей смены</p>
                    </div>
                  </div>

                  <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
                    «Все объявления активны, баланс зафиксирован, чаты сохранены. Убираем трубу до следующей смены?»
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        sfx?.playTap?.();
                        setIsExitGameModalOpen(false);
                      }}
                      className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition active:scale-95 border border-slate-700"
                    >
                      Залипать дальше
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        sfx?.playTap?.();
                        setIsExitGameModalOpen(false);
                        try {
                          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
                            window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'EXIT_APP' }));
                          } else if (navigator.app && navigator.app.exitApp) {
                            navigator.app.exitApp();
                          } else {
                            window.close();
                          }
                        } catch (_) {
                          window.close();
                        }
                      }}
                      className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-black text-xs transition active:scale-95 shadow-lg shadow-rose-900/40"
                    >
                      Вырубить
                    </button>
                  </div>
                </div>
              </div>
            )}
`;

if (html.includes('МОДАЛЬНОЕ ОКНО: ПОДТВЕРЖДЕНИЕ ВЫХОДА')) {
  const oldModalRegex = /\{\/\*\s*МОДАЛЬНОЕ ОКНО:\s*ПОДТВЕРЖДЕНИЕ ВЫХОДА[\s\S]*?<\/div>\s*\}\)\s*/;
  html = html.replace(oldModalRegex, phoneModalJSX);
} else if (!html.includes('МОДАЛЬНОЕ ОКНО: ВЫКЛЮЧЕНИЕ ТЕЛЕФОНА')) {
  const insertMarker = '{/* МОДАЛЬНОЕ ОКНО: ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ (152-ФЗ) */}';
  if (html.includes(insertMarker)) {
    html = html.replace(insertMarker, phoneModalJSX + '\n            ' + insertMarker);
  }
}

fs.writeFileSync('index.html', html, 'utf8');

// 4. Подключение выхода в App.tsx
if (fs.existsSync('App.tsx')) {
  let appTsx = fs.readFileSync('App.tsx', 'utf8');
  if (!appTsx.includes('BackHandler')) {
    appTsx = appTsx.replace("import {", "import { BackHandler,");
  }
  if (!appTsx.includes("EXIT_APP")) {
    appTsx = appTsx.replace(
      "onMessage={(event) => {",
      `onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === 'EXIT_APP') {
              BackHandler.exitApp();
              return;
            }
          } catch (_) {}`
    );
    fs.writeFileSync('App.tsx', appTsx, 'utf8');
  }
}

// 5. Валидация и синхронизация
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('🎉 0 ОШИБОК! AST пройден.');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🚀 ГОТОВО! Проверьте меню настроек в игре.');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}