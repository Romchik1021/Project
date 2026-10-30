const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_dynamic_engine_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

function replaceMethodExact(source, methodSignatureRegex, newMethodCode) {
  const match = source.match(methodSignatureRegex);
  if (!match) return null;
  const startIdx = match.index;
  const openBraceIdx = source.indexOf('{', startIdx);
  if (openBraceIdx === -1) return null;

  let depth = 1;
  let i = openBraceIdx + 1;
  while (i < source.length && depth > 0) {
    if (source[i] === '{') depth++;
    else if (source[i] === '}') depth--;
    i++;
  }
  if (depth !== 0) return null;

  return source.slice(0, startIdx) + newMethodCode + source.slice(i);
}

console.log('🔧 Внедрение физической акустики ДВС (ХХ 1411 RPM + Отсечка 6360 RPM)...');

const newDynamicEngineMethod = `updateDynamicEngineSound(rpm, throttle, fault, nodeKey, isDefectSpot) {
    if (!this.ctx || !this.dynamicEngine || !this.dynamicEngine.active) return;
    const ctx = this.ctx;
    const t = ctx.currentTime;
    const eng = this.dynamicEngine;
    const safeRpm = Math.max(700, Math.min(rpm || 850, 7500));
    const isRedline = safeRpm >= 6000;

    // 1. Физическая фундаментальная частота вспышек ДВС (4 цилиндра, 4 такта)
    // 850 RPM -> 28 Гц; 1411 RPM -> 47 Гц; 6360 RPM -> 212 Гц
    let fundamental = (safeRpm / 60) * 2;

    // В отсечке обороты микроскопически скачут (эффект биения отсечки)
    if (isRedline) {
      fundamental += (Math.random() * 8 - 4);
    }

    if (eng.oscMain) {
      eng.oscMain.frequency.setTargetAtTime(fundamental, t, 0.025);
    }
    if (eng.oscSub) {
      eng.oscSub.frequency.setTargetAtTime(fundamental * 0.5, t, 0.025);
    }

    // 2. Механический вой ремней, роликов и ГРМ (от 350 Гц на ХХ до 2200 Гц в отсечке)
    if (eng.oscHarmonic) {
      const whineFreq = 280 + (safeRpm / 6500) * 1900;
      eng.oscHarmonic.frequency.setTargetAtTime(whineFreq, t, 0.03);
      if (eng.harmonicGain) {
        const whineVol = 0.03 + (safeRpm / 6500) * 0.22 * (throttle ? 1.3 : 0.8);
        eng.harmonicGain.gain.setTargetAtTime(whineVol, t, 0.03);
      }
    }

    // 3. Воздушный поток дросселя и масляный шелест
    if (eng.intakeFilter && eng.intakeGain) {
      const airFreq = 340 + (safeRpm / 6500) * 2100;
      eng.intakeFilter.frequency.setTargetAtTime(airFreq, t, 0.03);
      const airVol = 0.05 + (throttle ? 0.35 : 0.08) * (safeRpm / 5500);
      eng.intakeGain.gain.setTargetAtTime(airVol, t, 0.03);
    }

    // 4. ЭФФЕКТ ОТСЕЧКИ (Redline Bounce на 6000+ RPM)
    // ЭБУ прерывает искру/топливо 14 раз в секунду ("тра-та-та-та")
    if (eng.masterGain) {
      if (isRedline && throttle) {
        // Пульсация громкости отсечки
        const cutPhase = Math.sin(t * 88); // ~14 Гц пульсация
        const targetVol = cutPhase > 0.1 ? 0.55 : 0.18;
        eng.masterGain.gain.setTargetAtTime(targetVol, t, 0.015);
      } else {
        const normalVol = 0.35 + (safeRpm / 6500) * 0.25;
        eng.masterGain.gain.setTargetAtTime(normalVol, t, 0.04);
      }
    }

    // 5. Обработка дефектов узла
    if (isDefectSpot && fault && fault !== 'normal') {
      if (typeof this.triggerDefectSound === 'function') {
        this.triggerDefectSound(t, safeRpm, throttle, fault, nodeKey);
      }
    }
  }`;

const updated = replaceMethodExact(
  content,
  /updateDynamicEngineSound\s*\([^)]*\)\s*\{/,
  newDynamicEngineMethod
);

if (updated) {
  fs.writeFileSync(backupFile, content, 'utf8');
  fs.writeFileSync(targetFile, updated, 'utf8');
  console.log('✅ УСПЕШНО: updateDynamicEngineSound полностью обновлён под физику 1400–6400 RPM!');
  console.log(`📁 Бэкап сохранён: ${backupFile}`);
} else {
  console.error('❌ Ошибка: метод updateDynamicEngineSound не найден даже точным парсером.');
}