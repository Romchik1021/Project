const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');
const isCRLF = content.includes('\r\n');
const eol = isCRLF ? '\r\n' : '\n';

const targetBlock = `<button onClick={() => navigateToApp('settings')} title="Настройки" className="text-slate-400 hover:text-white text-sm">
                      <i className="fa-solid fa-gear"></i>
                    </button>`.replace(/\r?\n/g, eol);

const replacementBlock = `<button
                      onClick={() => { sfx.playTap(); navigateToApp('settings'); }}
                      title="Настройки игры"
                      className="w-8 h-8 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 hover:border-amber-500/50 text-slate-300 hover:text-amber-400 flex items-center justify-center text-base shadow-sm active:scale-95 transition group"
                    >
                      <i className="fa-solid fa-gear group-hover:rotate-45 transition-transform duration-300"></i>
                    </button>`.replace(/\r?\n/g, eol);

if (!content.includes(targetBlock)) {
  throw new Error('Could not find targetBlock in index.html');
}

content = content.replace(targetBlock, replacementBlock);
console.log('✓ Successfully updated settings button in profile header');

fs.writeFileSync('index.html', content, 'utf8');
console.log('✓ index.html saved. New length:', content.length);
