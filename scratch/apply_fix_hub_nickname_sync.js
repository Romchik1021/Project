const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '..', 'index.html');
const raw = fs.readFileSync(filePath, 'utf8');
const isCrlf = raw.includes('\r\n');
const lines = raw.split(/\r?\n/);

// 1. Locate the Hub profile header markup (around line 23375-23390)
const hubMarkupStart = lines.findIndex(l => l.includes('{/* Имя, рейтинг, прозвище */}'));
if (hubMarkupStart === -1) {
  console.error('Hub markup start comment not found!');
  process.exit(1);
}

// Find the star rating line: ★ {(player.rep || 5.0).toFixed(1)}
const repLineIdx = lines.findIndex((l, i) => i > hubMarkupStart && i < hubMarkupStart + 20 && l.includes('★ {(player.rep'));
if (repLineIdx === -1) {
  console.error('Rep line not found in Hub markup!');
  process.exit(1);
}

// Find closing tag </div> of items-baseline
const containerEndIdx = lines.findIndex((l, i) => i > repLineIdx && i < repLineIdx + 5 && l.includes('</div>'));

// Replacement block for lines from hubMarkupStart to containerEndIdx
const replacementHub = [
  "                          {/* Имя, рейтинг, прозвище */} ",
  "                          <div className=\"min-w-0 flex-1\">",
  "                            <div className=\"flex items-baseline gap-1.5 min-w-0 flex-wrap\">",
  "                              <div className=\"flex items-center gap-1 min-w-0 max-w-[170px] sm:max-w-[240px]\">",
  "                                <span className=\"font-bold text-slate-100 text-sm truncate\" title={player.name || 'Перекуп'}>",
  "                                  {player.name || 'Перекуп'}",
  "                                </span>",
  "                              </div>",
  "                              <span className=\"text-[11px] font-bold text-amber-400 flex items-center shrink-0\">",
  "                                ★ {Number(player.rep || player.rating || 3.3).toFixed(1)}",
  "                              </span>",
  "                            </div>"
];

lines.splice(hubMarkupStart, containerEndIdx - hubMarkupStart + 1, ...replacementHub);

// 2. Also ensure RegistrationModal uses generator by default instead of static Саня / Кабан
const regModalIdx = lines.findIndex(l => l.includes('function RegistrationModal('));
if (regModalIdx !== -1) {
  const firstLineIdx = lines.findIndex((l, i) => i > regModalIdx && i < regModalIdx + 5 && l.includes("const [firstName, setFirstName] = useState('Саня');"));
  if (firstLineIdx !== -1) {
    lines[firstLineIdx] = "      const [firstName, setFirstName] = useState(() => (typeof FIRST_NAMES !== 'undefined' ? FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)] : 'Саня'));";
  }
  const nickLineIdx = lines.findIndex((l, i) => i > regModalIdx && i < regModalIdx + 5 && l.includes("const [nickname, setNickname] = useState('Кабан');"));
  if (nickLineIdx !== -1) {
    lines[nickLineIdx] = "      const [nickname, setNickname] = useState(() => (typeof CALLSIGNS !== 'undefined' ? CALLSIGNS[Math.floor(Math.random() * CALLSIGNS.length)] : 'Кабан'));";
  }
}

// 3. Ensure handleSavePlayerNickname correctly updates firstName and nickname in all formats
const saveFnIdx = lines.findIndex(l => l.includes('const handleSavePlayerNickname = () => {'));
if (saveFnIdx !== -1) {
  const partsIdx = lines.findIndex((l, i) => i > saveFnIdx && i < saveFnIdx + 20 && l.includes("const parts = finalName.split('«');"));
  if (partsIdx !== -1) {
    const nextBracketIdx = lines.findIndex((l, i) => i > partsIdx && i < partsIdx + 10 && l.includes('return next;'));
    if (nextBracketIdx !== -1) {
      const fixedParts = [
        "          if (finalName.includes('«') && finalName.includes('»')) {",
        "            const parts = finalName.split('«');",
        "            next.firstName = parts[0].trim() || 'Перекуп';",
        "            next.nickname = parts[1].replace('»', '').trim() || '';",
        "          } else {",
        "            const parts = finalName.split(' ');",
        "            next.firstName = parts[0] || finalName;",
        "            next.nickname = parts.slice(1).join(' ') || '';",
        "          }"
      ];
      lines.splice(partsIdx - 1, nextBracketIdx - (partsIdx - 1), ...fixedParts);
    }
  }
}

const sep = isCrlf ? '\r\n' : '\n';
fs.writeFileSync(filePath, lines.join(sep), 'utf8');
console.log('✓ Successfully synchronized Hub player nickname to dynamic player.name');
