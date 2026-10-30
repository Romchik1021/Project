const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');
const script = fs.readFileSync('scratch/apply_comprehensive_ftue_v2.js', 'utf8');

const targets = [
  'targetInitFtue',
  'targetHandleComplete',
  'targetOverlayLogic',
  'targetActionEngineDefect',
  'targetSellerPatience',
  'targetLegalForensics',
  'targetDetailingButton',
  'targetDetailingPrice',
  'targetSettingsTutorialBtn',
  'targetHandleRestart',
  'targetLcdDisplay',
  'targetEtariBtn',
  'targetFinishProbeBlock',
  'targetProbeSuccessEnding'
];

targets.forEach(t => {
  const prefix = 'const ' + t + ' = `';
  const idx = script.indexOf(prefix);
  if (idx === -1) {
    console.log(t, 'NOT IN SCRIPT');
    return;
  }
  const endIdx = script.indexOf('`;', idx);
  const str = script.slice(idx + prefix.length, endIdx);
  console.log(t, ':', html.includes(str) ? 'FOUND' : 'MISSING (len ' + str.length + ')');
});
