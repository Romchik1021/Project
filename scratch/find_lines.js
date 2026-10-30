const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

function findLine(str) {
  const idx = html.indexOf(str);
  if (idx === -1) return -1;
  return html.substring(0, idx).split('\n').length;
}

console.log('handleMreoEnergySpin line:', findLine('const handleMreoEnergySpin ='));
console.log('mreoPlateState line:', findLine('const [mreoPlateState, setMreoPlateState] = useState'));
console.log('handleMreoSpin line:', findLine('const handleMreoSpin = (spinType) => {'));
console.log('handleSavePlateToSafe line:', findLine('const handleSavePlateToSafe = () => {'));
console.log('mreoSubTab === roulette line:', findLine("mreoSubTab === 'roulette' &&"));
console.log('EnergyStatementModal line:', findLine('function EnergyStatementModal('));
console.log('Hub availableSkillPoints line:', findLine('const availableSkillPoints = player?.skillPoints || 0;'));
