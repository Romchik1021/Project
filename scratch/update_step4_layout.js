const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

// 1. In STEP_4_ARGUMENT to STEP_5_GARAGE range, replace dialogPos: 'center' with dialogPos: 'top'
const idx1 = content.indexOf('STEP_4_ARGUMENT:');
const idx2 = content.indexOf('STEP_5_GARAGE:');
if (idx1 === -1 || idx2 === -1) {
  console.error('STEP_4 range not found!');
  process.exit(1);
}
let block = content.slice(idx1, idx2);
block = block.split("dialogPos: 'center'").join("dialogPos: 'top'");
content = content.slice(0, idx1) + block + content.slice(idx2);

// 2. Update scroll useEffect dependency
const scrollBefore = "      }, [activeApp, activeCar?.chatMessages?.length, isSellerTyping]);";
const scrollAfter = "      }, [activeApp, activeCar?.chatMessages?.length, isSellerTyping, tutorialStep]);";

if (content.includes(scrollBefore)) {
  content = content.replace(scrollBefore, scrollAfter);
  console.log('Scroll dependency updated');
} else {
  console.log('Scroll dependency already updated or different line ending');
  // Check with regex
  content = content.replace(
    /\}, \[activeApp, activeCar\?\.chatMessages\?\.length, isSellerTyping\]\);/,
    '}, [activeApp, activeCar?.chatMessages?.length, isSellerTyping, tutorialStep]);'
  );
}

// 3. Update chatContainerRef className
const chatBoxPattern = /<div ref=\{chatContainerRef\} className="flex-1 min-h-0 overflow-y-auto p-3\.5 space-y-2\.5 custom-scrollbar pb-32">/;
if (chatBoxPattern.test(content)) {
  const replacement = '<div ref={chatContainerRef} className={`flex-1 min-h-0 overflow-y-auto p-3.5 space-y-2.5 custom-scrollbar ${tutorialStep?.startsWith(\'STEP_4\') ? \'pt-[175px] pb-3\' : \'pb-32\'}`}' + '>';
  content = content.replace(chatBoxPattern, replacement);
  console.log('Chat container className updated');
} else {
  console.error('chatContainerRef pattern not found!');
  process.exit(1);
}

fs.writeFileSync('index.html', content, 'utf8');
console.log('Successfully updated Step 4 layout & scrolling!');
