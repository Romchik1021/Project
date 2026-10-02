const fs = require('fs');
const path = require('path');

const indexHtmlPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexHtmlPath, 'utf8');
const isCrlf = content.includes('\r\n');
const eol = isCrlf ? '\r\n' : '\n';

function norm(str) {
  return str.replace(/\r\n/g, '\n');
}

let normalizedContent = norm(content);

// 1. Update useState for notifications to include isUnread and add notifFilter state
const targetStateOld = `      const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
      const [selectedNotification, setSelectedNotification] = useState(null);
      const unreadNotificationsCount = (notifications || []).filter(n => !n.read).length;`;

const targetStateNew = `      const [isNotificationDrawerOpen, setIsNotificationDrawerOpen] = useState(false);
      const [selectedNotification, setSelectedNotification] = useState(null);
      const [notifFilter, setNotifFilter] = useState('all');
      const unreadNotificationsCount = (notifications || []).filter(n => n.isUnread === true || (n.isUnread === undefined && !n.read)).length;`;

if (!normalizedContent.includes(targetStateOld)) {
  console.error('Target state old not found!');
  process.exit(1);
}
normalizedContent = normalizedContent.replace(targetStateOld, targetStateNew);
console.log('✓ Replaced notification state declaration');

// 2. Update getNotificationCategory and getCategoryIcon, adding resolveNotifCategory
const targetCatOld = `      const getCategoryIcon = (cat) => {
        switch (cat) {
          case 'money': return { icon: 'fa-solid fa-wallet', bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/40' };
          case 'car': return { icon: 'fa-solid fa-car', bg: 'bg-sky-500/20', text: 'text-sky-400', border: 'border-sky-500/40' };
          case 'warning': return { icon: 'fa-solid fa-triangle-exclamation', bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/40' };
          case 'reward': return { icon: 'fa-solid fa-crown', bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/40' };
          case 'travel': return { icon: 'fa-solid fa-plane-departure', bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/40' };
          case 'phone': return { icon: 'fa-solid fa-phone-slash', bg: 'bg-rose-500/20', text: 'text-rose-400', border: 'border-rose-500/40' };
          default: return { icon: 'fa-solid fa-bell', bg: 'bg-slate-500/20', text: 'text-slate-300', border: 'border-slate-500/40' };
        }
      };`;

const targetCatNew = `      const resolveNotifCategory = (item) => {
        if (!item) return 'market';
        const c = item.category;
        if (c === 'deal' || c === 'call' || c === 'market' || c === 'service') return c;
        if (c === 'money') return 'deal';
        if (c === 'phone') return 'call';
        if (c === 'car' || c === 'travel') return 'market';
        const t = ((item.title || '') + ' ' + (item.desc || '')).toLowerCase();
        if (t.includes('вызов') || t.includes('звон') || t.includes('звонил')) return 'call';
        if (t.includes('деньги') || t.includes('₽') || t.includes('куш') || t.includes('доход') || t.includes('банк') || t.includes('задаток') || t.includes('выручено') || t.includes('навар') || t.includes('оплат') || t.includes('продан') || t.includes('куплен') || t.includes('сделк')) return 'deal';
        if (t.includes('дефект') || t.includes('сервис') || t.includes('сто') || t.includes('ремонт') || t.includes('чек') || t.includes('штраф')) return 'service';
        return 'market';
      };

      const getCategoryIcon = (cat) => {
        switch (cat) {
          case 'deal':
          case 'money': return { icon: 'fa-solid fa-handshake', bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/40', badge: 'Сделка' };
          case 'call':
          case 'phone': return { icon: 'fa-solid fa-phone', bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/40', badge: 'Звонок' };
          case 'market':
          case 'car': return { icon: 'fa-solid fa-car', bg: 'bg-sky-500/20', text: 'text-sky-400', border: 'border-sky-500/40', badge: 'Рынок' };
          case 'service':
          case 'warning': return { icon: 'fa-solid fa-wrench', bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/40', badge: 'Сервис' };
          case 'reward': return { icon: 'fa-solid fa-crown', bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/40', badge: 'Награда' };
          case 'travel': return { icon: 'fa-solid fa-plane-departure', bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/40', badge: 'Рейс' };
          default: return { icon: 'fa-solid fa-bell', bg: 'bg-slate-500/20', text: 'text-slate-300', border: 'border-slate-500/40', badge: 'Инфо' };
        }
      };`;

if (!normalizedContent.includes(targetCatOld)) {
  console.error('Target category functions not found!');
  process.exit(1);
}
normalizedContent = normalizedContent.replace(targetCatOld, targetCatNew);
console.log('✓ Updated getCategoryIcon and added resolveNotifCategory');

// 3. Update markNotificationRead and markAllNotificationsRead to set isUnread: false
const targetMarkOld = `      const markNotificationRead = (id) => {
        setNotifications(prev => {
          const next = (prev || []).map(n => n.id === id ? { ...n, read: true } : n);
          try { localStorage.setItem('baryga_notifications_v2', JSON.stringify(next)); } catch (e) { }
          return next;
        });
      };

      const markAllNotificationsRead = () => {
        setNotifications(prev => {
          const next = (prev || []).map(n => ({ ...n, read: true }));
          try { localStorage.setItem('baryga_notifications_v2', JSON.stringify(next)); } catch (e) { }
          return next;
        });
      };`;

const targetMarkNew = `      const markNotificationRead = (id) => {
        setNotifications(prev => {
          const next = (prev || []).map(n => n.id === id ? { ...n, read: true, isUnread: false } : n);
          try { localStorage.setItem('baryga_notifications_v2', JSON.stringify(next)); } catch (e) { }
          return next;
        });
      };

      const markAllNotificationsRead = () => {
        setNotifications(prev => {
          const next = (prev || []).map(n => ({ ...n, read: true, isUnread: false }));
          try { localStorage.setItem('baryga_notifications_v2', JSON.stringify(next)); } catch (e) { }
          return next;
        });
      };`;

if (!normalizedContent.includes(targetMarkOld)) {
  console.error('Target markNotificationRead functions not found!');
  process.exit(1);
}
normalizedContent = normalizedContent.replace(targetMarkOld, targetMarkNew);
console.log('✓ Updated markNotificationRead and markAllNotificationsRead');

// 4. Update the Notification Drawer markup
const startMarker = `{/* ШТОРКА / ЦЕНТР УВЕДОМЛЕНИЙ */}`;
const endMarker = `{/* МОДАЛЬНОЕ ОКНО ПОДРОБНОГО ЧТЕНИЯ УВЕДОМЛЕНИЯ */}`;

const startIdx = normalizedContent.indexOf(startMarker);
const endIdx = normalizedContent.indexOf(endMarker);

if (startIdx === -1 || endIdx === -1 || endIdx <= startIdx) {
  console.error('Drawer markers not found or invalid!');
  process.exit(1);
}

const newDrawerJSX = `{/* ШТОРКА / ЦЕНТР УВЕДОМЛЕНИЙ (NotificationDrawer) */}
          {isNotificationDrawerOpen && (() => {
            const unreadCount = unreadNotificationsCount;
            const handleMarkAllAsRead = markAllNotificationsRead;
            const handleClearNotifications = clearAllNotifications;
            const handleCloseNotifications = () => setIsNotificationDrawerOpen(false);

            const filteredNotifications = (notifications || []).filter(item => {
              if (notifFilter === 'all') return true;
              const cat = resolveNotifCategory(item);
              if (notifFilter === 'deal') return cat === 'deal' || item.category === 'deal' || item.category === 'money';
              if (notifFilter === 'call') return cat === 'call' || item.category === 'call' || item.category === 'phone';
              if (notifFilter === 'market') return cat === 'market' || item.category === 'market' || item.category === 'car' || item.category === 'travel' || item.category === 'service' || cat === 'service';
              if (notifFilter === 'service') return cat === 'service' || item.category === 'service';
              return true;
            });

            return (
              <div
                onClick={handleCloseNotifications}
                className="fixed inset-0 z-[85] bg-black/60 backdrop-blur-sm flex flex-col justify-start animate-fadeIn"
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="notif-drawer-panel w-full max-w-lg mx-auto bg-slate-900 border-b border-x border-slate-700 rounded-b-3xl shadow-2xl flex flex-col max-h-[85vh] animate-slideDown overflow-hidden"
                >
                  {/* Верхняя ручка для свайпа / закрытия */}
                  <div
                    onClick={handleCloseNotifications}
                    className="w-12 h-1.5 bg-slate-600/70 hover:bg-slate-500 rounded-full mx-auto my-2.5 cursor-pointer transition shrink-0"
                    title="Закрыть"
                  ></div>

                  {/* Шапка шторки (Header) */}
                  <header className="p-3.5 sm:p-4 bg-slate-900/95 border-b border-slate-800/80 flex items-center justify-between gap-3 shrink-0">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 text-base shrink-0 shadow-inner">
                        <i className="fa-solid fa-bell"></i>
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h2 className="text-sm sm:text-base font-extrabold text-white tracking-wide truncate">
                            Уведомления
                          </h2>
                          {unreadCount > 0 && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 border border-amber-500/40 text-amber-300 animate-pulse shrink-0">
                              +{unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-400 truncate mt-0.5">
                          Сделки, звонки и события рынка
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        disabled={unreadCount === 0}
                        className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-30 border border-slate-700/60 text-slate-300 hover:text-sky-300 flex items-center justify-center text-xs transition active:scale-95 shadow-sm"
                        title="Прочитать все"
                      >
                        <i className="fa-solid fa-check-double"></i>
                      </button>

                      <button
                        type="button"
                        onClick={handleClearNotifications}
                        disabled={!notifications || notifications.length === 0}
                        className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-rose-950/40 disabled:opacity-30 border border-slate-700/60 hover:border-rose-500/40 text-slate-300 hover:text-rose-400 flex items-center justify-center text-xs transition active:scale-95 shadow-sm"
                        title="Очистить историю"
                      >
                        <i className="fa-solid fa-trash-can"></i>
                      </button>

                      <button
                        type="button"
                        onClick={handleCloseNotifications}
                        className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700/60 text-slate-400 hover:text-white flex items-center justify-center text-xs transition active:scale-95 shadow-sm ml-1"
                        title="Закрыть"
                      >
                        <i className="fa-solid fa-xmark text-sm"></i>
                      </button>
                    </div>
                  </header>

                  {/* Фильтры категорий (Вкладки) */}
                  <div className="px-3.5 sm:px-4 py-2.5 bg-slate-900/90 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                    {[
                      { id: 'all', label: \`Все (\${(notifications || []).length})\` },
                      { id: 'deal', label: 'Сделки' },
                      { id: 'call', label: 'Звонки' },
                      { id: 'market', label: 'Рынок' },
                    ].map(tab => {
                      const isActive = notifFilter === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setNotifFilter(tab.id)}
                          className={\`px-3 py-1.5 rounded-xl text-xs whitespace-nowrap border transition active:scale-95 shrink-0 \${
                            isActive
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
                              : 'bg-slate-800/80 text-slate-400 border-slate-700/50'
                          }\`}
                        >
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>

                  {/* Список уведомлений */}
                  <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-2.5 custom-scrollbar min-h-0">
                    {filteredNotifications.length === 0 ? (
                      <div className="py-14 px-4 text-center text-slate-500 space-y-3 flex flex-col items-center justify-center my-auto">
                        <div className="w-12 h-12 rounded-2xl bg-slate-800/60 border border-slate-700/50 text-slate-400 flex items-center justify-center text-xl shadow-inner">
                          <i className="fa-solid fa-bell-slash"></i>
                        </div>
                        <div className="space-y-1">
                          <div className="font-bold text-xs text-slate-300">Все уведомления очищены</div>
                          <div className="text-[10px] text-slate-500 max-w-xs mx-auto leading-relaxed">
                            Сделки, звонки и события рынка появятся здесь автоматически
                          </div>
                        </div>
                      </div>
                    ) : (
                      filteredNotifications.map(item => {
                        const isUnread = item.isUnread === true || (item.isUnread === undefined && !item.read);
                        const cat = resolveNotifCategory(item);
                        const catIcon = getCategoryIcon(cat);

                        let unreadBorder = 'border-sky-500/60 shadow-sky-950/20';
                        let pingColor = 'bg-sky-400';
                        if (cat === 'deal') {
                          unreadBorder = 'border-emerald-500/60 shadow-emerald-950/20';
                          pingColor = 'bg-emerald-400';
                        } else if (cat === 'call') {
                          unreadBorder = 'border-amber-500/60 shadow-amber-950/20';
                          pingColor = 'bg-amber-400';
                        } else if (cat === 'market') {
                          unreadBorder = 'border-sky-500/60 shadow-sky-950/20';
                          pingColor = 'bg-sky-400';
                        }

                        return (
                          <div
                            key={item.id}
                            onClick={() => {
                              markNotificationRead(item.id);
                              setSelectedNotification(item);
                            }}
                            className={\`notif-card p-3 sm:p-3.5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3 relative \${
                              isUnread
                                ? \`notif-card-unread bg-slate-850/95 \${unreadBorder} shadow-md opacity-100 hover:border-opacity-100\`
                                : 'bg-slate-950/60 border-slate-800/80 opacity-75 hover:opacity-100 hover:bg-slate-800/40'
                            }\`}
                          >
                            <div className={\`w-8 h-8 rounded-xl \${catIcon.bg} \${catIcon.text} \${catIcon.border} border flex items-center justify-center shrink-0 mt-0.5 shadow-inner\`}>
                              <i className={\`\${catIcon.icon} text-xs\`}></i>
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-1.5">
                                <div className="text-xs font-bold text-white truncate flex items-center gap-1.5 min-w-0">
                                  {isUnread && (
                                    <span className="relative flex h-2 w-2 shrink-0">
                                      <span className={\`w-2 h-2 rounded-full animate-ping absolute inline-flex h-full w-full \${pingColor} opacity-75\`}></span>
                                      <span className={\`relative inline-flex rounded-full h-2 w-2 \${pingColor}\`}></span>
                                    </span>
                                  )}
                                  <span className="truncate">{item.title}</span>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  <span className={\`text-[9px] px-1.5 py-0.2 rounded font-medium border \${catIcon.bg} \${catIcon.text} \${catIcon.border}\`}>
                                    {catIcon.badge}
                                  </span>
                                  <span className="text-[10px] text-slate-500 font-mono">{item.time}</span>
                                </div>
                              </div>
                              <div className="text-[11px] text-slate-300 leading-snug line-clamp-2 mt-1">
                                {item.desc}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => deleteNotification(item.id, e)}
                              className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg transition shrink-0 self-center opacity-60 hover:opacity-100 hover:bg-rose-500/10 active:scale-95"
                              title="Удалить"
                            >
                              <i className="fa-solid fa-xmark text-xs"></i>
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>

                  {/* Футер окна */}
                  <footer className="p-3 sm:px-4 bg-slate-900/95 border-t border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
                    <div className="text-[11px] text-slate-400 flex items-center gap-1.5 truncate">
                      <i className="fa-regular fa-clock text-slate-500 text-xs shrink-0"></i>
                      <span className="truncate">События хранятся 7 игровых дней</span>
                    </div>
                    <button
                      type="button"
                      onClick={handleMarkAllAsRead}
                      disabled={unreadCount === 0}
                      className="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 hover:text-amber-200 text-xs font-bold transition disabled:opacity-30 disabled:pointer-events-none shrink-0 flex items-center gap-1.5 active:scale-95 shadow-sm"
                      title="Прочитать все"
                    >
                      <i className="fa-solid fa-check-double text-[11px]"></i>
                      <span>Прочитать всё</span>
                    </button>
                  </footer>
                </div>
              </div>
            );
          })()}

          `;

normalizedContent = normalizedContent.slice(0, startIdx) + newDrawerJSX + normalizedContent.slice(endIdx);
console.log('✓ Replaced Notification Drawer JSX');

// Convert back to CRLF if file was CRLF
const finalContent = isCrlf ? normalizedContent.replace(/\n/g, '\r\n') : normalizedContent;

fs.writeFileSync(indexHtmlPath, finalContent, 'utf8');
console.log('✓ Saved updated index.html');
