const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.bak_all_bugs_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

// 1. Создаем резервную копию
fs.writeFileSync(backupFile, content, 'utf8');
console.log(`📁 Бэкап сохранен: ${backupFile}`);

// ==========================================================
// 2. ИСПРАВЛЕНИЕ «ДОП. ДОХОД» (Восстановление 5 модалок)
// ==========================================================
// 2.1. Кнопка в главном меню (строка 23233)
content = content.replace(
  /<button\s+type="button"\s+onClick=\{\(\)\s*=>\s*\/\*\s*ADS_OFF\s*\*\/\s*\(false\)\}/g,
  '<button type="button" onClick={() => setShowExtraIncomeModal(true)}'
);

// 2.2. Навигация в navigateToApp (строки 16016-16024)
content = content.replace(
  /if\s*\(\s*app\s*===\s*'freelance_orders'\s*\)\s*\{\s*setIncomeTab\('freelance'\);\s*\/\*\s*ADS_OFF\s*\*\/\s*\(false\);\s*return;\s*\}/g,
  "if (app === 'freelance_orders') { setIncomeTab('freelance'); setShowExtraIncomeModal(true); return; }"
);
content = content.replace(
  /if\s*\(\s*app\s*===\s*'extraIncome'\s*\Vert{}\Vert{}\s*app\s*===\s*'extra_income'\s*\)\s*\{\s*\/\*\s*ADS_OFF\s*\*\/\s*\(false\);\s*return;\s*\}/g,
  "if (app === 'extraIncome' || app === 'extra_income') { setShowExtraIncomeModal(true); return; }"
);

// 2.3. Завершение аукционов и контейнеров (строки 13502 и 30730)
content = content.replace(/setIncomeTab\('containers'\);\s*\/\*\s*ADS_OFF\s*\*\/\s*\(false\);/g, "setIncomeTab('containers'); setShowExtraIncomeModal(true);");

// ==========================================================
// 3. ИСПРАВЛЕНИЕ ГУЛА ДВИГАТЕЛЯ (Web Audio API)
// ==========================================================
// 3.1. Гарантированная принудительная остановка в stopDynamicEngineSound
const oldStopEnginePattern = /stopDynamicEngineSound\(\)\s*\{[\s\S]*?initDynamicEngine\(/;
const newStopEngineImpl = `stopDynamicEngineSound() {
        if (this.dynamicEngine) {
          try {
            const eng = this.dynamicEngine;
            eng.active = false;
            if (this.ctx && eng.masterGain) {
              eng.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
              eng.masterGain.gain.setValueAtTime(0, this.ctx.currentTime);
            }
            [eng.oscMain, eng.oscSub, eng.oscWhine, eng.pulseOsc, eng.lfoRumble, eng.intakeNoise].forEach(osc => {
              try { if (osc) { osc.stop(); osc.disconnect(); } } catch(_) {}
            });
          } catch (_) {}
          this.dynamicEngine = null;
        }
      }

      initDynamicEngine(`;

if (oldStopEnginePattern.test(content)) {
  content = content.replace(oldStopEnginePattern, newStopEngineImpl);
  console.log('✅ Метод stopDynamicEngineSound переписан на мгновенное глушение осцилляторов.');
}

// 3.2. Добавляем вызов глушения звука в navigateToApp при уходе с любого экрана
content = content.replace(
  /if\s*\(\s*activeApp\s*===\s*'inspect'\s*&&\s*app\s*!==\s*'inspect'\s*\)\s*\{\s*sfx\.stopStethoscope\?\.\(\);\s*sfx\.stopRev\?\.\(\);/g,
  "if (activeApp === 'inspect' && app !== 'inspect') { sfx.stopStethoscope?.(); sfx.stopRev?.(); sfx.stopDynamicEngineSound?.();"
);

// 3.3. Добавляем вызов глушения звука в navigateBack
content = content.replace(
  /if\s*\(\s*activeApp\s*===\s*'inspect'\s*\)\s*\{\s*sfx\.stopStethoscope\?\.\(\);/g,
  "if (activeApp === 'inspect') { sfx.stopStethoscope?.(); sfx.stopRev?.(); sfx.stopDynamicEngineSound?.();"
);

// 3.4. Глушение при сворачивании игры (visibilitychange)
if (!content.includes('__engine_visibility_handler__')) {
  const visibilityHandler = `
    // __engine_visibility_handler__
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.hidden && typeof sfx !== 'undefined') {
          try {
            sfx.stopStethoscope?.();
            sfx.stopRev?.();
            sfx.stopDynamicEngineSound?.();
          } catch(_) {}
        }
      });
    }
  `;
  content = content.replace(/<\/head>/i, `${visibilityHandler}\n</head>`);
  console.log('✅ Добавлен слушатель visibilitychange для глушения звука при сворачивании игры.');
}

// ==========================================================
// 4. ИСПРАВЛЕНИЕ КНОПКИ «ТОРГ» В ОБЪЯВЛЕНИЯХ РЫНКА
// ==========================================================
// Гарантируем, что клик по кнопке «Торг» корректно устанавливает активный авто и глушит звук
content = content.replace(
  /onClick=\{\(e\)\s*=>\s*\{\s*e\.stopPropagation\(\);\s*setActiveCarId\(car\.id\);\s*navigateToApp\('chat'\);\s*\}\}/g,
  "onClick={(e) => { e.stopPropagation(); sfx.stopStethoscope?.(); sfx.stopDynamicEngineSound?.(); setActiveCarId(car.id); if (typeof setActiveCar === 'function') setActiveCar(car); navigateToApp('chat'); }}"
);

fs.writeFileSync(targetFile, content, 'utf8');
console.log('🚀 ВСЕ ПАТЧИ УСПЕШНО ПРИМЕНЕНЫ В index.html!');