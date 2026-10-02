const fs = require('fs');
const content = fs.readFileSync('index.html', 'utf8').replace(/\r\n/g, '\n');

const gridStart = content.indexOf('<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">');
console.log('gridStart:', gridStart);

const modalStart = content.indexOf('{containerAuction.activeModalContainerIndex !== null && (() => {');
console.log('modalStart:', modalStart);

const nextModalComment = content.indexOf('{/* МОДАЛЬНОЕ ОКНО: СОБЫТИЕ «КОТ В МЕШКЕ', modalStart);
console.log('nextModalComment:', nextModalComment);

const snippet = content.slice(nextModalComment - 300, nextModalComment);
console.log('Before nextModalComment:\n' + snippet);
