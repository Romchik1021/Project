const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const indexPath = path.resolve('index.html');
let html = fs.readFileSync(indexPath, 'utf8');

// Сохраняем надежный бэкап в _backups/
fs.copyFileSync(indexPath, path.resolve('_backups/index.html.before_audio_physics_overhaul.html'));

// ========================================================
// 1. ОБНОВЛЕНИЕ SFX: stopDynamicEngineSound, initDynamicEngine, updateDynamicEngineSound, triggerOverrunPop
// ========================================================

const oldSfxStart = '      // Остановка непрерывного звука ДВС\r\n      stopDynamicEngineSound() {';
const oldSfxStartLF = '      // Остановка непрерывного звука ДВС\n      stopDynamicEngineSound() {';

// Ищем старый блок до triggerDefectSound
const endMarker = '      triggerDefectSound(t, rpm, throttle, fault, nodeKey) {';

const idxStart = html.includes(oldSfxStart) ? html.indexOf(oldSfxStart) : html.indexOf(oldSfxStartLF);
const idxEnd = html.indexOf(endMarker);

if (idxStart === -1 || idxEnd === -1) {
  console.error('SFX markers not found! Start:', idxStart, 'End:', idxEnd);
  process.exit(1);
}

const isCRLF = html.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

const newSfxMethods = [
  '      // Остановка непрерывного звука ДВС',
  '      stopDynamicEngineSound() {',
  '        if (this.dynamicEngine && this.dynamicEngine.active && this.ctx) {',
  '          try {',
  '            const t = this.ctx.currentTime;',
  '            if (this.dynamicEngine.masterGain) {',
  '              this.dynamicEngine.masterGain.gain.cancelScheduledValues(t);',
  '              this.dynamicEngine.masterGain.gain.linearRampToValueAtTime(0.0001, t + 0.1);',
  '            }',
  '            const eng = this.dynamicEngine;',
  '            setTimeout(() => {',
  '              try {',
  '                if (eng.oscMain) { eng.oscMain.stop(); eng.oscMain.disconnect(); }',
  '                if (eng.oscSub) { eng.oscSub.stop(); eng.oscSub.disconnect(); }',
  '                if (eng.oscWhine) { eng.oscWhine.stop(); eng.oscWhine.disconnect(); }',
  '                if (eng.pulseOsc) { eng.pulseOsc.stop(); eng.pulseOsc.disconnect(); }',
  '                if (eng.intakeNoise) { eng.intakeNoise.stop(); eng.intakeNoise.disconnect(); }',
  '              } catch (e) { }',
  '              eng.active = false;',
  '            }, 120);',
  '          } catch (e) { }',
  '        }',
  '      },',
  '',
  '      initDynamicEngine() {',
  '        if (!this.enabled) return;',
  '        this.init();',
  '        if (!this.ctx || this.ctx.state === ' + "'suspended'" + ') return;',
  '        if (this.dynamicEngine && this.dynamicEngine.active) return;',
  '',
  '        try {',
  '          const t = this.ctx.currentTime;',
  '          const master = this.ctx.createGain();',
  '          master.gain.setValueAtTime(0.001, t);',
  '          master.gain.linearRampToValueAtTime(0.14 * this.volume, t + 0.08);',
  '          master.connect(this.ctx.destination);',
  '',
  '          // ── СЛОЙ А: Пульсация цилиндров и сгорание смеси (Combustion Core) ──',
  '          // 4-тактный 4-цилиндровый ДВС: фундаментальная частота вспышек f0 = RPM / 30',
  '          const f0 = 850 / 30; // ~28.33 Гц при 850 RPM',
  '          const oscMain = this.ctx.createOscillator();',
  '          const oscSub = this.ctx.createOscillator();',
  '',
  '          oscMain.type = ' + "'triangle'" + '; // Основной такт сгорания (без резких пил)',
  '          oscSub.type = ' + "'sine'" + ';      // Басовая подушка картера (половинная частота)',
  '',
  '          oscMain.frequency.setValueAtTime(f0, t);',
  '          oscSub.frequency.setValueAtTime(f0 * 0.5, t);',
  '',
  '          // Мягкий сатуратор WaveShaper: сглаживание верхов и «мясо» вспышек в блоке',
  '          const shaper = this.ctx.createWaveShaper();',
  '          shaper.curve = this.makeDistortionCurve(10);',
  '          shaper.oversample = ' + "'2x'" + ';',
  '',
  '          // Резонансный фильтр выхлопа и блока (на холостых глушит всё выше 140 Гц)',
  '          const exhaustFilter = this.ctx.createBiquadFilter();',
  '          exhaustFilter.type = ' + "'lowpass'" + ';',
  '          exhaustFilter.Q.setValueAtTime(1.9, t);',
  '          exhaustFilter.frequency.setValueAtTime(135, t);',
  '',
  '          // Акустический резонанс блока цилиндров и картера',
  '          const bodyRes = this.ctx.createBiquadFilter();',
  '          bodyRes.type = ' + "'peaking'" + ';',
  '          bodyRes.frequency.setValueAtTime(140, t);',
  '          bodyRes.Q.setValueAtTime(1.2, t);',
  '          bodyRes.gain.setValueAtTime(3.5, t);',
  '',
  '          // Живой пульс тактов сгорания (модуляция дыхания ДВС)',
  '          const pulseAmp = this.ctx.createGain();',
  '          pulseAmp.gain.setValueAtTime(0.75, t);',
  '          const pulseOsc = this.ctx.createOscillator();',
  '          pulseOsc.type = ' + "'sine'" + ';',
  '          pulseOsc.frequency.setValueAtTime(f0 * 0.5, t);',
  '          const pulseDepth = this.ctx.createGain();',
  '          pulseDepth.gain.setValueAtTime(0.35, t);',
  '          pulseOsc.connect(pulseDepth);',
  '          pulseDepth.connect(pulseAmp.gain);',
  '',
  '          oscMain.connect(shaper);',
  '          shaper.connect(exhaustFilter);',
  '          oscSub.connect(exhaustFilter);',
  '          exhaustFilter.connect(bodyRes);',
  '          bodyRes.connect(pulseAmp);',
  '          pulseAmp.connect(master);',
  '',
  '          // ── СЛОЙ Б: Впускной резонанс дросселя (Intake Induction Roar) ──',
  '          const intakeFilter = this.ctx.createBiquadFilter();',
  '          intakeFilter.type = ' + "'bandpass'" + ';',
  '          intakeFilter.Q.setValueAtTime(2.5, t);',
  '          intakeFilter.frequency.setValueAtTime(350, t);',
  '',
  '          const intakeGain = this.ctx.createGain();',
  '          intakeGain.gain.setValueAtTime(0.001, t); // Беззвучен при закрытом дросселе',
  '',
  '          const noiseBuf = this.getNoiseBuffer();',
  '          let intakeNoise = null;',
  '          if (noiseBuf) {',
  '            intakeNoise = this.ctx.createBufferSource();',
  '            intakeNoise.buffer = noiseBuf;',
  '            intakeNoise.loop = true;',
  '            intakeNoise.connect(intakeFilter);',
  '            intakeFilter.connect(intakeGain);',
  '            intakeGain.connect(master);',
  '            intakeNoise.start(t);',
  '          }',
  '',
  '          // ── СЛОЙ В: Механика ГРМ и навесного оборудования (Mechanical Whine) ──',
  '          const oscWhine = this.ctx.createOscillator();',
  '          oscWhine.type = ' + "'sine'" + ';',
  '          const initWhineF = 300 + (850 / 6500) * 1600;',
  '          oscWhine.frequency.setValueAtTime(initWhineF, t);',
  '',
  '          const whineFilter = this.ctx.createBiquadFilter();',
  '          whineFilter.type = ' + "'lowpass'" + ';',
  '          whineFilter.frequency.setValueAtTime(2600, t);',
  '',
  '          const whineGain = this.ctx.createGain();',
  '          whineGain.gain.setValueAtTime(0.003 * this.volume, t);',
  '',
  '          oscWhine.connect(whineFilter);',
  '          whineFilter.connect(whineGain);',
  '          whineGain.connect(master);',
  '',
  '          oscMain.start(t);',
  '          oscSub.start(t);',
  '          pulseOsc.start(t);',
  '          oscWhine.start(t);',
  '',
  '          this.dynamicEngine = {',
  '            active: true,',
  '            masterGain: master,',
  '            oscMain,',
  '            oscSub,',
  '            oscWhine,',
  '            whineGain,',
  '            pulseOsc,',
  '            pulseDepth,',
  '            intakeNoise,',
  '            intakeFilter,',
  '            intakeGain,',
  '            exhaustFilter,',
  '            bodyRes,',
  '            lastRpm: 850,',
  '            wasThrottle: false,',
  '            overrunPopsRemaining: 0,',
  '            nextOverrunPopTime: 0,',
  '            lastCutTime: 0,',
  '            lastStrikeTime: 0',
  '          };',
  '        } catch (e) {',
  '          console.error("Error init dynamic engine:", e);',
  '        }',
  '      },',
  '',
  '      updateDynamicEngineSound(rpm, throttle, fault, nodeKey, isDefectSpot) {',
  '        if (!this.enabled) return;',
  '        this.init();',
  '        if (!this.ctx || this.ctx.state === ' + "'suspended'" + ') return;',
  '',
  '        if (!this.dynamicEngine || !this.dynamicEngine.active) {',
  '          this.initDynamicEngine();',
  '        }',
  '        if (!this.dynamicEngine || !this.dynamicEngine.active) return;',
  '',
  '        try {',
  '          const t = this.ctx.currentTime;',
  '          const eng = this.dynamicEngine;',
  '          const vol = this.volume;',
  '          const isThrottleActive = Boolean(throttle);',
  '',
  '          // 1. Слой А: Такт вспышек 4-тактного ДВС (f = RPM / 30)',
  '          const f = Math.max(25, rpm / 30);',
  '          const jitter = 1 + (Math.random() - 0.5) * (rpm < 1200 ? 0.024 : 0.008);',
  '          if (eng.oscMain) eng.oscMain.frequency.setTargetAtTime(f * jitter, t, 0.03);',
  '          if (eng.oscSub) eng.oscSub.frequency.setTargetAtTime(f * 0.5 * jitter, t, 0.03);',
  '          if (eng.pulseOsc) eng.pulseOsc.frequency.setTargetAtTime(f * 0.5, t, 0.03);',
  '          if (eng.pulseDepth) {',
  '            const depth = rpm < 1300 ? 0.36 : rpm < 3200 ? 0.20 : 0.08;',
  '            eng.pulseDepth.gain.setTargetAtTime(depth, t, 0.03);',
  '          }',
  '',
  '          // Резонансный фильтр выхлопа/блока:',
  '          // На холостых (850 RPM) глушит всё выше ~140 Гц («бу-бу-бу-бу»).',
  '          // При открытии дросселя плавно раскрывается, добавляя гармоники без пищащего скрежета.',
  '          if (eng.exhaustFilter) {',
  '            const idleCut = 135;',
  '            const rpmSweep = (rpm / 6500) * 850;',
  '            const throttleBoost = isThrottleActive ? 320 + (rpm / 6500) * 380 : 0;',
  '            const filterFreq = idleCut + rpmSweep + throttleBoost;',
  '            eng.exhaustFilter.frequency.setTargetAtTime(filterFreq, t, 0.03);',
  '          }',
  '',
  '          // 2. Слой Б: Впускной резонанс дросселя (Intake Induction Roar)',
  '          if (eng.intakeGain && eng.intakeFilter) {',
  '            if (isThrottleActive) {',
  '              const intakeF = 350 + (rpm / 6500) * 850;',
  '              eng.intakeFilter.frequency.setTargetAtTime(intakeF, t, 0.03);',
  '              const intakeAmp = (0.16 + (rpm / 6500) * 0.12) * vol;',
  '              eng.intakeGain.gain.setTargetAtTime(intakeAmp, t, 0.03);',
  '            } else {',
  '              eng.intakeFilter.frequency.setTargetAtTime(350, t, 0.03);',
  '              eng.intakeGain.gain.setTargetAtTime(0.001, t, 0.03);',
  '            }',
  '          }',
  '',
  '          // 3. Слой В: Механика ГРМ и навесного оборудования',
  '          if (eng.oscWhine && eng.whineGain) {',
  '            const whineF = 300 + (rpm / 6500) * 1600;',
  '            eng.oscWhine.frequency.setTargetAtTime(whineF, t, 0.03);',
  '            const whineAmp = (0.005 + (rpm / 6500) * 0.025) * vol;',
  '            eng.whineGain.gain.setTargetAtTime(whineAmp, t, 0.03);',
  '          }',
  '',
  '          // 4. Слой Г: Отсечка (Redline Hard Cut на 6200+ RPM)',
  '          let cutGate = 1.0;',
  '          if (rpm >= 6200 && isThrottleActive) {',
  '            const phase = Math.sin(t * 2 * Math.PI * 14);',
  '            cutGate = phase > 0.15 ? 1.0 : 0.15;',
  '            if (phase < -0.6 && (t - (eng.lastCutTime || 0) > 0.07)) {',
  '              eng.lastCutTime = t;',
  '              this.triggerOverrunPop(rpm, 0.7);',
  '            }',
  '          }',
  '',
  '          if (eng.masterGain) {',
  '            const baseGain = (0.10 + (rpm / 6500) * 0.15 + (isThrottleActive ? 0.07 : 0)) * vol * cutGate;',
  '            eng.masterGain.gain.setTargetAtTime(baseGain, t, 0.03);',
  '          }',
  '',
  '          // 5. Отстрелы несгоревшей смеси (Overrun Crackle / «Попкорн») при резком сбросе газа с 3500+ RPM',
  '          if (eng.wasThrottle && !isThrottleActive && rpm > 3500) {',
  '            eng.overrunPopsRemaining = Math.floor(Math.random() * 3) + 2; // 2-4 хлопка',
  '            eng.nextOverrunPopTime = t + 0.07 + Math.random() * 0.04;',
  '          }',
  '',
  '          if (eng.overrunPopsRemaining > 0 && t >= eng.nextOverrunPopTime) {',
  '            this.triggerOverrunPop(rpm);',
  '            eng.overrunPopsRemaining--;',
  '            eng.nextOverrunPopTime = t + 0.11 + Math.random() * 0.12;',
  '          }',
  '',
  '          eng.wasThrottle = isThrottleActive;',
  '          eng.lastRpm = rpm;',
  '',
  '          // 6. Реалистичные дефекты ДВС при прижатом стетоскопе',
  '          if (isDefectSpot && fault && fault !== ' + "'normal'" + ') {',
  '            this.triggerDefectSound(t, rpm, throttle, fault, nodeKey);',
  '          }',
  '        } catch (e) { }',
  '      },',
  '',
  '      triggerOverrunPop(rpm, scale = 1.0) {',
  '        if (!this.ctx || !this.enabled) return;',
  '        try {',
  '          const t = this.ctx.currentTime;',
  '          // 1. Глухой низкочастотный хлопок в выпускном тракте',
  '          const popOsc = this.ctx.createOscillator();',
  '          const popGain = this.ctx.createGain();',
  '          popOsc.type = ' + "'triangle'" + ';',
  '          popOsc.frequency.setValueAtTime(68 + Math.random() * 22, t);',
  '          popOsc.frequency.exponentialRampToValueAtTime(26, t + 0.06);',
  '',
  '          const pVol = (0.13 + (rpm / 6500) * 0.12) * this.volume * scale;',
  '          popGain.gain.setValueAtTime(pVol, t);',
  '          popGain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);',
  '',
  '          popOsc.connect(popGain);',
  '          popGain.connect(this.ctx.destination);',
  '          popOsc.start(t);',
  '          popOsc.stop(t + 0.08);',
  '',
  '          // 2. Хлопковый воздушный импульс выхлопа',
  '          const noiseBuf = this.getNoiseBuffer();',
  '          if (noiseBuf) {',
  '            const nSource = this.ctx.createBufferSource();',
  '            nSource.buffer = noiseBuf;',
  '            const nFilter = this.ctx.createBiquadFilter();',
  '            nFilter.type = ' + "'bandpass'" + ';',
  '            nFilter.frequency.setValueAtTime(160 + Math.random() * 60, t);',
  '            nFilter.Q.setValueAtTime(1.8, t);',
  '            const nGain = this.ctx.createGain();',
  '            nGain.gain.setValueAtTime(pVol * 0.5, t);',
  '            nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);',
  '',
  '            nSource.connect(nFilter);',
  '            nFilter.connect(nGain);',
  '            nGain.connect(this.ctx.destination);',
  '            nSource.start(t);',
  '            nSource.stop(t + 0.065);',
  '          }',
  '        } catch (e) { }',
  '      },'
].join(eol) + eol + eol;

html = html.slice(0, idxStart) + newSfxMethods + html.slice(idxEnd);

// ========================================================
// 2. ОБНОВЛЕНИЕ playRevSound: убираем sawtooth, ставим triangle + sine
// ========================================================
const oldSawtooth1 = "            oscPrimary.type = 'sawtooth';\r\n            oscSub.type = 'triangle';\r\n            oscDetune.type = 'sawtooth';";
const oldSawtooth1LF = "            oscPrimary.type = 'sawtooth';\n            oscSub.type = 'triangle';\n            oscDetune.type = 'sawtooth';";
const newTriangleHarmonics = "            oscPrimary.type = 'triangle';\n            oscSub.type = 'sine';\n            oscDetune.type = 'triangle';".replace(/\n/g, eol);

if (html.includes(oldSawtooth1)) {
  html = html.replace(oldSawtooth1, newTriangleHarmonics);
} else if (html.includes(oldSawtooth1LF)) {
  html = html.replace(oldSawtooth1LF, newTriangleHarmonics);
}

// ========================================================
// 3. ДОБАВЛЕНИЕ pedalPressTimeRef В ДЕКЛАРАЦИИ
// ========================================================
const oldRefs = "      const engineRpmRef = useRef(850);\r\n      const isPedalActiveRef = useRef(false);";
const oldRefsLF = "      const engineRpmRef = useRef(850);\n      const isPedalActiveRef = useRef(false);";
const newRefs = "      const engineRpmRef = useRef(850);\n      const isPedalActiveRef = useRef(false);\n      const pedalPressTimeRef = useRef(0);".replace(/\n/g, eol);

if (html.includes(oldRefs)) {
  html = html.replace(oldRefs, newRefs);
} else if (html.includes(oldRefsLF)) {
  html = html.replace(oldRefsLF, newRefs);
}

// ========================================================
// 4. ОБНОВЛЕНИЕ updateEngineLoop И handlePedalDown
// ========================================================
const oldLoopBlock = `        let r = engineRpmRef.current;
        const isDown = isPedalActiveRef.current;

        if (isDown) {
          // Набор оборотов при зажатой педали: кривая динамического ускорения ДВС
          const accel = 3200 + (r < 3200 ? 1400 : 450);
          r += accel * dt;
          if (r >= 6400) {
            // Отсечка (Rev limiter flutter)
            r = 6320 + (Math.random() * 160 - 80);
          }
        } else {
          // Плавный спуск оборотов (инерция маховика): сначала падает быстрее, к холостым торможение замедляется
          const decel = (r - 850) * 3.4 + 320;
          r -= decel * dt;
          if (r <= 850) {
            r = 850;
          }
        }`;

const newLoopBlock = `        let r = engineRpmRef.current;
        const isDown = isPedalActiveRef.current;

        if (isDown) {
          const pressElapsed = (now - (pedalPressTimeRef.current || now)) / 1000;
          // 1. Вакуумный «вдох» дросселя (захлёб воздуха за первые 40–60 мс)
          if (pressElapsed < 0.055 && r <= 950) {
            r = Math.max(835, r - 100 * dt);
          } else {
            // 2. Набор оборотов по параболической кривой (на низких тяжелее, после 3000 взлетает)
            const norm = Math.max(0, Math.min(1, (r - 850) / (6400 - 850)));
            const accel = 4500 + Math.pow(norm, 1.35) * 3800;
            r += accel * dt;
          }
          if (r >= 6400) {
            // 3. Отсечка (Hard Cut flutter): частый прерыватель 6260-6400 RPM
            r = 6270 + (Math.random() * 240 - 120);
          }
        } else {
          // 4. Замедление с инерцией маховика: падение в ~2 раза плавнее раскрутки (1.8-2.0 сек)
          const decel = (r - 850) * 1.75 + 460;
          r -= decel * dt;
          if (r <= 850) {
            r = 850;
          }
        }`;

const oldLoopNorm = oldLoopBlock.replace(/\r?\n/g, '\n');
const newLoopNorm = newLoopBlock.replace(/\r?\n/g, eol);
const htmlNorm = html.replace(/\r?\n/g, '\n');

if (htmlNorm.includes(oldLoopNorm)) {
  const isCR = html.includes('\r\n');
  const searchPattern = isCR ? oldLoopNorm.replace(/\n/g, '\r\n') : oldLoopNorm;
  html = html.replace(searchPattern, newLoopNorm);
  console.log('✔ updateEngineLoop physics updated');
} else {
  console.error('⚠ updateEngineLoop block not found');
}

// Устанавливаем pedalPressTimeRef при handlePedalDown
const oldPedalDown = '          isPedalActiveRef.current = true;\r\n          setIsPedalActive(true);';
const oldPedalDownLF = '          isPedalActiveRef.current = true;\n          setIsPedalActive(true);';
const newPedalDown = '          isPedalActiveRef.current = true;\n          pedalPressTimeRef.current = performance.now();\n          setIsPedalActive(true);'.replace(/\n/g, eol);

if (html.includes(oldPedalDown)) {
  html = html.replace(oldPedalDown, newPedalDown);
} else if (html.includes(oldPedalDownLF)) {
  html = html.replace(oldPedalDownLF, newPedalDown);
}

fs.writeFileSync(indexPath, html, 'utf8');
console.log('✅ index.html успешно обновлен новой акустикой и физикой ДВС!');
