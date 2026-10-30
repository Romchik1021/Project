const fs = require('fs');
const path = require('path');

const targetFile = path.resolve(__dirname, '../index.html');
const backupFile = path.resolve(__dirname, `../index.html.before_device_screens_${Date.now()}`);

if (!fs.existsSync(targetFile)) {
  console.error('❌ Ошибка: index.html не найден');
  process.exit(1);
}

let content = fs.readFileSync(targetFile, 'utf8');

if (content.includes('/* PATCH_DEVICE_SCREENS_APPLIED */')) {
  console.log('⚠ Патч экранов приборов уже применён.');
  process.exit(0);
}

const eol = content.includes('\r\n') ? '\r\n' : '\n';

// 1. СТИЛИ КОРПУСОВ И LCD-ЭКРАНОВ
const deviceStyles = `
<style id="diagnostic-device-skins">
  /* Корпус ETARI ET-555 */
  .etari-body {
    background: #1e1e20;
    border: 4px solid #d92323;
    box-shadow: inset 0 0 10px rgba(0,0,0,0.8), 0 12px 30px rgba(217,35,35,0.25);
    border-radius: 28px;
    position: relative;
  }
  .etari-sensor-tip {
    width: 26px;
    height: 14px;
    background: #c51c1c;
    border-radius: 4px 4px 0 0;
    margin: -14px auto 0 auto;
    border: 2px solid #500;
  }
  .etari-lcd {
    background: #8fa588;
    color: #121811;
    font-family: 'Courier New', monospace;
    box-shadow: inset 2px 2px 6px rgba(0,0,0,0.45);
    text-shadow: 1px 1px 0 rgba(255,255,255,0.2);
  }
  .etari-lcd.putty-alert {
    background: #c86a6a !important;
    color: #2b0808 !important;
  }
  .etari-lcd.second-paint {
    background: #bfb073 !important;
    color: #2b2608 !important;
  }
  .etari-btn {
    background: #c72525;
    color: #fff;
    border-radius: 6px;
    box-shadow: 0 3px 0 #7e1212;
    transition: transform 0.05s;
  }
  .etari-btn:active {
    transform: translateY(2px);
    box-shadow: 0 1px 0 #7e1212;
  }

  /* Планшет Launch X431 PROS */
  .launch-tablet {
    background: #14171c;
    border: 6px solid #232730;
    box-shadow: 0 0 0 3px #cf2222, 0 15px 40px rgba(0,0,0,0.8);
    border-radius: 20px;
    position: relative;
  }
  .launch-bumper-corner {
    position: absolute;
    width: 18px;
    height: 18px;
    background: #cf2222;
  }

  /* Смартфон ELM327 */
  .elm-phone {
    background: #0d1117;
    border: 3px solid #30363d;
    border-radius: 26px;
    box-shadow: 0 12px 32px rgba(0,0,0,0.7);
  }
</style>
`;

// Вставляем стили в head
content = content.replace('</head>', `${deviceStyles}${eol}</head>`);

// 2. ОБЕРТКА ДЛЯ ТОЛЩИНОМЕРА (ETARI ET-555)
// Находим модалку калибровки толщиномера и трансформируем в корпус прибора
content = content.replace(
  /(<div[^>]*>\s*<div[^>]*>\s*<div[^>]*>\s*<i[^>]*fa-ruler[^>]*><\/i>[\s\S]*?Калибровка толщиномера[\s\S]*?<\/div>)/i,
  (match) => {
    return `
      <div class="etari-sensor-tip"></div>
      <div class="flex items-center justify-between px-3 pt-2 pb-1 border-b border-neutral-800 text-[10px] tracking-wider text-neutral-400 font-bold uppercase">
        <span class="text-red-500 font-black">ETARI ET-555</span>
        <span class="bg-neutral-800 px-1.5 py-0.5 rounded text-[9px] text-neutral-300">Fe / NFe PRO</span>
      </div>
      <div class="p-3">
        <!-- ЖК-экран ETARI -->
        <div class="etari-lcd rounded-lg p-3 mb-3 border border-neutral-700/40">
          <div class="flex justify-between items-center text-[10px] font-bold tracking-widest border-b border-black/20 pb-1 mb-2">
            <span>AUTO [Fe]</span>
            <span class="animate-pulse">● READY</span>
            <span>BAT 98%</span>
          </div>
          <div class="flex items-baseline justify-center gap-2 my-1">
            <span class="text-4xl font-black font-mono tracking-tight leading-none">-- --</span>
            <span class="text-xs font-bold uppercase">мкм</span>
          </div>
          <div class="text-[9px] text-center opacity-75 font-mono">ETARI PRECISION DIGITAL SENSOR</div>
        </div>
      </div>
      ${match}
    `;
  }
);

// Стилизуем основной контейнер модалки толщиномера под etari-body
content = content.replace(
  /(className=['"][^'"]*max-w-md[^'"]*)(bg-neutral-900|bg-[#0f141c]|bg-slate-900)([^'"]*['"])/i,
  '$1etari-body$3'
);

// 3. ОБЕРТКА ДЛЯ ОКНА СКАНИРОВАНИЯ ЭБУ (LAUNCH / ELM / VAS)
// Ищем заголовок OBD-II: сравнение пробега по блокам
content = content.replace(
  /(<div[^>]*>\s*<i[^>]*fa-microchip[^>]*><\/i>[\s\S]*?OBD-II:\s*сравнение пробега по блокам[\s\S]*?<\/div>)/i,
  (match) => {
    return `
      <!-- Шапка мультимарочного сканера LAUNCH X-431 PROS -->
      <div class="bg-gradient-to-r from-red-700 to-red-600 text-white px-3 py-1.5 rounded-t-lg flex items-center justify-between text-xs font-bold mb-3 shadow">
        <div class="flex items-center gap-2">
          <span class="bg-white text-red-700 px-1.5 py-0.2 rounded font-black text-[10px]">LAUNCH</span>
          <span class="tracking-wide">X-431 PROS V5.0</span>
        </div>
        <div class="flex items-center gap-2 text-[10px] opacity-90">
          <span class="animate-pulse text-green-300">● CAN-FD OK</span>
          <span>12.4V</span>
        </div>
      </div>
      ${match}
    `;
  }
);

// Добавляем стиль корпуса планшета к модалке OBD
content = content.replace(
  /(className=['"][^'"]*max-w-md[^'"]*w-full[^'"]*)(bg-neutral-900|bg-[#0f141c]|bg-slate-900)([^'"]*['"])/i,
  '$1launch-tablet p-4$3'
);

// Метка применения патча
content = content.replace(
  '</head>',
  `  <!-- /* PATCH_DEVICE_SCREENS_APPLIED */ -->${eol}</head>`
);

fs.writeFileSync(backupFile, fs.readFileSync(targetFile, 'utf8'), 'utf8');
fs.writeFileSync(targetFile, content, 'utf8');

console.log('✅ ГОТОВО: Экраны приборов (ETARI ET-555 и Launch X431 PROS) успешно внедрены!');
console.log(`📁 Бэкап сохранён: ${backupFile}`);