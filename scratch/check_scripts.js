const fs = require('fs');

const content = fs.readFileSync('index.html', 'utf8');
console.log('Размер index.html:', content.length, 'байт\n');

const opens = [...content.matchAll(/<script\b[^>]*>/gi)];
const closes = [...content.matchAll(/<\/script>/gi)];

console.log(`Найдено открывающих <script>: ${opens.length}`);
console.log(`Найдено закрывающих </script>: ${closes.length}\n`);

closes.forEach((m, idx) => {
  const line = content.slice(0, m.index).split('\n').length;
  console.log(`Тег </script> #${idx + 1} находится на СТРОКЕ ${line}`);
  const snippet = content.slice(Math.max(0, m.index - 60), m.index + 80).replace(/\r?\n/g, ' ');
  console.log(`  Контекст: "...${snippet}..."\n`);
});
