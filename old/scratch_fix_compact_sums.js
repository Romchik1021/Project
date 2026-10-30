const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

// Target 1: Screen "Навыки перекупа" / "Оснащение и цех"
const t1Old = `<div className="flex items-center gap-2.5 shrink-0">
                    <EnergyWidget showCash={false} player={player} onBuyCoffee={handleOpenEnergyRefill} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />
                    <span className="text-xs text-emerald-400 font-mono font-bold hidden sm:inline">{player.cash.toLocaleString()} ₽</span>
                  </div>`;
const t1New = `<div className="flex items-center gap-2.5 shrink-0">
                    <EnergyWidget showCash={false} player={player} onBuyCoffee={handleOpenEnergyRefill} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />
                  </div>`;

if (!content.includes(t1Old)) {
  console.error('Target 1 not found!');
  process.exit(1);
}
content = content.replace(t1Old, t1New);

// Target 2: Screen "Билеты & Перегон"
const t2Old = `<div className="flex items-center gap-2.5 shrink-0">
                    <EnergyWidget showCash={false} player={player} onBuyCoffee={handleOpenEnergyRefill} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />
                    <span className="text-xs text-slate-400 font-mono font-bold hidden sm:inline">{player.cash.toLocaleString()} ₽</span>
                  </div>`;
const t2New = `<div className="flex items-center gap-2.5 shrink-0">
                    <EnergyWidget showCash={false} player={player} onBuyCoffee={handleOpenEnergyRefill} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />
                  </div>`;

if (!content.includes(t2Old)) {
  console.error('Target 2 not found!');
  process.exit(1);
}
content = content.replace(t2Old, t2New);

// Target 3: Extra income modal tab toolbar
const t3Old = `<div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-black shadow-inner shrink-0">
                      <i className="fa-solid fa-wallet text-[11px]"></i>
                      <span>{player.cash.toLocaleString()} ₽</span>
                    </div>`;
const t3New = `<div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/90 border border-emerald-500/30 text-emerald-400 font-mono text-xs font-black shadow-inner shrink-0">
                      <i className="fa-solid fa-wallet text-[11px]"></i>
                      <span>{formatCompactNumber(player.cash)} ₽</span>
                    </div>`;

if (!content.includes(t3Old)) {
  console.error('Target 3 not found!');
  process.exit(1);
}
content = content.replace(t3Old, t3New);

// Target 4: Screen "Битва за контейнеры"
const t4Old = `<div className="flex items-center gap-3 shrink-0">
                      <EnergyWidget showCash={false} player={player} onBuyCoffee={handleOpenEnergyRefill} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />
                      <div className="hidden sm:flex flex-col items-end">
                        <span className="text-[9px] uppercase font-bold text-slate-400">Капитал</span>
                        <span className="text-xs font-black font-mono text-emerald-400">{player.cash.toLocaleString()} ₽</span>
                      </div>
                      {containerAuction.phase !== 'overflow_lock' && (`;
const t4New = `<div className="flex items-center gap-3 shrink-0">
                      <EnergyWidget showCash={false} player={player} onBuyCoffee={handleOpenEnergyRefill} energyLossEffect={energyLossEffect} onOpenStatement={() => setEnergyStatementState({ isOpen: true, day: 'all' })} />
                      {containerAuction.phase !== 'overflow_lock' && (`;

if (!content.includes(t4Old)) {
  console.error('Target 4 not found!');
  process.exit(1);
}
content = content.replace(t4Old, t4New);

fs.writeFileSync('index.html', content, 'utf8');
console.log('Successfully replaced all 4 targets in index.html');
