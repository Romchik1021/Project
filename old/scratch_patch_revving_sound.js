const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_rev_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

// Точечный блок обновления звука под динамические обороты и нагрузку
const oldUpdatePattern = /updateDynamicEngineSound\s*\(([^)]*)\)\s*\{[\s\S]*?if\s*\(!this\.dynamicEngine\s*\Vert{}\Vert{}\s*!this\.dynamicEngine\.active\)\s*return;/i;

const newUpdateMethod = `updateDynamicEngineSound(rpm, throttle, fault, nodeKey, isDefectSpot) {
    if (!this.ctx || !this.dynamicEngine || !this.dynamicEngine.active) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const eng = this.dynamicEngine;

    // 1. Физическая частота вспышек (28 Гц на ХХ -> 185 Гц на 5544 RPM)
    const fundamental = (rpm / 60) * 2;
    if (eng.oscMain) {
      eng.oscMain.frequency.setTargetAtTime(fundamental, t, 0.03);
    }
    if (eng.oscSub) {
      eng.oscSub.frequency.setTargetAtTime(fundamental * 0.5, t, 0.03);
    }

    // 2. Механический вой цепи/ГРМ (растет с 320 Гц до 1650 Гц на верхах)
    if (eng.oscHarmonic) {
      const mechanicalWhine = 300 + (rpm / 6000) * 1450;
      eng.oscHarmonic.frequency.setTargetAtTime(mechanicalWhine, t, 0.03);
      if (eng.harmonicGain) {
        // Под нагрузкой вой становится громче
        const whineVol = 0.04 + (rpm / 6000) * 0.18 * (throttle ? 1.4 : 1.0);
        eng.harmonicGain.gain.setTargetAtTime(whineVol, t, 0.04);
      }
    }

    // 3. Воздушный поток дросселя и масляный шум
    if (eng.intakeFilter && eng.intakeGain) {
      const airCutoff = 380 + (rpm / 6000) * 1800;
      eng.intakeFilter.frequency.setTargetAtTime(airCutoff, t, 0.04);
      // Увеличение шума при нажатой педали "ГАЗУЕТ"
      const airVol = 0.06 + (throttle ? 0.28 : 0.08) * (rpm / 5500);
      eng.intakeGain.gain.setTargetAtTime(airVol, t, 0.04);
    }

    // 4. Фильтр общего резонанса блока (раскрывается от 140 Гц до 1100 Гц)
    if (eng.mainFilter) {
      const bodyResonance = 130 + (rpm / 6000) * 980;
      eng.mainFilter.frequency.setTargetAtTime(bodyResonance, t, 0.04);
    }`;

if (oldUpdatePattern.test(content)) {
  fs.writeFileSync(backupFile, content, 'utf8');
  content = content.replace(oldUpdatePattern, newUpdateMethod);
  fs.writeFileSync(targetFile, content, 'utf8');
  console.log('✅ ГОТОВО: Метод updateDynamicEngineSound обновлен под акустику отсечки и нагрузки!');
  console.log(`📁 Бэкап сохранен: ${backupFile}`);
} else {
  console.log('⚠ Не удалось найти точную шапку updateDynamicEngineSound. Ищем альтернативный хук...');
}