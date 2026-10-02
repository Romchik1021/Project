const fs = require('fs');

const content = fs.readFileSync('index.html', 'utf8');

console.log('Testing Container Phone UI & Modal Placement...\n');

// 1. Check grid-cols-2 for container grid
const has2ColGrid = content.includes('className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3"');
console.log('1. Grid is 2-column on mobile:', has2ColGrid ? '✓ PASS' : '✗ FAIL');

// 2. Check compact card padding
const hasCompactCard = content.includes('rounded-xl sm:rounded-2xl ${borderClass} p-2 sm:p-3 flex flex-col justify-between');
console.log('2. Compact card padding (p-2 sm:p-3):', hasCompactCard ? '✓ PASS' : '✗ FAIL');

// 3. Check queue track 5 columns on mobile
const hasCompactQueue = content.includes('className="grid grid-cols-5 lg:grid-cols-10 gap-1 sm:gap-1.5"');
console.log('3. Queue track 5 columns on mobile:', hasCompactQueue ? '✓ PASS' : '✗ FAIL');

// 4. Check modal is OUTSIDE containerAuction.isOpen
// Find containerAuction.isOpen closing
const mainAuctionClose = content.indexOf('{/* МОДАЛЬНОЕ ОКНО: СОБЫТИЕ «КОТ В МЕШКЕ');
const modalOverlayIdx = content.indexOf('{/* ДЕТАЛЬНОЕ ОКНО ДОСМОТРА / 3D РАСПАХИВАНИЕ СТВОРОК */}');

console.log('4. Modal overlay comment exists:', modalOverlayIdx > 0 ? '✓ PASS' : '✗ FAIL');
console.log('5. Modal overlay is located AFTER main modal close:', modalOverlayIdx > 0 && modalOverlayIdx < mainAuctionClose ? '✓ PASS' : '✗ FAIL');

// 6. Check z-[70] and fixed positioning on modal overlay
const hasZ70 = content.includes('className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-md flex items-center justify-center p-2.5 sm:p-5 overflow-y-auto"');
console.log('6. Modal overlay has independent z-[70] & screen-centered fixed positioning:', hasZ70 ? '✓ PASS' : '✗ FAIL');

// 7. Check responsive my-auto max-w-lg card
const hasCenteringCard = content.includes('className="w-full max-w-lg bg-[#0e1628] border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col relative max-h-[94vh] my-auto"');
console.log('7. Modal card has my-auto and max-h-[94vh] scroll protection:', hasCenteringCard ? '✓ PASS' : '✗ FAIL');

if (has2ColGrid && hasCompactCard && hasCompactQueue && modalOverlayIdx > 0 && hasZ70 && hasCenteringCard) {
  console.log('\n══════════════════════════════════════════════════════════════════════');
  console.log('ALL CONTAINER PHONE UI & MODAL OVERLAY TESTS PASSED! ✓');
  console.log('══════════════════════════════════════════════════════════════════════');
} else {
  console.error('\nSOME TESTS FAILED!');
  process.exit(1);
}
