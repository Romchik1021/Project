const fs = require('fs');
const html = fs.readFileSync('index.html', 'utf8');

function searchMatches(pattern, title) {
  console.log(`=== ${title} ===`);
  const lines = html.split('\n');
  let count = 0;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(pattern)) {
      console.log(`Line ${i + 1}: ${lines[i].trim().slice(0, 140)}`);
      count++;
      if (count >= 5) break;
    }
  }
  if (count === 0) console.log('No matches');
}

searchMatches("activeApp === 'bank'", "Bank App");
searchMatches("Терминал ГРЗ", "MREO Terminal");
searchMatches("Ловец номеров", "Plate Catcher");
searchMatches("Оснащение и цех", "Equipment & Skills");
searchMatches("Навыки Перекупа", "Perks Tab");
searchMatches("Контейнеры", "Containers");
searchMatches("ГАРАЖИ", "Garages Header");
searchMatches("Бардачок", "Glovebox Button");
searchMatches("isBargainOpen", "Bargain Modal");
searchMatches("Саня", "Player Name Default");
searchMatches("Кабан", "Player Nickname Default");
