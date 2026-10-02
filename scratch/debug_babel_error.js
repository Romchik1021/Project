const fs = require('fs');

// Run the script logic up to babel parse, and inspect lines around 5581
const orig = fs.readFileSync('index.html', 'utf8');
let code = orig.replace(/\r\n/g, '\n');

// 2. Define the old grid pattern and new grid replacement
const oldGridPattern = `<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">`;
const newGridReplacement = `<div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">`;

code = code.replace(oldGridPattern, newGridReplacement);

// 3. Extract the detail modal block and place it outside containerAuction.isOpen
const oldModalBlockStart = code.indexOf('{/* ДЕТАЛЬНОЕ ОКНО ДОСМОТРА / 3D РАСПАХИВАНИЕ СТВОРОК */}');
const oldModalBlockEnd = code.indexOf('})()', oldModalBlockStart) + 4;

console.log('oldModalBlockStart:', oldModalBlockStart, 'oldModalBlockEnd:', oldModalBlockEnd);

const containerAuctionClose = `                </div>
              </div>
            )}`;

// Look at snippet around oldModalBlockStart and oldModalBlockEnd
console.log('Start snippet:\n', code.slice(oldModalBlockStart - 50, oldModalBlockStart + 100));
console.log('End snippet:\n', code.slice(oldModalBlockEnd - 50, oldModalBlockEnd + 100));

const scriptMatch = code.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
const babelCode = scriptMatch[1];
const lines = babelCode.split('\n');
console.log('Total babel lines:', lines.length);
if (lines[5580]) {
  for (let i = 5575; i < 5590; i++) {
    console.log((i + 1) + ': ' + lines[i]);
  }
}
