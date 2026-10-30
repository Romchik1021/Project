const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');

// 1. Находим комментарий или блок "{/* 3. Контейнеры */}"
const containerComment = '{/* 3. Контейнеры */}';
const targetPos = content.indexOf(containerComment);

if (targetPos === -1) {
  console.error('❌ Не найден блок "{/* 3. Контейнеры */}" в index.html');
  process.exit(1);
}

// Находим окончание кнопки контейнеров </button>
const btnEnd = content.indexOf('</button>', targetPos) + '</button>'.length;
const originalContainerBtn = content.slice(targetPos, btnEnd);

// Разметка кнопки МРЭО в едином визуальном стиле с замком 🔒 7
const mreoButton = `                      {/* 3. МРЭО */}
                       <button
                         type="button"
                         onClick={() => {
                           if ((player.level || 1) < 7) {
                             if (typeof sfx !== 'undefined' && sfx.playError) sfx.playError();
                             if (typeof showPush === 'function') showPush('Доступ закрыт', 'МРЭО открывается с 7-го уровня!');
                             return;
                           }
                           sfx.playTap();
                           setIncomeTab('mreo');
                         }}
                         className={\`h-11 sm:h-12 px-1 rounded-xl text-xs transition active:scale-95 flex items-center justify-center gap-1.5 box-border border-2 \${incomeTab === 'mreo'
                           ? 'border-amber-300 bg-amber-500 text-slate-950 font-black shadow-lg shadow-amber-500/20'
                           : 'border-transparent bg-slate-800/90 text-slate-300 font-bold hover:bg-slate-800'
                           }\`}
                       >
                         <i className="fa-solid fa-id-card text-xs"></i>
                         <span className="truncate">МРЭО</span>
                         <span className="px-1 py-0.5 rounded bg-amber-950/80 border border-amber-600/30 text-amber-400 text-[8px] font-black leading-none">
                           ГОСТ
                         </span>
                         {(player.level || 1) < 7 && (
                           <span className={\`px-1.5 py-0.5 rounded text-[9px] font-mono font-black leading-none shrink-0 flex items-center gap-0.5 \${incomeTab === 'mreo' ? 'bg-slate-950/80 text-slate-300' : 'bg-slate-900 text-slate-400 border border-slate-700'
                             }\`}>
                             <i className="fa-solid fa-lock text-[7px]"></i> 7
                           </span>
                         )}
                       </button>\n\n`;

// Кнопка контейнеров становится 4-й (справа)
const updatedContainerBtn = originalContainerBtn.replace('{/* 3. Контейнеры */}', '{/* 4. Контейнеры */}');

// Собираем: сначала МРЭО, затем Контейнеры
content = content.slice(0, targetPos) + mreoButton + updatedContainerBtn + content.slice(btnEnd);

// 2. Проверяем, есть ли обработка вкладки incomeTab === 'mreo' в теле экрана
if (!content.includes("incomeTab === 'mreo'")) {
  const containerTabPattern = "{incomeTab === 'containers' && (";
  const containerTabIdx = content.indexOf(containerTabPattern);
  if (containerTabIdx !== -1) {
    const mreoSection = `{incomeTab === 'mreo' && (
              <div className="p-4 bg-slate-900/90 rounded-2xl border border-slate-800 text-center space-y-3">
                <div className="text-3xl">🪪</div>
                <div className="text-sm font-bold text-white">Регистрационно-экзаменационный отдел (МРЭО)</div>
                <p className="text-xs text-slate-400 max-w-sm mx-auto">
                  Оформление СТС, замена госномеров и снятие ограничений на регистрационные действия.
                </p>
                <div className="inline-block px-3 py-1 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs font-bold">
                  {player.level >= 7 ? '✓ Услуги доступны по ГОСТ' : '🔒 Доступно с 7-го уровня'}
                </div>
              </div>
            )}\n\n            `;
    content = content.slice(0, containerTabIdx) + mreoSection + content.slice(containerTabIdx);
    console.log('✅ Добавлен экран-заглушка для контента МРЭО при переключении вкладки');
  }
}

fs.writeFileSync(file, content, 'utf8');
console.log('🎉 УСПЕХ: [МРЭО 🔒 7] поставлено слева, [Контейнеры 🔒 12] — справа!');
