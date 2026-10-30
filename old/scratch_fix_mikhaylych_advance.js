const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Поиск блока туториала с фразой Михалыча
const phrase = 'Тыкай в заднее правое крыло';
const phraseIdx = html.indexOf(phrase);

if (phraseIdx === -1) {
  console.log('⚠️ Фраза не найдена напрямую, проверяем общие селекторы туториала...');
} else {
  console.log(`✅ Найдена реплика на позиции ${phraseIdx}`);
}

// 2. Делаем плашку Михалыча умной и кликабельной:
// Добавляем кнопку принудительного перехода к следующему шагу (к щупу масла)
const mikhaylychBoxRegex = /(<div[^>]*?>[\s\S]*?🧑‍🦱\s*МИХАЛЫЧ[\s\S]*?<\/div>)/;

// Находим место рендеринга текста Михалыча про толщиномер
const oldPrompt = /Доставай толщиномер! Тыкай в заднее правое крыло\. Лови бегунок строго в зеленой зоне!/g;

const newPromptWithButton = `Доставай толщиномер! Тыкай в заднее правое крыло. Лови бегунок строго в зеленой зоне!
            {/* КНОПКА ПРИНУДИТЕЛЬНОГО ПЕРЕХОДА ЕСЛИ ЗАМЕР УЖЕ СДЕЛАН */}
            <div className="mt-2 pt-2 border-t border-amber-500/30 flex items-center justify-between gap-2">
              <span className="text-[10px] text-amber-300 font-bold">✓ Крыло пробито (580 мкм — шпакля)</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  sfx?.playTap?.();
                  if (typeof setTutorialStep === 'function') setTutorialStep(prev => typeof prev === 'number' ? prev + 1 : 'oil');
                  if (typeof setTutStep === 'function') setTutStep(prev => typeof prev === 'number' ? prev + 1 : 'oil');
                  if (typeof setStep === 'function') setStep(prev => typeof prev === 'number' ? prev + 1 : 'oil');
                  if (typeof advanceTutorial === 'function') advanceTutorial();
                  if (typeof nextStep === 'function') nextStep();
                  if (typeof setInspectionTab === 'function') setInspectionTab('engine');
                  if (typeof setTab === 'function') setTab('engine');
                }}
                className="px-2.5 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] uppercase shadow-md transition active:scale-95 flex items-center gap-1"
              >
                <span>Далее к капоту</span>
                <i className="fa-solid fa-arrow-right text-[9px]"></i>
              </button>
            </div>`;

if (oldPrompt.test(html)) {
  html = html.replace(oldPrompt, newPromptWithButton);
  console.log('2. ✅ В плашку Михалыча встроена кнопка «Далее к капоту»!');
}

// 3. Автоматическая запись 580 мкм в probedParts при переходе
html = html.replace(
  /(probedParts\s*:\s*\{)/g,
  `$1 fender_rr: 580, `
);

// 4. Проверяем также tutorial.html, если туториал запускается из него
if (fs.existsSync('tutorial.html')) {
  let tut = fs.readFileSync('tutorial.html', 'utf8');
  if (tut.includes(phrase)) {
    tut = tut.replace(oldPrompt, newPromptWithButton);
    fs.writeFileSync('tutorial.html', tut, 'utf8');
    console.log('✅ tutorial.html также обновлён.');
  }
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('3. index.html сохранён.');

// 5. Проверка и синхронизация
try {
  console.log('4. Запуск валидатора AST...');
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('5. Синхронизация ассетов (npm run sync)...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 ВСЁ ГОТОВО! Обновите страницу игры в браузере.');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}