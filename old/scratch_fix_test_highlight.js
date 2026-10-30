const fs = require('fs');
const { execSync } = require('child_process');

let html = fs.readFileSync('scratch/test_integration.html', 'utf8');

// Fix the corrupted highlight string in FTUE_CONFIG
html = html.replace(
  `highlight: '[data-ftue-target="goto-chat-btn" onClick={() => {
    if (ftueStep === 'FTUE_06_GOTO_CHAT' || ftueStep === 'FTUE_06_STETHOSCOPE' || ftueStep === 'FTUE_06_ENGINE_DEFECT') {
      handleSetFtueStep('FTUE_07_BARGAIN_PATIENCE');
    }
  }}]'`,
  `highlight: '[data-ftue-target="goto-chat-btn"]'`
);

fs.writeFileSync('scratch/test_integration.html', html, 'utf8');

try {
  execSync('node scratch/check_integration.js', { stdio: 'inherit' });
  console.log('🎉 0 ERRORS on test_integration.html after fixing highlight!');
} catch (e) {
  console.error('Validation still reported errors.');
}
