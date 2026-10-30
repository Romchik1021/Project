const fs = require('fs');
const parser = require('@babel/parser');

let content = fs.readFileSync('index.html', 'utf8');

function replaceExactlyOnce(str, target, replacement, label) {
  const idx = str.indexOf(target);
  if (idx === -1) {
    throw new Error(`Target not found for: ${label}`);
  }
  const nextIdx = str.indexOf(target, idx + target.length);
  if (nextIdx !== -1) {
    throw new Error(`Target found multiple times for: ${label}`);
  }
  return str.replace(target, replacement);
}

// 1. evaluateLicensePlate
const target1 = `function evaluateLicensePlate(letters, digits, region) {
      const lArr = Array.isArray(letters) ? letters : [letters[0] || 'А', letters[1] || 'А', letters[2] || 'А'];`;

const repl1 = `function evaluateLicensePlate(letters, digits, region) {
      const lArr = Array.isArray(letters)
        ? letters
        : (typeof letters === 'string' && letters.length >= 3)
          ? [letters[0], letters[1], letters[2]]
          : ['А', 'А', 'А'];`;

content = replaceExactlyOnce(content, target1, repl1, 'evaluateLicensePlate');

// 2 & 3 & 4. Plate unpack across handleInstallPlateOnCar, handleSellSavedPlate, and savedPlates.map
const plateTarget = `const l = item.letters || [item.plate[0], item.plate[4], item.plate[5]];
          const d = item.digits || item.plate.slice(1, 4);
          const r = item.region || item.plate.slice(6);`;

const plateRepl = `const l = (Array.isArray(item.letters) && item.letters.length >= 3)
            ? item.letters
            : (typeof item.plate === 'string' && item.plate.length >= 6)
              ? [item.plate[0], item.plate[4] || 'А', item.plate[5] || 'А']
              : ['А', 'А', 'А'];
          const d = item.digits || (typeof item.plate === 'string' && item.plate.length >= 4 ? item.plate.slice(1, 4) : '100');
          const r = item.region || (typeof item.plate === 'string' && item.plate.length >= 6 ? item.plate.slice(6) : '777');`;

if (!content.includes(plateTarget)) {
  throw new Error('plateTarget not found');
}
content = content.replaceAll(plateTarget, plateRepl);
console.log('✓ Plate unpack callsites safeguarded');

// 5. mreoPlateState display
const target5 = `{mreoPlateState.letters[0]} {mreoPlateState.digits} {mreoPlateState.letters[1]}{mreoPlateState.letters[2]}`;
const repl5 = `{(mreoPlateState?.letters?.[0]) || 'А'} {mreoPlateState?.digits || '100'} {(mreoPlateState?.letters?.[1]) || 'А'}{(mreoPlateState?.letters?.[2]) || 'А'}`;
content = replaceExactlyOnce(content, target5, repl5, 'mreoPlateState display');

// 6. SVG label fill
const target6 = `fill={LBL[l.k][0]} fontSize={LBL[l.k][1]} fontWeight={LBL[l.k][2]}`;
const repl6 = `fill={(LBL[l.k] || LBL.z)[0]} fontSize={(LBL[l.k] || LBL.z)[1]} fontWeight={(LBL[l.k] || LBL.z)[2]}`;
content = replaceExactlyOnce(content, target6, repl6, 'SVG label fill');

// 7. EQUIPMENT_LABELS in home view & inspection
const target7_1 = `{(EQUIPMENT_LABELS.gaugeTier[player.equipment?.gaugeTier || 0] || EQUIPMENT_LABELS.gaugeTier[0])?.name || 'Толщиномер'}`;
const repl7_1 = `{(EQUIPMENT_LABELS?.gaugeTier?.[player.equipment?.gaugeTier || 0] || EQUIPMENT_LABELS?.gaugeTier?.[0])?.name || 'Толщиномер'}`;
content = content.replaceAll(target7_1, repl7_1);

const target7_2 = `{(EQUIPMENT_LABELS.obdTier[player.equipment?.obdTier || 0] || EQUIPMENT_LABELS.obdTier[0])?.name || 'Автосканер'}`;
const repl7_2 = `{(EQUIPMENT_LABELS?.obdTier?.[player.equipment?.obdTier || 0] || EQUIPMENT_LABELS?.obdTier?.[0])?.name || 'Автосканер'}`;
content = replaceExactlyOnce(content, target7_2, repl7_2, 'EQUIPMENT_LABELS.obdTier');

const target7_3 = `{(EQUIPMENT_LABELS.garageTier[player.equipment?.garageTier || 0] || EQUIPMENT_LABELS.garageTier[0])?.name || 'Гараж'}`;
const repl7_3 = `{(EQUIPMENT_LABELS?.garageTier?.[player.equipment?.garageTier || 0] || EQUIPMENT_LABELS?.garageTier?.[0])?.name || 'Гараж'}`;
content = replaceExactlyOnce(content, target7_3, repl7_3, 'EQUIPMENT_LABELS.garageTier');

// 8. targetCar.obdErrors[0] in repair block
const target8 = `<span>Обнаружены активные коды DTC: [{targetCar.obdErrors[0]?.code || 'Check'}] {targetCar.obdErrors[0]?.name || 'Ошибка датчика'}</span>`;
const repl8 = `<span>Обнаружены активные коды DTC: [{targetCar.obdErrors?.[0]?.code || 'Check'}] {targetCar.obdErrors?.[0]?.name || 'Ошибка датчика'}</span>`;
content = replaceExactlyOnce(content, target8, repl8, 'targetCar.obdErrors[0]');

const target9 = `<span>[{car.obdErrors[0]?.code || 'Check'}] {car.obdErrors[0]?.name || 'Ошибка ЭБУ'}</span>`;
const repl9 = `<span>[{car.obdErrors?.[0]?.code || 'Check'}] {car.obdErrors?.[0]?.name || 'Ошибка ЭБУ'}</span>`;
content = replaceExactlyOnce(content, target9, repl9, 'car.obdErrors[0]');

// 10. ErrorBoundary stack enhancement
const target10 = `      componentDidCatch(error, errorInfo) {
        console.error("Поймана ошибка в ErrorBoundary:", error, errorInfo);
        console.error("ErrorBoundary error.stack:", error?.stack);
        console.error("ErrorBoundary componentStack:", errorInfo?.componentStack);
      }
      render() {
        if (this.state.hasError) {
          return (
            <div className="w-full h-full min-h-[100dvh] flex flex-col items-center justify-center p-6 bg-slate-950 text-white text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center text-3xl border border-rose-500/40">
                <i className="fa-solid fa-triangle-exclamation"></i>
              </div>
              <div className="text-base font-black">Произошла ошибка интерфейса</div>
              <div className="text-xs text-slate-400 max-w-sm">Игра восстановит безопасное состояние без потери ваших сохранений.</div>
              {this.state.error && (
                <div className="text-[10px] text-rose-300/80 bg-slate-900 border border-rose-500/30 p-2.5 rounded-xl max-w-sm overflow-auto text-left font-mono">
                  {String(this.state.error?.message || this.state.error)}
                </div>
              )}`;

const repl10 = `      componentDidCatch(error, errorInfo) {
        console.error("Поймана ошибка в ErrorBoundary:", error, errorInfo);
        console.error("ErrorBoundary error.stack:", error?.stack);
        console.error("ErrorBoundary componentStack:", errorInfo?.componentStack);
        this.setState({ errorInfo });
      }
      render() {
        if (this.state.hasError) {
          return (
            <div className="w-full h-full min-h-[100dvh] flex flex-col items-center justify-center p-6 bg-slate-950 text-white text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center text-3xl border border-rose-500/40">
                <i className="fa-solid fa-triangle-exclamation"></i>
              </div>
              <div className="text-base font-black">Произошла ошибка интерфейса</div>
              <div className="text-xs text-slate-400 max-w-sm">Игра восстановит безопасное состояние без потери ваших сохранений.</div>
              {this.state.error && (
                <div className="text-[10px] text-rose-300/80 bg-slate-900 border border-rose-500/30 p-2.5 rounded-xl max-w-md overflow-auto text-left font-mono max-h-48 whitespace-pre-wrap">
                  <div className="font-bold text-rose-400">{String(this.state.error?.message || this.state.error)}</div>
                  {this.state.error?.stack && (
                    <div className="mt-1 text-[8px] text-slate-400 opacity-75">{String(this.state.error.stack).slice(0, 300)}</div>
                  )}
                </div>
              )}`;

content = replaceExactlyOnce(content, target10, repl10, 'ErrorBoundary stack enhancement');

// Validate with Babel
const scriptMatch = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
if (!scriptMatch) throw new Error('Babel script tag not found');

parser.parse(scriptMatch[1], {
  sourceType: 'module',
  plugins: ['jsx']
});
console.log('✓ Babel AST validated successfully!');

fs.writeFileSync('index.html', content.replace(/\n/g, '\r\n'), 'utf8');
console.log('✓ index.html successfully updated and saved!');
