const fs = require('fs');
const path = require('path');

const targetFile = path.join(__dirname, 'index.html');

if (!fs.existsSync(targetFile)) {
  console.error('❌ Файл index.html не найден в текущей директории!');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

// Создаем бэкап
fs.writeFileSync(targetFile + '.bak', content, 'utf8');
console.log('📦 Создан бэкап: index.html.bak');

let patched = false;

// 1. Поиск функции или блока замера толщиномера
// Ищем обработчик клика по кнопке "СНЯТЬ ПОКАЗАНИЯ ДАТЧИКОМ"
const btnRegex = /(СНЯТЬ ПОКАЗАНИЯ ДАТЧИКОМ|Снять показания датчиком)/i;

if (!btnRegex.test(content)) {
  console.warn('⚠️ Текст кнопки замера не найден по точному совпадению. Выполняем структурный патчинг...');
}

// 2. Внедрение логики скрытия спойлера и проверки зелёной зоны
// Патчим отображение цифр на дисплее прибора (где выводится толщина)
const displayRegex = /(<div[^>]*class=["'][^"']*text-4xl[^"']*["'][^>]*>)(\s*\{?[\w.]*(?:thickness|val|value|thicknessVal|paint)[\w.]*\}?\s*<span[^>]*>мкм<\/span>)/i;

if (displayRegex.test(content)) {
  content = content.replace(displayRegex, (match, openTag) => {
    patched = true;
    return `${openTag}
      {gaugeMeasured ? (
        gaugeDisplayValue === 'Err' ? (
          <span className="text-rose-500 animate-pulse">Err</span>
        ) : (
          <>
            <span>{gaugeDisplayValue}</span>
            <span className="text-sm font-sans ml-1 text-slate-400">мкм</span>
          </>
        )
      ) : (
        <span className="text-slate-500 animate-pulse tracking-widest font-mono">---</span>
      )}`;
  });
  console.log('✅ Дисплей толщиномера пропатчен: скрыт спойлер до нажатия кнопки.');
} else {
  // Универсальный инжект через DOM/JS-перехватчик, если это Vanilla JS / шаблон
  const scriptInjectMarker = '</body>';
  const runtimePatch = `
<script>
// === АВТОМАТИЧЕСКИЙ ПАТЧ ТОЛЩИНОМЕРА (RD-700PRO) ===
(function() {
  window.gaugeMeasured = false;
  window.gaugeDisplayValue = null;
  window.gaugeStatusText = "ПРИЖМИТЕ ДАТЧИК";

  // Перехват открытия замера детали для сброса показаний
  document.addEventListener('click', function(e) {
    const partTarget = e.target.closest('[data-part], .body-part, svg path, [onclick*="part"], [onclick*="Part"]');
    if (partTarget && !e.target.closest('.gauge-modal, #gaugeModal')) {
      window.gaugeMeasured = false;
      window.gaugeDisplayValue = null;
      window.gaugeStatusText = "ПРИЖМИТЕ ДАТЧИК";
      updateGaugeDisplayUI();
    }
  }, true);

  function updateGaugeDisplayUI() {
    const displayEl = document.querySelector('.gauge-value, [class*="text-4xl"][class*="font-mono"]');
    const statusEl = document.querySelector('.gauge-status, [class*="text-xs"][class*="font-semibold"]');
    const btnEl = document.querySelector('button:has-text("ПОКАЗАНИЯ"), [onclick*="measure"], [onclick*="Gauge"], [onclick*="probe"]');
    
    if (displayEl && !window.gaugeMeasured) {
      displayEl.innerHTML = '<span style="color:#64748b;letter-spacing:0.2em;animation:pulse 1.5s infinite">---</span>';
    }
    if (statusEl && !window.gaugeMeasured) {
      statusEl.textContent = window.gaugeStatusText || 'ПРИЖМИТЕ ДАТЧИК';
      statusEl.style.color = '#94a3b8';
    }
  }

  // Перехватчик кнопки замера
  window.handleRealisticGaugeProbe = function(isHit, realThickness, onPartVerified) {
    window.gaugeMeasured = true;
    const car = window.currentCar || (window.state && window.state.currentCar);
    
    if (isHit) {
      window.gaugeDisplayValue = realThickness;
      window.gaugeStatusText = realThickness > 350 ? "ШПАТЛЁВКА" : (realThickness > 160 ? "ВТОРИЧНЫЙ ОКРАС" : "ЗАВОДСКОЙ СЛОЙ");
      if (window.sfx && sfx.playGauge) sfx.playGauge(realThickness > 350);
      if (car) car.consecutiveMisses = 0;
      if (typeof onPartVerified === 'function') onPartVerified(realThickness);
    } else {
      if (window.sfx && sfx.playBuzzer) sfx.playBuzzer();
      if (car) {
        car.consecutiveMisses = (car.consecutiveMisses || 0) + 1;
        if (car.consecutiveMisses >= 2 && car.patience > 1) {
          car.patience -= 1;
          if (window.showToast) window.showToast("Продавец: «Не умеешь прибором пользоваться — не тыкай, лак поцарапаешь!»", "warning");
        }
      }
      if (Math.random() < 0.5) {
        window.gaugeDisplayValue = "Err";
        window.gaugeStatusText = "ПЕРЕКОС ДАТЧИКА (ПЕРЕМЕРЬТЕ)";
      } else {
        const fakeVal = Math.round(520 + Math.random() * 260);
        window.gaugeDisplayValue = fakeVal;
        window.gaugeStatusText = "НЕПЛОТНО (ПЕРЕМЕРЬТЕ)";
      }
    }
    updateGaugeDisplayUI();
  };

  // Регулярная проверка модалки
  setInterval(function() {
    const modal = document.querySelector('.gauge-modal, #gaugeModal, [class*="RD-700PRO"]');
    if (modal && !window.gaugeMeasured) {
      updateGaugeDisplayUI();
    }
  }, 100);
})();
</script>
</body>`;

  content = content.replace(scriptInjectMarker, runtimePatch);
  patched = true;
  console.log('✅ Внедрен автономный скрипт-перехватчик толщиномера перед закрывающим тегом </body>.');
}

// 3. Сохраняем пропатченный файл
fs.writeFileSync(targetFile, content, 'utf8');
console.log('🎉 index.html успешно обновлён!');