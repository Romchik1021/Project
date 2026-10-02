const fs = require('fs');
const parser = require('@babel/parser');

const orig = fs.readFileSync('index.html', 'utf8');
const isCRLF = orig.includes('\r\n');
let code = orig.replace(/\r\n/g, '\n');

// 1. Check original parser first
const scriptMatchOrig = code.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
const astOrig = parser.parse(scriptMatchOrig[1], { sourceType: 'script', plugins: ['jsx'] });
console.log('Original AST valid! Statements:', astOrig.program.body.length);

// 2. Perform grid replacement
const oldGridTag = '<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">';
const newGridTag = '<div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">';
if (!code.includes(oldGridTag)) throw new Error('oldGridTag not found');
code = code.replace(oldGridTag, newGridTag);

// Replace padding of grid container
const oldGridBoxWrapper = '<div className="bg-[#0a1020] border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-xl">';
const newGridBoxWrapper = '<div className="bg-[#0a1020] border border-slate-800 rounded-2xl sm:rounded-3xl p-2.5 sm:p-5 shadow-xl">';
if (!code.includes(oldGridBoxWrapper)) throw new Error('oldGridBoxWrapper not found');
code = code.replace(oldGridBoxWrapper, newGridBoxWrapper);

// Replace card padding
const oldCardClass = 'className={`rounded-2xl ${borderClass} p-3 flex flex-col justify-between transition-all ${isBlockedByLimit ? \'cursor-not-allowed opacity-50\' : \'cursor-pointer\'} relative overflow-hidden`}';
const newCardClass = 'className={`rounded-xl sm:rounded-2xl ${borderClass} p-2 sm:p-3 flex flex-col justify-between transition-all ${isBlockedByLimit ? \'cursor-not-allowed opacity-50\' : \'cursor-pointer\'} relative overflow-hidden`}';
if (!code.includes(oldCardClass)) throw new Error('oldCardClass not found');
code = code.replace(oldCardClass, newCardClass);

// Replace header text size
const oldHeader = '<div className="flex items-center justify-between text-[10px] font-mono mb-1.5">';
const newHeader = '<div className="flex items-center justify-between text-[9px] sm:text-[10px] font-mono mb-1 sm:mb-1.5">';
if (!code.includes(oldHeader)) throw new Error('oldHeader not found');
code = code.replace(oldHeader, newHeader);

// Replace corrugated visual
const oldCorrugated = 'className={`w-full aspect-[16/10] rounded-xl ${cont.theme?.color || \'bg-slate-700\'} corrugated-bg border border-slate-950 p-2 flex flex-col justify-between shadow-inner relative overflow-hidden`}';
const newCorrugated = 'className={`w-full aspect-[16/10] rounded-lg sm:rounded-xl ${cont.theme?.color || \'bg-slate-700\'} corrugated-bg border border-slate-950 p-1.5 sm:p-2 flex flex-col justify-between shadow-inner relative overflow-hidden`}';
if (!code.includes(oldCorrugated)) throw new Error('oldCorrugated not found');
code = code.replace(oldCorrugated, newCorrugated);

// Replace serial line
const oldSerialLine = `<div className="flex items-center justify-between text-[8px] font-mono text-white/80">
                                    <span>{cont.serial}</span>
                                    <span>20 FT</span>
                                  </div>`;
const newSerialLine = `<div className="flex items-center justify-between text-[7px] sm:text-[8px] font-mono text-white/80">
                                    <span className="truncate max-w-[65%]">{cont.serial}</span>
                                    <span>20 FT</span>
                                  </div>`;
if (!code.includes(oldSerialLine)) throw new Error('oldSerialLine not found');
code = code.replace(oldSerialLine, newSerialLine);

// Replace center visual
const oldCenterVisual = `<div className="text-center">
                                    {isOpened ? (
                                      <div className="w-full h-11 flex items-center justify-center p-0.5 car-card-preview-stage rounded-lg border border-slate-800/80 bg-slate-950/60 overflow-hidden shadow-inner">
                                        <CarVector car={cont.car} svg={cont.car.svg} color={cont.car.color} className="w-full h-full drop-shadow-md" />
                                      </div>
                                    ) : (
                                      <div className="text-2xl filter drop-shadow">📦</div>
                                    )}
                                  </div>`;
const newCenterVisual = `<div className="text-center py-0.5">
                                    {isOpened ? (
                                      <div className="w-full h-8 sm:h-11 flex items-center justify-center p-0.5 car-card-preview-stage rounded-md sm:rounded-lg border border-slate-800/80 bg-slate-950/60 overflow-hidden shadow-inner">
                                        <CarVector car={cont.car} svg={cont.car.svg} color={cont.car.color} className="w-full h-full drop-shadow-md" />
                                      </div>
                                    ) : (
                                      <div className="text-xl sm:text-2xl filter drop-shadow">📦</div>
                                    )}
                                  </div>`;
if (!code.includes(oldCenterVisual)) throw new Error('oldCenterVisual not found');
code = code.replace(oldCenterVisual, newCenterVisual);

// Replace bottom visual text
const oldBottomVisual = `<div className="flex items-center justify-between text-[7px] font-mono text-white/70">
                                    <span>{cont.theme?.name || 'Контейнер'}</span>
                                    <span>{isOpened ? 'ВСКРЫТ' : 'ПЛОМБА'}</span>
                                  </div>`;
const newBottomVisual = `<div className="flex items-center justify-between text-[6px] sm:text-[7px] font-mono text-white/70">
                                    <span className="truncate max-w-[65%]">{cont.theme?.name || 'Контейнер'}</span>
                                    <span>{isOpened ? 'ВСКРЫТ' : 'ПЛОМБА'}</span>
                                  </div>`;
if (!code.includes(oldBottomVisual)) throw new Error('oldBottomVisual not found');
code = code.replace(oldBottomVisual, newBottomVisual);

// Replace info bottom
const oldInfoBottom = `<div className="mt-2 text-xs">
                                  <div className="flex items-center gap-1 text-[11px] truncate">`;
const newInfoBottom = `<div className="mt-1.5 sm:mt-2 text-[10px] sm:text-xs">
                                  <div className="flex items-center gap-1 text-[9px] sm:text-[11px] truncate">`;
if (!code.includes(oldInfoBottom)) throw new Error('oldInfoBottom not found');
code = code.replace(oldInfoBottom, newInfoBottom);

// Replace opened car info
const oldOpenedInfo = `<div className="mt-1">
                                      <div className="text-[10px] font-bold text-white truncate">{cont.car.fullName}</div>
                                      <div className="flex items-center justify-between text-[9px] font-mono mt-0.5">
                                        <span className="text-slate-400">Оценка:</span>
                                        <span className="font-bold text-white">{cont.car.marketValue.toLocaleString()} ₽</span>
                                      </div>
                                    </div>`;
const newOpenedInfo = `<div className="mt-1">
                                      <div className="text-[9px] sm:text-[10px] font-bold text-white truncate">{cont.car.fullName}</div>
                                      <div className="flex items-center justify-between text-[8px] sm:text-[9px] font-mono mt-0.5">
                                        <span className="text-slate-400">Оценка:</span>
                                        <span className="font-bold text-white">{cont.car.marketValue.toLocaleString()} ₽</span>
                                      </div>
                                    </div>`;
if (!code.includes(oldOpenedInfo)) throw new Error('oldOpenedInfo not found');
code = code.replace(oldOpenedInfo, newOpenedInfo);

// Replace pick button
const oldPickBtn = `<div className="mt-2 py-1 px-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[10px] text-center shadow transition animate-bounce">
                                      🎯 ВЫБРАТЬ ЭТОТ БОКС
                                    </div>`;
const newPickBtn = `<div className="mt-1.5 sm:mt-2 py-1 px-1 sm:px-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-[8px] sm:text-[10px] text-center shadow transition animate-bounce leading-tight">
                                      🎯 ВЫБРАТЬ
                                    </div>`;
if (!code.includes(oldPickBtn)) throw new Error('oldPickBtn not found');
code = code.replace(oldPickBtn, newPickBtn);

console.log('✓ Container card grid modifications applied successfully!');

// 3. Move Modal:
const oldModalComment = '{/* ДЕТАЛЬНОЕ ОКНО ДОСМОТРА / 3D РАСПАХИВАНИЕ СТВОРОК */}';
const mStart = code.indexOf(oldModalComment);
if (mStart === -1) throw new Error('oldModalComment not found');

// Find closing of modal block
const mEndPattern = '})()}';
const mEnd = code.indexOf(mEndPattern, mStart) + mEndPattern.length;
if (mEnd === -1) throw new Error('mEnd not found');

let modalBlock = code.slice(mStart, mEnd);
console.log('Found modalBlock, length:', modalBlock.length);

// Remove modalBlock from inside containerAuction.isOpen
code = code.slice(0, mStart) + code.slice(mEnd);

// Modify modalBlock to be top-level overlay
// Replace check condition:
modalBlock = modalBlock.replace(
  '{containerAuction.activeModalContainerIndex !== null && (() => {',
  '{containerAuction.isOpen && containerAuction.activeModalContainerIndex !== null && (() => {'
);

// Replace fixed backdrop classes:
modalBlock = modalBlock.replace(
  'className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-3 sm:p-5"',
  'className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"'
);

// Replace modal dialog card classes:
modalBlock = modalBlock.replace(
  'className="w-full max-w-xl bg-[#0e1628] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col relative max-h-[92vh]"',
  'className="w-full max-w-lg bg-[#0e1628] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col relative max-h-[94vh] my-auto"'
);

// Replace modal header to add shrink-0:
modalBlock = modalBlock.replace(
  'className="px-5 py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/80"',
  'className="px-4 py-2.5 sm:px-5 sm:py-3 border-b border-slate-800 flex items-center justify-between bg-slate-900/80 shrink-0"'
);

// Replace modal body to add overflow-y-auto and shrink/flex constraints:
modalBlock = modalBlock.replace(
  'className="p-5 flex flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-[#0b101e] to-slate-950 relative overflow-hidden min-h-[260px]"',
  'className="p-3 sm:p-5 flex flex-col items-center justify-center bg-gradient-to-b from-slate-950 via-[#0b101e] to-slate-950 relative overflow-y-auto custom-scrollbar flex-1 min-h-0"'
);

// Replace preview stage height:
modalBlock = modalBlock.replace(
  'className="w-full max-w-md h-36 sm:h-44 car-card-preview-stage rounded-2xl flex items-center justify-center p-2 z-10 border border-slate-700/60 shadow-xl overflow-hidden relative"',
  'className="w-full max-w-sm h-32 sm:h-40 car-card-preview-stage rounded-2xl flex items-center justify-center p-2 z-10 border border-slate-700/60 shadow-xl overflow-hidden relative"'
);

// Replace overflow lock wrapper to add shrink-0:
modalBlock = modalBlock.replace(
  'className="p-4 bg-slate-900 border-t border-amber-500/50 space-y-3"',
  'className="p-3 sm:p-4 bg-slate-900 border-t border-amber-500/50 space-y-2.5 shrink-0"'
);

// Replace standard footer to add shrink-0:
modalBlock = modalBlock.replace(
  'className="px-5 py-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between"',
  'className="px-4 py-2.5 sm:px-5 sm:py-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between shrink-0"'
);

// Locate where containerAuction.isOpen ends:
const nextModalMarker = '{/* МОДАЛЬНОЕ ОКНО: СОБЫТИЕ «КОТ В МЕШКЕ';
const nextModalIdx = code.indexOf(nextModalMarker);
if (nextModalIdx === -1) throw new Error('nextModalMarker not found');

// The closing of containerAuction.isOpen is right before nextModalMarker:
const searchArea = code.slice(nextModalIdx - 200, nextModalIdx);
const closeMatch = searchArea.lastIndexOf(')}');
if (closeMatch === -1) throw new Error('closeMatch not found');

const actualCloseIdx = (nextModalIdx - 200) + closeMatch + 2;

// Insert modalBlock right after containerAuction.isOpen closes:
code = code.slice(0, actualCloseIdx) + '\n\n            ' + modalBlock + '\n' + code.slice(actualCloseIdx);
console.log('✓ Modal moved outside containerAuction.isOpen as sibling overlay');

// 4. Validate with Babel
const scriptMatchNew = code.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
const astNew = parser.parse(scriptMatchNew[1], { sourceType: 'script', plugins: ['jsx'] });
console.log('✓ Babel AST parse SUCCESSFUL! Statements count:', astNew.program.body.length);

// 5. Write back to index.html
const finalContent = isCRLF ? code.replace(/\n/g, '\r\n') : code;
fs.writeFileSync('index.html', finalContent, 'utf8');
console.log('✓ index.html written successfully! Size:', finalContent.length, 'bytes');
