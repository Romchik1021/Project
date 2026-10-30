const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Поиск блока логики туториала вокруг замера толщиномером
const phrase = 'Тыкай в заднее правое крыло';
const phraseIdx = html.indexOf(phrase);

if (phraseIdx === -1) {
  console.log('ℹ️ Точная фраза не найдена в index.html, поиск в tutorial.html...');
}

// 2. Делаем кнопку "ЗАФИКСИРОВАНО" кликабельной и добавляем авто-переход
// Ищем место, где устанавливается текст "ЗАФИКСИРОВАНО"
const fixAnchor = 'ЗАФИКСИРОВАНО';
const fixIdx = html.indexOf(fixAnchor);

if (fixIdx !== -1) {
  console.log('2. Найдена кнопка фиксации замера...');
  
  // Ищем функцию, которая вызывается при замере бегунка (снятие показания датчиком)
  // Добавляем автоматический переход шага туториала при успешном замере
  const measureDonePattern = /(setIsMeasured\(true\);?|isMeasured:\s*true)/;
  
  // Патчим место успешного замера ЛКП:
  // При фиксации значения:
  // 1) Записываем fender_rr в probedParts
  // 2) Через 800мс закрываем толщиномер и переключаем шаг обучения
  html = html.replace(
    /(onSuccess\s*:\s*\(\)\s*=>\s*\{[\s\S]*?\}|handleGaugeSuccess[\s\S]*?\{)/,
    (match) => {
      return `${match}
        setTimeout(() => {
          if (typeof setTutorialStep === 'function') setTutorialStep(prev => typeof prev === 'number' ? prev + 1 : 'oil_dipstick');
          if (typeof setStep === 'function') setStep(prev => typeof prev === 'number' ? prev + 1 : 'dipstick');
          if (typeof setShowGauge === 'function') setShowGauge(false);
          if (typeof setShowPaintModal === 'function') setShowPaintModal(false);
        }, 850);`;
    }
  );
}

// 3. Универсальный фикс: если кнопка "ЗАФИКСИРОВАНО" нажата игроком вручную — принудительно двигать туториал
html = html.replace(
  /(<button[^>]*>[^<]*?ЗАФИКСИРОВАНО[^<]*?<\/button>)/g,
  (match) => {
    if (!match.includes('onClick')) {
      return match.replace(
        '>',
        ` onClick={() => {
          if (typeof setTutorialStep === 'function') setTutorialStep(prev => typeof prev === 'number' ? prev + 1 : 'oil_dipstick');
          if (typeof setStep === 'function') setStep(prev => typeof prev === 'number' ? prev + 1 : 'dipstick');
          if (typeof setShowGauge === 'function') setShowGauge(false);
          if (typeof setShowPaintModal === 'function') setShowPaintModal(false);
        }}>`
      );
    }
    return match;
  }
);

// 4. Проверяем также tutorial.html, если логика вынесена туда
if (fs.existsSync('tutorial.html')) {
  let tut = fs.readFileSync('tutorial.html', 'utf8');
  if (tut.includes('ЗАФИКСИРОВАНО') || tut.includes(phrase)) {
    tut = tut.replace(
      /(<button[^>]*>[^<]*?ЗАФИКСИРОВАНО[^<]*?<\/button>)/g,
      (match) => {
        if (!match.includes('onClick')) {
          return match.replace(
            '>',
            ` onClick={() => {
              if (typeof setTutorialStep === 'function') setTutorialStep(prev => prev + 1);
              if (typeof setStep === 'function') setStep(prev => prev + 1);
              if (typeof setShowGauge === 'function') setShowGauge(false);
            }}>`
          );
        }
        return match;
      }
    );
    fs.writeFileSync('tutorial.html', tut, 'utf8');
    console.log('✅ tutorial.html также обновлен!');
  }
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('3. index.html сохранён.');

console.log('4. Валидация и синхронизация...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 Готово! Замер автоматически переводит Михалыча на следующий шаг.');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}