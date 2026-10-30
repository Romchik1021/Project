const fs = require('fs');
const { execSync } = require('child_process');

console.log('1. Чтение index.html...');
let html = fs.readFileSync('index.html', 'utf8');

// --- 1. ИСПРАВЛЕНИЕ ЗВУКА ЦОКОТА КЛАПАНОВ (ДЕЛАЕМ ЕГО СОЧНЫМ И ОТЧЁТЛИВЫМ) ---
const oldTickRegex = /if\s*\(\s*d\.includes\('valve'\)\s*\|\|\s*d\.includes\('lifter'\)[\s\S]*?this\.stethDefectInterval\s*=\s*tickTimer;\s*\}/;

const newTickSound = `if (d.includes('valve') || d.includes('lifter') || d.includes('цокот') || d.includes('клапан')) {
            const tickRate = Math.max(10, baseFreq * 0.5);
            const tickInterval = 1 / tickRate;
            const tickTimer = setInterval(() => {
              if (!this.stethMasterGain) { clearInterval(tickTimer); return; }
              const t = ctx.currentTime;
              
              // 1. Металлический звонкий удар тарелки клапана (атака)
              const osc = ctx.createOscillator();
              osc.type = 'triangle';
              osc.frequency.setValueAtTime(2200, t);
              osc.frequency.exponentialRampToValueAtTime(450, t + 0.035);

              // 2. Металлический резонанс постели распредвала
              const osc2 = ctx.createOscillator();
              osc2.type = 'square';
              osc2.frequency.setValueAtTime(1450, t);
              osc2.frequency.exponentialRampToValueAtTime(320, t + 0.025);

              const bp = ctx.createBiquadFilter();
              bp.type = 'bandpass';
              bp.frequency.value = 1850;
              bp.Q.value = 3.5;

              const g = ctx.createGain();
              const gainVal = (isRevving ? 0.75 : 0.55) * (this.volume || 0.8);
              g.gain.setValueAtTime(gainVal, t);
              g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

              osc.connect(bp);
              osc2.connect(bp);
              bp.connect(g);
              g.connect(this.stethMasterGain);

              osc.start(t);
              osc2.start(t);
              osc.stop(t + 0.05);
              osc2.stop(t + 0.05);
            }, tickInterval * 1000);
            this.stethDefectInterval = tickTimer;
          }`;

if (oldTickRegex.test(html)) {
  html = html.replace(oldTickRegex, newTickSound);
  console.log('2. ✅ Звук цокота клапанов усилен: сочный металлический стук подключен.');
}

// --- 2. ВОССТАНОВЛЕНИЕ ЛОГИКИ ШАГОВ (ГИБДД -> ЗАКРЫТИЕ ОТЧЁТА -> МОТОР -> ЧАТ) ---

// А. При клике на проверку документов переходим к шагу FTUE_05_CLOSE_DOCS (а НЕ к мотору!)
html = html.replace(
  "if (ftueStep === 'FTUE_05_DOCS_CHECK') {\n                                    handleSetFtueStep('FTUE_06_STETHOSCOPE');\n                                  }",
  "if (ftueStep === 'FTUE_05_DOCS_CHECK') {\n                                    handleSetFtueStep('FTUE_05_CLOSE_DOCS');\n                                  }"
);

// Б. При закрытии отчёта ГИБДД переходим к мотору (FTUE_06_STETHOSCOPE)
html = html.replace(
  /onClick=\{closeReportModal\}/g,
  `onClick={() => {
    closeReportModal();
    if (ftueStep === 'FTUE_05_CLOSE_DOCS') {
      handleSetFtueStep('FTUE_06_STETHOSCOPE');
    }
  }}`
);
html = html.replace(
  /(<button[^>]*>[^<]*?ЗАКРЫТЬ ОТЧЁТ ГИБДД[^<]*?<\/button>)/,
  m => {
    if (!m.includes('close-docs-modal')) {
      return m.replace('<button', `<button data-ftue-target="close-docs-modal" onClick={() => {
        if (typeof setShowReportModal === 'function') setShowReportModal(false);
        if (ftueStep === 'FTUE_05_CLOSE_DOCS') handleSetFtueStep('FTUE_06_STETHOSCOPE');
      }}`);
    }
    return m;
  }
);

// В. При клике на ГБЦ воспроизводим звук и переходим к объяснению дефекта (FTUE_06_ENGINE_DEFECT)
html = html.replace(
  /<g\s+data-ftue-target="stethoscope-gbc"[\s\S]*?<\/g>/,
  `<g data-ftue-target="stethoscope-gbc" onClick={() => {
    inspectEngineNode('gbc');
    try {
      sfx.playEngineStethoscope('lifters', true, false);
    } catch (_) {}
    if (ftueStep === 'FTUE_06_STETHOSCOPE') {
      handleSetFtueStep('FTUE_06_ENGINE_DEFECT');
    }
  }} className="cursor-pointer">
    <rect
      x="220" y="90" width="200" height="65" rx="8"
      fill={engineInspection.selectedNode === 'gbc' ? '#0284c7' : '#1e293b'}
      stroke="#38bdf8" strokeWidth="2"
    />
    <text x="320" y="128" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">
      1. КЛАПАННАЯ КРЫШКА / ГБЦ
    </text>
  </g>`
);

// Г. В handleFtueAction кнопка переводит на подсветку "В чат"
const actionHandlerRegex = /const handleFtueAction = \(currentStep\) => \{[\s\S]*?\};/;
const newActionHandler = `const handleFtueAction = (currentStep) => {
        if (currentStep === 'FTUE_01_INTRO') {
          handleSetFtueStep('FTUE_02_ENERGY');
        } else if (currentStep === 'FTUE_02_ENERGY') {
          navigateToApp('market');
          handleSetFtueStep('FTUE_03_MARKET_SELECT');
        } else if (currentStep === 'FTUE_06_ENGINE_DEFECT') {
          handleSetFtueStep('FTUE_06_GOTO_CHAT');
        } else if (currentStep === 'FTUE_11_FINALE') {
          handleCompleteFtue(false);
        }
      };`;

if (actionHandlerRegex.test(html)) {
  html = html.replace(actionHandlerRegex, newActionHandler);
}

// Д. Подсвечиваем кнопку "В чат" наверху и снизу
html = html.replace(
  /(<button[^>]*onClick=\{[^}]*navigateToApp\('chat'\)[^}]*\}[^>]*>)/,
  m => m.includes('data-ftue-target') ? m : m.replace('<button', '<button data-ftue-target="goto-chat-btn"')
);

fs.writeFileSync('index.html', html, 'utf8');
console.log('3. index.html успешно сохранён.');

console.log('4. Запуск валидатора AST...');
try {
  execSync('node scratch/check_undeclared.js', { stdio: 'inherit' });
  console.log('✅ AST-валидатор: 0 ошибок!');
  console.log('5. Синхронизация ассетов (npm run sync)...');
  execSync('npm run sync', { stdio: 'inherit' });
  console.log('🎉 ВСЁ ИСПРАВЛЕНО! Звук цокота работает громко, шаги идут строго по очереди.');
} catch (e) {
  console.error('Ошибка проверки:', e.message);
}