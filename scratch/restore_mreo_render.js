const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');

console.log('--- ДИАГНОСТИКА СОСТОЯНИЯ ВКЛАДОК ---');
console.log('Вкладка freelance:', content.includes("incomeTab === 'freelance'"));
console.log('Вкладка barn:', content.includes("incomeTab === 'barn'"));
console.log('Вкладка mreo:', content.includes("incomeTab === 'mreo'"));
console.log('Вкладка containers:', content.includes("incomeTab === 'containers'"));
console.log('Компонент MreoDepartmentHub:', content.includes("const MreoDepartmentHub ="));

const mreoCallJSX = `                      {/* ВКЛАДКА: 🪪 МРЭО ГИБДД (ТЕРМИНАЛ ГРЗ + УСЛУГИ) */}
                      {incomeTab === 'mreo' && (
                        <MreoDepartmentHub
                          player={player}
                          setPlayer={setPlayer}
                          garage={garage}
                          setGarage={setGarage}
                          settings={settings}
                          sfx={sfx}
                          showPush={showPush}
                          addBankRecord={addBankRecord}
                          setIncomeTab={setIncomeTab}
                        />
                      )}\n\n`;

// Если рендера mreo нет, внедряем его перед containers
if (!content.includes("{incomeTab === 'mreo'")) {
  const containersPos = content.indexOf("{incomeTab === 'containers'");
  if (containersPos !== -1) {
    content = content.slice(0, containersPos) + mreoCallJSX + content.slice(containersPos);
    console.log('✅ Вызов <MreoDepartmentHub /> успешно возвращен в разметку вкладок!');
  } else {
    // Если containers тоже был задет, ставим перед закрытием контейнера вкладок
    const barnPos = content.indexOf("{incomeTab === 'barn'");
    if (barnPos !== -1) {
      const nextTabPos = content.indexOf('</div>', barnPos);
      content = content.slice(0, nextTabPos) + '\n' + mreoCallJSX + content.slice(nextTabPos);
      console.log('✅ Вызов <MreoDepartmentHub /> добавлен после barn!');
    }
  }
  fs.writeFileSync(file, content, 'utf8');
} else {
  console.log('ℹ️ Вызов incomeTab === mreo уже присутствует. Проверяем корректность связки...');
}
