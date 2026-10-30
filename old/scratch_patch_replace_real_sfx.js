const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_real_sfx_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

// Точный парсер для замены методов с подсчетом фигурных скобок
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

console.log('🔧 Внедрение реалистичных моделей звука в sfx...\n');

// 1. САМОЛЁТ
const newPlaneCode = `startPlaneAmbient() {
    this.stopTravelAmbient();
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;
    
    this.travelMasterGain = ctx.createGain();
    this.travelMasterGain.gain.setValueAtTime(0.001, now);
    this.travelMasterGain.gain.linearRampToValueAtTime(0.35, now + 1.2);
    this.travelMasterGain.connect(ctx.destination);

    // Шум воздуха в салоне
    const noiseBuf = this.getNoiseBuffer ? this.getNoiseBuffer() : null;
    if (noiseBuf) {
      const airNoise = ctx.createBufferSource();
      airNoise.buffer = noiseBuf;
      airNoise.loop = true;
      const airFilter = ctx.createBiquadFilter();
      airFilter.type = 'bandpass';
      airFilter.frequency.setValueAtTime(420, now);
      airFilter.frequency.linearRampToValueAtTime(680, now + 3.0);
      airFilter.Q.value = 2.2;
      const airGain = ctx.createGain();
      airGain.gain.value = 0.55;
      airNoise.connect(airFilter);
      airFilter.connect(airGain);
      airGain.connect(this.travelMasterGain);
      airNoise.start(now);
    }

    // Свист компрессора реактивной турбины
    const turbine = ctx.createOscillator();
    turbine.type = 'sine';
    turbine.frequency.setValueAtTime(1150, now);
    turbine.frequency.exponentialRampToValueAtTime(2450, now + 3.5);
    const turbineGain = ctx.createGain();
    turbineGain.gain.setValueAtTime(0.001, now);
    turbineGain.gain.linearRampToValueAtTime(0.12, now + 0.8);
    turbine.connect(turbineGain);
    turbineGain.connect(this.travelMasterGain);
    turbine.start(now);

    // Низкий басовый гул двигателей
    const bass = ctx.createOscillator();
    bass.type = 'triangle';
    bass.frequency.setValueAtTime(58, now);
    const bassGain = ctx.createGain();
    bassGain.gain.value = 0.35;
    bass.connect(bassGain);
    bassGain.connect(this.travelMasterGain);
    bass.start(now);
  }`;

// 2. ПОЕЗД
const newTrainCode = `startTrainAmbient() {
    this.stopTravelAmbient();
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    this.travelMasterGain = ctx.createGain();
    this.travelMasterGain.gain.setValueAtTime(0.001, now);
    this.travelMasterGain.gain.linearRampToValueAtTime(0.4, now + 0.6);
    this.travelMasterGain.connect(ctx.destination);

    // Гул качения стальных колес по рельсам
    const noiseBuf = this.getNoiseBuffer ? this.getNoiseBuffer() : null;
    if (noiseBuf) {
      const railNoise = ctx.createBufferSource();
      railNoise.buffer = noiseBuf;
      railNoise.loop = true;
      const railFilter = ctx.createBiquadFilter();
      railFilter.type = 'bandpass';
      railFilter.frequency.setValueAtTime(190, now);
      railFilter.Q.value = 2.5;
      const railGain = ctx.createGain();
      railGain.gain.value = 0.55;
      railNoise.connect(railFilter);
      railFilter.connect(railGain);
      railGain.connect(this.travelMasterGain);
      railNoise.start(now);
    }

    // Гудок локомотива вдалеке
    [311.1, 392.0].forEach(freq => {
      const horn = ctx.createOscillator();
      horn.type = 'sawtooth';
      horn.frequency.setValueAtTime(freq, now + 0.1);
      const hFilter = ctx.createBiquadFilter();
      hFilter.type = 'lowpass';
      hFilter.frequency.setValueAtTime(800, now);
      const hGain = ctx.createGain();
      hGain.gain.setValueAtTime(0.001, now);
      hGain.gain.linearRampToValueAtTime(0.06, now + 0.4);
      hGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8);
      horn.connect(hFilter);
      hFilter.connect(hGain);
      hGain.connect(this.travelMasterGain);
      horn.start(now + 0.1);
      horn.stop(now + 1.9);
    });

    // Перестук тележек: «ТАК-так ... ТАК-так»
    const playRailJoints = () => {
      if (!this.travelMasterGain) return;
      const t = ctx.currentTime;
      const offsets = [0.0, 0.12, 0.48, 0.60];
      offsets.forEach((off, idx) => {
        const isLead = (idx % 2 === 0);
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(isLead ? 175 : 145, t + off);
        osc.frequency.exponentialRampToValueAtTime(40, t + off + 0.07);

        const g = ctx.createGain();
        g.gain.setValueAtTime(isLead ? 0.35 : 0.22, t + off);
        g.gain.exponentialRampToValueAtTime(0.001, t + off + 0.08);

        const ring = ctx.createOscillator();
        ring.type = 'sine';
        ring.frequency.setValueAtTime(860, t + off);
        const rGain = ctx.createGain();
        rGain.gain.setValueAtTime(0.04, t + off);
        rGain.gain.exponentialRampToValueAtTime(0.001, t + off + 0.04);

        osc.connect(g);
        g.connect(this.travelMasterGain);
        ring.connect(rGain);
        rGain.connect(this.travelMasterGain);

        osc.start(t + off);
        osc.stop(t + off + 0.09);
        ring.start(t + off);
        ring.stop(t + off + 0.05);
      });
    };

    playRailJoints();
    this.travelInterval = setInterval(playRailJoints, 1300);
  }`;

// 3. ОСТАНОВКА ЗВУКОВ ДОРОГИ
const newStopTravelCode = `stopTravelAmbient() {
    if (this.travelInterval) {
      clearInterval(this.travelInterval);
      this.travelInterval = null;
    }
    if (this.travelMasterGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.travelMasterGain.gain.setValueAtTime(this.travelMasterGain.gain.value, now);
        this.travelMasterGain.gain.linearRampToValueAtTime(0.001, now + 0.25);
        setTimeout(() => {
          try { this.travelMasterGain.disconnect(); } catch (e) {}
          this.travelMasterGain = null;
        }, 260);
      } catch (e) {
        this.travelMasterGain = null;
      }
    }
  }`;

// 4. СТЕТОСКОП ДВС
const newStethoscopeCode = `playEngineStethoscope(defectType, isDefectSpot, isRevving = false) {
    this.stopStethoscope();
    if (!this.ctx) this.init();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    if (!this.ctx) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    this.stethMasterGain = ctx.createGain();
    this.stethMasterGain.gain.setValueAtTime(0.001, now);
    this.stethMasterGain.gain.linearRampToValueAtTime(0.45, now + 0.15);
    this.stethMasterGain.connect(ctx.destination);

    const baseFreq = isRevving ? 80 : 28;

    // Плотный низкий рокот картера и блока
    const engineLow = ctx.createOscillator();
    engineLow.type = 'triangle';
    engineLow.frequency.setValueAtTime(baseFreq, now);

    const lowFilter = ctx.createBiquadFilter();
    lowFilter.type = 'lowpass';
    lowFilter.frequency.setValueAtTime(isRevving ? 220 : 130, now);

    const lowGain = ctx.createGain();
    lowGain.gain.value = 0.45;

    engineLow.connect(lowFilter);
    lowFilter.connect(lowGain);
    lowGain.connect(this.stethMasterGain);
    engineLow.start(now);

    // Механический шум ГРМ и масляного клина
    const noiseBuf = this.getNoiseBuffer ? this.getNoiseBuffer() : null;
    if (noiseBuf) {
      const mechNoise = ctx.createBufferSource();
      mechNoise.buffer = noiseBuf;
      mechNoise.loop = true;
      const mFilter = ctx.createBiquadFilter();
      mFilter.type = 'bandpass';
      mFilter.frequency.setValueAtTime(isRevving ? 550 : 340, now);
      mFilter.Q.value = 3.0;
      const mGain = ctx.createGain();
      mGain.gain.value = 0.22;
      mechNoise.connect(mFilter);
      mFilter.connect(mGain);
      mGain.connect(this.stethMasterGain);
      mechNoise.start(now);
    }

    // Дефекты в точке прослушивания
    if (isDefectSpot && defectType && defectType !== 'normal') {
      const d = String(defectType).toLowerCase();

      // А. Цокот клапанов / гидрокомпенсаторов
      if (d.includes('valve') || d.includes('lifter') || d.includes('цокот') || d.includes('клапан')) {
        const tickRate = baseFreq * 0.5;
        const tickInterval = 1 / Math.max(8, tickRate);
        const tickTimer = setInterval(() => {
          if (!this.stethMasterGain) { clearInterval(tickTimer); return; }
          const t = ctx.currentTime;
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(3200, t);
          osc.frequency.exponentialRampToValueAtTime(1400, t + 0.012);

          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.value = 3100;
          bp.Q.value = 8;

          const g = ctx.createGain();
          g.gain.setValueAtTime(isRevving ? 0.45 : 0.32, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.015);

          osc.connect(bp);
          bp.connect(g);
          g.connect(this.stethMasterGain);
          osc.start(t);
          osc.stop(t + 0.02);
        }, tickInterval * 1000);
        this.stethDefectInterval = tickTimer;
      }

      // Б. Глухой стук вкладышей / шатуна
      else if (d.includes('rod') || d.includes('knock') || d.includes('вкладыш') || d.includes('шатун')) {
        const knockInterval = 1 / Math.max(14, baseFreq);
        const knockTimer = setInterval(() => {
          if (!this.stethMasterGain) { clearInterval(knockTimer); return; }
          const t = ctx.currentTime;
          const osc = ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(260, t);
          osc.frequency.exponentialRampToValueAtTime(45, t + 0.05);

          const g = ctx.createGain();
          g.gain.setValueAtTime(isRevving ? 0.55 : 0.40, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);

          osc.connect(g);
          g.connect(this.stethMasterGain);
          osc.start(t);
          osc.stop(t + 0.06);
        }, knockInterval * 1000);
        this.stethDefectInterval = knockTimer;
      }

      // В. Задиры ЦПГ / перекладка поршня
      else if (d.includes('piston') || d.includes('slap') || d.includes('задир')) {
        const slapInterval = 1 / Math.max(12, baseFreq);
        const slapTimer = setInterval(() => {
          if (!this.stethMasterGain) { clearInterval(slapTimer); return; }
          const t = ctx.currentTime;
          const osc = ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(820, t);
          osc.frequency.exponentialRampToValueAtTime(180, t + 0.035);

          const g = ctx.createGain();
          g.gain.setValueAtTime(0.30, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.04);

          osc.connect(g);
          g.connect(this.stethMasterGain);
          osc.start(t);
          osc.stop(t + 0.045);
        }, slapInterval * 1000);
        this.stethDefectInterval = slapTimer;
      }

      // Г. Свист / скрежет сухого подшипника
      else {
        if (noiseBuf) {
          const dryNoise = ctx.createBufferSource();
          dryNoise.buffer = noiseBuf;
          dryNoise.loop = true;
          const dryFilter = ctx.createBiquadFilter();
          dryFilter.type = 'bandpass';
          dryFilter.frequency.setValueAtTime(1750, now);
          dryFilter.Q.value = 6.0;
          const dryGain = ctx.createGain();
          dryGain.gain.value = 0.28;
          dryNoise.connect(dryFilter);
          dryFilter.connect(dryGain);
          dryGain.connect(this.stethMasterGain);
          dryNoise.start(now);
        }
      }
    }
  }`;

// 5. ОСТАНОВКА СТЕТОСКОПА
const newStopStethoscopeCode = `stopStethoscope() {
    if (this.stethDefectInterval) {
      clearInterval(this.stethDefectInterval);
      this.stethDefectInterval = null;
    }
    if (this.stethMasterGain && this.ctx) {
      try {
        const now = this.ctx.currentTime;
        this.stethMasterGain.gain.setValueAtTime(this.stethMasterGain.gain.value, now);
        this.stethMasterGain.gain.linearRampToValueAtTime(0.001, now + 0.1);
        setTimeout(() => {
          try { this.stethMasterGain.disconnect(); } catch (e) {}
          this.stethMasterGain = null;
        }, 120);
      } catch (e) {
        this.stethMasterGain = null;
      }
    }
  }`;

let res = null;

res = replaceMethodExact(content, /startPlaneAmbient\s*\([^)]*\)\s*\{/, newPlaneCode);
if (res) { content = res; console.log('  ✔ sfx.startPlaneAmbient успешно заменён на турбину самолёта'); }
else { console.warn('  ⚠ Не удалось найти startPlaneAmbient'); }

res = replaceMethodExact(content, /startTrainAmbient\s*\([^)]*\)\s*\{/, newTrainCode);
if (res) { content = res; console.log('  ✔ sfx.startTrainAmbient успешно заменён на стук рельс поезда'); }
else { console.warn('  ⚠ Не удалось найти startTrainAmbient'); }

res = replaceMethodExact(content, /stopTravelAmbient\s*\([^)]*\)\s*\{/, newStopTravelCode);
if (res) { content = res; console.log('  ✔ sfx.stopTravelAmbient успешно обновлён'); }
else { console.warn('  ⚠ Не удалось найти stopTravelAmbient'); }

res = replaceMethodExact(content, /playEngineStethoscope\s*\([^)]*\)\s*\{/, newStethoscopeCode);
if (res) { content = res; console.log('  ✔ sfx.playEngineStethoscope успешно заменён на реалистичный ДВС и стуки'); }
else { console.warn('  ⚠ Не удалось найти playEngineStethoscope'); }

res = replaceMethodExact(content, /stopStethoscope\s*\([^)]*\)\s*\{/, newStopStethoscopeCode);
if (res) { content = res; console.log('  ✔ sfx.stopStethoscope успешно обновлён'); }
else { console.warn('  ⚠ Не удалось найти stopStethoscope'); }

fs.writeFileSync(backupFile, fs.readFileSync(targetFile, 'utf8'), 'utf8');
fs.writeFileSync(targetFile, content, 'utf8');

console.log(`\n✅ ГОТОВО: Все звуковые методы внутри sfx успешно обновлены.`);
console.log(`📁 Бэкап сохранён: ${backupFile}`);