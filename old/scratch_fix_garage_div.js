const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

const target = `                    {/* Заметный виджет энергии */}
                    <div className="z-10 flex items-center gap-2">
                      <EnergyWidget player={player} onBuyCoffee={handleBuyCoffee} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />
                    </div>
                    </div>
                  </div>`;

const targetNormalized = target.replace(/\r?\n/g, '\r\n');
const replacement = `                    {/* Заметный виджет энергии */}
                    <div className="z-10 flex items-center gap-2">
                      <EnergyWidget player={player} onBuyCoffee={handleBuyCoffee} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />
                    </div>
                  </div>`.replace(/\r?\n/g, '\r\n');

if (html.includes(targetNormalized)) {
  html = html.replace(targetNormalized, replacement);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('✅ Successfully removed extra </div> in garage header');
} else {
  console.log('Target not found, checking regex...');
  const reg = /<div className="z-10 flex items-center gap-2">\r?\n\s*<EnergyWidget player=\{player\}[^>]*\/>\r?\n\s*<\/div>\r?\n\s*<\/div>\r?\n\s*<\/div>/;
  if (reg.test(html)) {
    html = html.replace(reg, `<div className="z-10 flex items-center gap-2">\r\n                      <EnergyWidget player={player} onBuyCoffee={handleBuyCoffee} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />\r\n                    </div>\r\n                  </div>`);
    fs.writeFileSync('index.html', html, 'utf8');
    console.log('✅ Replaced with regex');
  } else {
    console.log('Regex did not match');
  }
}
