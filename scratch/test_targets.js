const fs = require('fs');
const h = fs.readFileSync('index.html', 'utf8');

console.log('1. SoundEngine:', h.includes('class SoundEngine {'));
console.log('2. FTUE_CONFIG:', h.includes('FTUE_10_SELL_PROFIT: {'));
console.log('3. FTUEOverlay:', h.includes('function FTUEOverlay({ ftueStep, onSkip, onAction }) {'));
console.log('4. FTUEOverlay usage:', h.includes('<FTUEOverlay\n              ftueStep={ftueStep}'));
console.log('5. FTUE_10 effect:', h.includes("if (ftueStep === 'FTUE_10_SELL_PROFIT') {\n          const cheb = garage.find(c => c.id === 'car_tutorial_cheburek');\n          if (cheb?.isListed) {\n            handleSetFtueStep('FTUE_11_FINALE');\n          }\n        }"));
console.log('6. toggleListing 917924:', h.includes("if (typeof ftueStep !== 'undefined' && ftueStep === 'FTUE_10_SELL_PROFIT') {\n            handleSetFtueStep('FTUE_11_FINALE');\n          }"));
console.log('7. listing 1367701:', h.includes("if (ftueStep === 'FTUE_10_SELL_PROFIT') {\n                                handleSetFtueStep('FTUE_11_FINALE');\n                              }"));
console.log('8. listing 1496658:', h.includes("if (typeof ftueStep !== 'undefined' && ftueStep === 'FTUE_10_SELL_PROFIT') {\n                                          handleSetFtueStep('FTUE_11_FINALE');\n                                        }"));
console.log('9. Tilt Err:', h.includes("title: 'Err: TILT',"));
console.log('10. 580 measured:', h.includes("measuredResult: 580,"));
console.log('11. bargain chat:', h.includes("if (isCheburekFtueBargain) {"));
console.log('12. handleCompleteFtue:', h.includes("const handleCompleteFtue = (skipped = false) => {"));
