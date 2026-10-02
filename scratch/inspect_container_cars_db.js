const fs = require('fs');
const s = fs.readFileSync('index.html', 'utf8');

const regex = /CONTAINER_AUCTION_CARS_DB\s*=\s*\{([\s\S]*?)\n\s*\};/;
const m = regex.exec(s);
if (m) {
  const content = m[1];
  const cats = ['budget', 'comfort', 'business', 'premium', 'sport', 'luxury'];
  cats.forEach(c => {
    const r = new RegExp(`${c}:\\s*\\[([\\s\\S]*?)\\]`, 'm');
    const cm = r.exec(content);
    if (cm) {
      console.log(`=== ${c.toUpperCase()} ===`);
      const carR = /make:\s*'([^']+)',\s*model:\s*'([^']+)'(?:.*?mult:\s*([\d\.]+))?/g;
      let carM;
      while ((carM = carR.exec(cm[1])) !== null) {
        console.log(`  ${carM[1]} ${carM[2]} (mult: ${carM[3] || 'none'})`);
      }
    }
  });
}
