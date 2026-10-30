const fs = require('fs');
const vehText = fs.readFileSync('f:/Project/scratch_veh_1.txt', 'utf8');
const list105 = JSON.parse(fs.readFileSync('f:/Project/scratch_105.json', 'utf8'));

// Format VEHICLE_DATABASE
const vehDbCode = 'export const ' + vehText.trim() + '\n';

// Format CAR_TEMPLATES
const templatesCode = 'export const CAR_TEMPLATES: CarTemplate[] = [\n' +
  list105.map(c => '  ' + JSON.stringify(c).replace(/"([a-zA-Z0-9_]+)":/g, '$1: ').replace(/"/g, "'")).join(',\n') +
  '\n];\n';

fs.writeFileSync('f:/Project/scratch_cars_snippet.ts', vehDbCode + '\n' + templatesCode);
console.log('Written scratch_cars_snippet.ts successfully');
