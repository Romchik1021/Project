const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '..', 'index.html');
const raw = fs.readFileSync(filePath, 'utf8');
const isCrlf = raw.includes('\r\n');
const lines = raw.split(/\r?\n/);

// 1. Insert state & handlers after line containing: const [activeApp, setActiveApp] = useState('home');
const targetLineIndex1 = lines.findIndex(l => l.includes("const [activeApp, setActiveApp] = useState('home');"));
if (targetLineIndex1 === -1) {
  console.error('Target 1 line not found!');
  process.exit(1);
}

const stateLines = [
  "      const [playerNicknameInput, setPlayerNicknameInput] = useState(() => (player && player.name) ? player.name : 'Перекуп');",
  "",
  "      useEffect(() => {",
  "        if (activeApp === 'settings' && player && player.name) {",
  "          setPlayerNicknameInput(player.name);",
  "        }",
  "      }, [activeApp, player?.name]);",
  "",
  "      const handleSavePlayerNickname = () => {",
  "        const trimmed = (playerNicknameInput || '').trim();",
  "        const finalName = trimmed.length > 0 ? trimmed.slice(0, 18) : 'Перекуп';",
  "        if (sfx?.playTap) sfx.playTap();",
  "        setPlayerNicknameInput(finalName);",
  "",
  "        setPlayer(prev => {",
  "          if (!prev) return prev;",
  "          const next = { ...prev, name: finalName };",
  "          if (finalName.includes('«') && finalName.includes('»')) {",
  "            const parts = finalName.split('«');",
  "            next.firstName = parts[0].trim() || next.firstName;",
  "            next.nickname = parts[1].replace('»', '').trim() || next.nickname;",
  "          }",
  "          return next;",
  "        });",
  "",
  "        try {",
  "          localStorage.setItem('baryga_save_v1', JSON.stringify({ name: finalName, updatedAt: Date.now() }));",
  "        } catch (e) {}",
  "",
  "        if (typeof window.saveGameToStorage === 'function') {",
  "          try { window.saveGameToStorage(); } catch (e) {}",
  "        }",
  "        if (typeof showPush === 'function') {",
  "          showPush('Профиль сохранён', `Позывной обновлён: ${finalName}`);",
  "        }",
  "      };",
  "",
  "      const handleRandomizePlayerNickname = () => {",
  "        if (sfx?.playDice) {",
  "          sfx.playDice();",
  "        } else if (sfx?.playTap) {",
  "          sfx.playTap();",
  "        }",
  "        if (typeof RANDOM_NAMES !== 'undefined' && Array.isArray(RANDOM_NAMES) && RANDOM_NAMES.length > 0) {",
  "          const randomIndex = Math.floor(Math.random() * RANDOM_NAMES.length);",
  "          const picked = RANDOM_NAMES[randomIndex];",
  "          setPlayerNicknameInput(picked);",
  "        }",
  "      };"
];

// Insert after targetLineIndex1
lines.splice(targetLineIndex1 + 1, 0, ...stateLines);

// 2. Insert JSX card right before {/* 1. ТЕМЫ ОФОРМЛЕНИЯ */}
const targetLineIndex2 = lines.findIndex(l => l.includes('{/* 1. ТЕМЫ ОФОРМЛЕНИЯ */}'));
if (targetLineIndex2 === -1) {
  console.error('Target 2 line not found!');
  process.exit(1);
}

const cardLines = [
  "                  {/* КАРТОЧКА ПРОФИЛЯ / ПОЗЫВНОГО ИГРОКА */}",
  "                  {(() => {",
  "                    const normalizedCurrent = ((player && player.name) ? player.name : 'Перекуп').trim();",
  "                    const normalizedInput = (playerNicknameInput || '').trim() || 'Перекуп';",
  "                    const isNicknameChanged = normalizedInput !== normalizedCurrent;",
  "",
  "                    return (",
  "                      <section className=\"bg-[#0f172a]/70 border border-slate-800/90 rounded-2xl p-3.5 shadow-lg space-y-2.5 settings-card\">",
  "                        <div className=\"text-[10px] font-black tracking-wider uppercase text-slate-400 flex items-center justify-between\">",
  "                          <span className=\"flex items-center gap-1.5\">",
  "                            <i className=\"fa-solid fa-id-card text-amber-400\"></i>",
  "                            <span>Позывной игрока</span>",
  "                          </span>",
  "                          <span className=\"text-[9px] text-slate-400 font-mono font-bold\">",
  "                            {(playerNicknameInput || '').length}/18",
  "                          </span>",
  "                        </div>",
  "                        <div className=\"flex items-center gap-2\">",
  "                          <div className=\"relative flex-1\">",
  "                            <input",
  "                              type=\"text\"",
  "                              maxLength={18}",
  "                              value={playerNicknameInput}",
  "                              onChange={(e) => {",
  "                                setPlayerNicknameInput(e.target.value.slice(0, 18));",
  "                              }}",
  "                              onBlur={() => {",
  "                                if (!playerNicknameInput || !playerNicknameInput.trim()) {",
  "                                  setPlayerNicknameInput('Перекуп');",
  "                                }",
  "                              }}",
  "                              placeholder=\"Позывной (например, Перекуп)\"",
  "                              className=\"w-full bg-[#070b14] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 font-medium focus:outline-none focus:border-amber-400/80 transition\"",
  "                            />",
  "                          </div>",
  "                          <button",
  "                            type=\"button\"",
  "                            onClick={handleRandomizePlayerNickname}",
  "                            title=\"Случайный позывной\"",
  "                            className=\"w-9 h-9 flex items-center justify-center rounded-xl border border-slate-800 bg-[#070b14] hover:bg-slate-800 hover:border-amber-400/50 text-sm active:scale-95 transition shrink-0\"",
  "                          >",
  "                            🎲",
  "                          </button>",
  "                          <button",
  "                            type=\"button\"",
  "                            disabled={!isNicknameChanged}",
  "                            onClick={handleSavePlayerNickname}",
  "                            title={isNicknameChanged ? 'Сохранить новый позывной' : 'Позывной не изменён'}",
  "                            className={`px-3 py-2 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1.5 ${",
  "                              isNicknameChanged",
  "                                ? 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md shadow-amber-400/20 active:scale-95 cursor-pointer'",
  "                                : 'bg-slate-800/60 text-slate-500 border border-slate-800/80 cursor-not-allowed opacity-50'",
  "                            }`}",
  "                          >",
  "                            <i className=\"fa-solid fa-check text-[11px]\"></i>",
  "                            <span>✓ Сохранить</span>",
  "                          </button>",
  "                        </div>",
  "                      </section>",
  "                    );",
  "                  })()}",
  ""
];

// Insert before targetLineIndex2
lines.splice(targetLineIndex2, 0, ...cardLines);

const sep = isCrlf ? '\r\n' : '\n';
fs.writeFileSync(filePath, lines.join(sep), 'utf8');
console.log('✓ Successfully applied player nickname card to index.html');
