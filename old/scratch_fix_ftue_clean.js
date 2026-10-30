const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const startMarker = 'FTUE_04_PAINT_GAUGE: {';
const endMarker = 'FTUE_05_DOCS_CHECK: {';

const sIdx = html.indexOf(startMarker);
const eIdx = html.indexOf(endMarker);

if (sIdx !== -1 && eIdx !== -1) {
  const replacement = `FTUE_04_PAINT_GAUGE: {
        step: 'FTUE_04_PAINT_GAUGE',
        text: "Доставай толщиномер! Тыкай в заднее правое крыло. Лови бегунок строго в зеленой зоне!",
        btnText: null,
        highlight: '[data-ftue-target="part-fender_rr"]'
      },
      `;
  html = html.slice(0, sIdx) + replacement + html.slice(eIdx);
  console.log('1. FTUE_04_PAINT_GAUGE cleaned up');
} else {
  console.error('Markers not found');
}

// Revert accidental 'probedParts: { fender_rr: 580, }' in car generator templates
let revertCount = 0;
html = html.replace(/probedParts:\s*\{\s*fender_rr:\s*580,\s*\}/g, () => {
  revertCount++;
  return 'probedParts: {}';
});
console.log(`2. Reverted ${revertCount} accidental probedParts definitions`);

// Hook finishPaintProbe for Step 4 -> 5 transition
if (!html.includes("if (ftueStep === 'FTUE_04_PAINT_GAUGE')")) {
  const targetHook = "return { ...c, probedParts: probed, probedProofs: proofs, knownDefects: defects };";
  const hookCode = `if (typeof ftueStep !== 'undefined' && ftueStep === 'FTUE_04_PAINT_GAUGE') {
              if (typeof handleSetFtueStep === 'function') {
                handleSetFtueStep('FTUE_05_DOCS_CHECK');
              }
            }
            return { ...c, probedParts: probed, probedProofs: proofs, knownDefects: defects };`;
  if (html.includes(targetHook)) {
    html = html.replace(targetHook, hookCode);
    console.log('3. Hooked ftueStep transition to FTUE_05_DOCS_CHECK on paint probe');
  }
}

fs.writeFileSync('index.html', html, 'utf8');
console.log('4. index.html saved successfully');
