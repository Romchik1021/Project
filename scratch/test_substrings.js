const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8');

const checks = [
  'stopStethoscope() {',
  'playEngineStethoscope(defectType, isDefectSpot, isRevving = false, profile = null) {',
  "const isBargainStep = ftueStep === 'FTUE_07_BARGAIN_PATIENCE' || ftueStep === 'FTUE_08_BARGAIN_DEAL';",
  '#ftue-dialog-card.pos-top {',
  "id: 'car_tutorial_cheburek',",
  'marketValue: 72000,',
  'customSellingPrice: 69000,',
  'step={analysis.maxAllowedRub > 20000000 ? 500000 : (analysis.maxAllowedRub > 2000000 ? 50000 : 5000)}',
  '«Здравствуйте! За <span className="text-emerald-400 font-black">68 000 ₽</span> отдадите? Забираю прямо сейчас за наличку!»',
  '<span>Продать за 68 000 ₽</span>',
  'Красава, первая сделка закрыта — Чебурек ушёл Денису за 68 000 ₽!',
  'const checkAchievements = (type, val = 0) => {',
  'const showPush = (title, desc, forceImportant = null) => {',
  'const handleCompleteFtue = (skipped = false) => {',
  'const handleRestartTutorial = () => {'
];

checks.forEach(str => {
  const count = content.split(str).length - 1;
  console.log(count === 1 ? 'OK' : 'FAIL: ' + count, str.slice(0, 45));
});
