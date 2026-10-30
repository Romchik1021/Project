const fs = require('fs');

let html = fs.readFileSync('index.html', 'utf8');

// 1. Update handleImportSave and handleExecuteFullReset
const p1_start_str = 'const handleExecuteFullReset = () => {';
const p1_start = html.indexOf(p1_start_str);
if (p1_start === -1) throw new Error('p1_start not found');

const p1_end_str = 'const handleRestartTutorial = () => {';
const p1_end = html.indexOf(p1_end_str, p1_start);
if (p1_end === -1) throw new Error('p1_end not found');

const p1_replacement = `const handleExecuteFullReset = () => {
        try {
          localStorage.removeItem(SAVE_KEY);
          localStorage.removeItem(SAVE_BACKUP_KEY);
          localStorage.removeItem('reseller_tutorial_completed');
          localStorage.removeItem('baryga_notifications_v2');
          for (let i = localStorage.length - 1; i >= 0; i--) {
            const k = localStorage.key(i);
            if (k && (k.startsWith('baryga_') || k.startsWith('reseller_') || k.includes('save') || k.includes('tutorial'))) {
              localStorage.removeItem(k);
            }
          }
        } catch (e) {
          console.warn('Ошибка очистки сохранений:', e);
        }
        setResetGameModalOpen(false);
        if (typeof window.reloadGame === 'function') {
          window.reloadGame();
        } else if (typeof window.__resetGameInstance === 'function') {
          window.__resetGameInstance();
        } else {
          try {
            window.location.reload();
          } catch (_) {}
        }
      };

      `;

html = html.slice(0, p1_start) + p1_replacement + html.slice(p1_end);

// Also replace window.location.reload() in handleImportSave
const import_reload_str = `setTimeout(() => {
            window.location.reload();
          }, 600);`;
const import_reload_idx = html.indexOf(import_reload_str);
if (import_reload_idx !== -1) {
  const import_replacement = `setTimeout(() => {
            if (typeof window.reloadGame === 'function') {
              window.reloadGame();
            } else if (typeof window.__resetGameInstance === 'function') {
              window.__resetGameInstance();
            } else {
              try { window.location.reload(); } catch (_) {}
            }
          }, 400);`;
  html = html.slice(0, import_reload_idx) + import_replacement + html.slice(import_reload_idx + import_reload_str.length);
}

// 2. Replace ErrorBoundary reload buttons and ReactDOM.render with GameRoot
const p2_start_str = '<div className="flex gap-2">\n                <button\n                  onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}';
let p2_start = html.indexOf(p2_start_str);
if (p2_start === -1) {
  // Try CRLF matching
  p2_start = html.indexOf('<div className="flex gap-2">');
  const targetSub = html.slice(p2_start, p2_start + 400);
  console.log('Target sub:', targetSub);
}

const render_root_str = 'root.render(';
const render_root_idx = html.lastIndexOf(render_root_str);
if (render_root_idx === -1) throw new Error('render_root_idx not found');
const script_end_idx = html.indexOf('</script>', render_root_idx);

const eb_replacement = `<div className="flex gap-2">
                <button
                  onClick={() => {
                    this.setState({ hasError: false, error: null });
                    if (typeof window.reloadGame === 'function') {
                      window.reloadGame();
                    } else {
                      try { window.location.reload(); } catch (_) {}
                    }
                  }}
                  className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs active:scale-95 transition"
                >
                  Перезапустить
                </button>
                <button
                  onClick={() => {
                    try {
                      localStorage.clear();
                    } catch (e) {}
                    this.setState({ hasError: false, error: null });
                    if (typeof window.reloadGame === 'function') {
                      window.reloadGame();
                    } else {
                      try { window.location.reload(); } catch (_) {}
                    }
                  }}
                  className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs active:scale-95 transition"
                >
                  Сбросить кэш
                </button>
              </div>
            </div>
          );
        }
        return this.props.children;
      }
    }

    // Безопасный корневой менеджер экземпляра игры без вызова location.reload() в Android WebView
    window.reloadGame = function() {
      if (typeof window.__resetGameInstance === 'function') {
        window.__resetGameInstance();
        return;
      }
      try {
        window.location.reload();
      } catch (_) {}
    };

    function GameRoot() {
      const [appKey, setAppKey] = useState(0);

      useEffect(() => {
        window.__resetGameInstance = () => {
          setAppKey(prev => prev + 1);
        };
        window.reloadGame = window.__resetGameInstance;
        return () => {
          delete window.__resetGameInstance;
        };
      }, []);

      return (
        <ErrorBoundary key={appKey}>
          <App key={appKey} />
        </ErrorBoundary>
      );
    }

    const rootElement = document.getElementById('root');
    const root = ReactDOM.createRoot(rootElement);
    root.render(<GameRoot />);
  `;

// Find where ErrorBoundary button div starts
const eb_div_str = '<div className="flex gap-2">';
const eb_div_idx = html.lastIndexOf(eb_div_str);

html = html.slice(0, eb_div_idx) + eb_replacement + html.slice(script_end_idx);

fs.writeFileSync('index.html', html, 'utf8');
console.log('Successfully updated index.html with GameRoot and safe reloadGame!');
