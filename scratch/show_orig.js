const fs = require('fs');
const orig = fs.readFileSync('index.html.bak', 'utf8');

function showSegment(title, startStr, endStr) {
  const s = orig.indexOf(startStr);
  if (s === -1) {
    console.log('=== ' + title + ' NOT FOUND ===');
    return;
  }
  const e = orig.indexOf(endStr, s);
  console.log('=== ' + title + ' ===');
  console.log(orig.slice(s, e + endStr.length));
}

showSegment('Task 4: Bank', 'filteredBankHistory.map(tx => (', '))');
showSegment('Task 7: Telegram', 'href="https://t.me/baryga_game"', '</section>');
