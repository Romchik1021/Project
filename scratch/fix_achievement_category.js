const fs = require('fs');
const path = require('path');

const indexHtmlPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexHtmlPath, 'utf8');
const isCrlf = content.includes('\r\n');

function norm(str) {
  return str.replace(/\r\n/g, '\n');
}

let nContent = norm(content);

// 1. Update getNotificationCategory and resolveNotifCategory and getCategoryIcon
const oldHelpers = `      const getNotificationCategory = (title, desc) => {
        const t = ((title || '') + ' ' + (desc || '')).toLowerCase();
        if (t.includes('деньги') || t.includes('₽') || t.includes('куш') || t.includes('доход') || t.includes('банк') || t.includes('задаток') || t.includes('выручено') || t.includes('навар') || t.includes('оплат')) return 'money';
        if (t.includes('авто') || t.includes('машин') || t.includes('лот') || t.includes('гараж') || t.includes('куплен') || t.includes('продан') || t.includes('бронь')) return 'car';
        if (t.includes('дефект') || t.includes('ошибк') || t.includes('чек') || t.includes('врезка') || t.includes('распил') || t.includes('шпакл') || t.includes('чс') || t.includes('блок') || t.includes('обман') || t.includes('штраф') || t.includes('запрет') || t.includes('ловушк')) return 'warning';
        if (t.includes('уровень') || t.includes('xp') || t.includes('навык') || t.includes('бафф') || t.includes('побед') || t.includes('достижен') || t.includes('очк')) return 'reward';
        if (t.includes('поездк') || t.includes('билет') || t.includes('город') || t.includes('рейс') || t.includes('самолет') || t.includes('поезд') || t.includes('пути')) return 'travel';
        if (t.includes('вызов') || t.includes('звонил') || t.includes('звонок') || t.includes('пропущен')) return 'phone';
        return 'system';
      };

      const resolveNotifCategory = (item) => {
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

const newHelpers = `      const getNotificationCategory = (title, desc) => {
        const t = ((title || '') + ' ' + (desc || '')).toLowerCase();
        // 1. Награды и достижения ВСЕГДА идут первым приоритетом (не путать с денежными сделками!)
        if (t.includes('достижен') || t.includes('🏆') || t.includes('наград') || t.includes('новый уровень') || t.includes('курс заверш') || t.includes('бафф') || t.includes('xp')) return 'reward';
        // 2. Звонки
        if (t.includes('вызов') || t.includes('звонил') || t.includes('звонок') || t.includes('пропущен') || t.includes('телефон')) return 'call';
        // 3. Сервис и технические предупреждения
        if (t.includes('дефект') || t.includes('ошибк') || t.includes('чек') || t.includes('врезка') || t.includes('распил') || t.includes('шпакл') || t.includes('чс') || t.includes('блок') || t.includes('обман') || t.includes('штраф') || t.includes('запрет') || t.includes('ловушк') || t.includes('сервис') || t.includes('сто') || t.includes('ремонт')) return 'service';
        // 4. Сделки купли/продажи авто и навар
        if (t.includes('продан') || t.includes('куплен') || t.includes('сделк') || t.includes('навар') || t.includes('выкуп') || t.includes('клиент забрал') || t.includes('ништяк продан') || t.includes('продано перекупам') || t.includes('задаток') || t.includes('выручен') || t.includes('куш') || t.includes('доход') || t.includes('банк')) return 'deal';
        if (t.includes('авто') || t.includes('машин') || t.includes('лот') || t.includes('гараж') || t.includes('бронь') || t.includes('поездк') || t.includes('билет') || t.includes('город') || t.includes('рейс') || t.includes('самолет') || t.includes('поезд') || t.includes('пути') || t.includes('рынок')) return 'market';
        return 'market';
      };

      const resolveNotifCategory = (item) => {
        if (!item) return 'market';
        const t = ((item.title || '') + ' ' + (item.desc || '')).toLowerCase();
        // 1. Достижения и награды (включая сохраненные в localStorage старые записи)
        if (t.includes('достижен') || t.includes('🏆') || t.includes('наград') || t.includes('новый уровень') || t.includes('курс заверш') || t.includes('бафф') || t.includes('xp')) {
          return 'reward';
        }
        // 2. Звонки
        if (t.includes('вызов') || t.includes('звон') || t.includes('звонил') || t.includes('пропущен') || t.includes('телефон')) {
          return 'call';
        }
        // 3. Сервис / дефекты / штрафы
        if (t.includes('дефект') || t.includes('сервис') || t.includes('сто') || t.includes('ремонт') || t.includes('чек') || t.includes('штраф') || t.includes('обман') || t.includes('чс') || t.includes('запрет')) {
          return 'service';
        }
        // 4. Сделки купли/продажи
        if (t.includes('продан') || t.includes('куплен') || t.includes('сделк') || t.includes('навар') || t.includes('выкуп') || t.includes('клиент забрал') || t.includes('ништяк продан') || t.includes('продано перекупам') || t.includes('задаток') || t.includes('выручен')) {
          return 'deal';
        }
        // 5. Fallback по исходному полю category
        const c = item.category;
        if (c === 'reward') return 'reward';
        if (c === 'deal') return 'deal';
        if (c === 'call' || c === 'phone') return 'call';
        if (c === 'service' || c === 'warning') return 'service';
        if (c === 'market' || c === 'car' || c === 'travel') return 'market';
        if (c === 'money') return 'deal';
        return 'market';
      };

      const getCategoryIcon = (cat) => {
        switch (cat) {
          case 'deal':
          case 'money': return { icon: 'fa-solid fa-handshake', bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/40', badge: 'Сделка' };
          case 'call':
          case 'phone': return { icon: 'fa-solid fa-phone', bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/40', badge: 'Звонок' };
          case 'reward': return { icon: 'fa-solid fa-trophy', bg: 'bg-amber-500/20', text: 'text-amber-400', border: 'border-amber-500/40', badge: 'Награда' };
          case 'market':
          case 'car': return { icon: 'fa-solid fa-car', bg: 'bg-sky-500/20', text: 'text-sky-400', border: 'border-sky-500/40', badge: 'Рынок' };
          case 'service':
          case 'warning': return { icon: 'fa-solid fa-wrench', bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/40', badge: 'Сервис' };
          case 'travel': return { icon: 'fa-solid fa-plane-departure', bg: 'bg-purple-500/20', text: 'text-purple-400', border: 'border-purple-500/40', badge: 'Рейс' };
          default: return { icon: 'fa-solid fa-bell', bg: 'bg-slate-500/20', text: 'text-slate-300', border: 'border-slate-500/40', badge: 'Инфо' };
        }
      };`;

if (!nContent.includes(oldHelpers)) {
  console.error('oldHelpers not found in index.html!');
  process.exit(1);
}
nContent = nContent.replace(oldHelpers, newHelpers);
console.log('✓ Updated category helpers');

// 2. Update Drawer tabs and filtering
const oldTabsAndFilter = `            const filteredNotifications = (notifications || []).filter(item => {
              if (notifFilter === 'all') return true;
              const cat = resolveNotifCategory(item);
              if (notifFilter === 'deal') return cat === 'deal' || item.category === 'deal' || item.category === 'money';
              if (notifFilter === 'call') return cat === 'call' || item.category === 'call' || item.category === 'phone';
              if (notifFilter === 'market') return cat === 'market' || item.category === 'market' || item.category === 'car' || item.category === 'travel' || item.category === 'service' || cat === 'service';
              if (notifFilter === 'service') return cat === 'service' || item.category === 'service';
              return true;
            });`;

const newTabsAndFilter = `            const filteredNotifications = (notifications || []).filter(item => {
              if (notifFilter === 'all') return true;
              const cat = resolveNotifCategory(item);
              if (notifFilter === 'deal') return cat === 'deal';
              if (notifFilter === 'call') return cat === 'call';
              if (notifFilter === 'market') return cat === 'market' || cat === 'service';
              if (notifFilter === 'reward') return cat === 'reward';
              if (notifFilter === 'service') return cat === 'service';
              return true;
            });`;

if (!nContent.includes(oldTabsAndFilter)) {
  console.error('oldTabsAndFilter not found in index.html!');
  process.exit(1);
}
nContent = nContent.replace(oldTabsAndFilter, newTabsAndFilter);
console.log('✓ Updated filteredNotifications');

// 3. Update tabs list to include 'Награды'
const oldTabList = `                  {/* Фильтры категорий (Вкладки) */}
                  <div className="px-3.5 sm:px-4 py-2.5 bg-slate-900/90 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                    {[
                      { id: 'all', label: \`Все (\${(notifications || []).length})\` },
                      { id: 'deal', label: 'Сделки' },
                      { id: 'call', label: 'Звонки' },
                      { id: 'market', label: 'Рынок' },
                    ].map(tab => {`;

const newTabList = `                  {/* Фильтры категорий (Вкладки) */}
                  <div className="px-3.5 sm:px-4 py-2.5 bg-slate-900/90 border-b border-slate-800/80 flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0">
                    {[
                      { id: 'all', label: \`Все (\${(notifications || []).length})\` },
                      { id: 'deal', label: 'Сделки' },
                      { id: 'call', label: 'Звонки' },
                      { id: 'market', label: 'Рынок' },
                      { id: 'reward', label: 'Награды' },
                    ].map(tab => {`;

if (!nContent.includes(oldTabList)) {
  console.error('oldTabList not found in index.html!');
  process.exit(1);
}
nContent = nContent.replace(oldTabList, newTabList);
console.log('✓ Updated tabList to include Награды');

// 4. Update card color config for 'reward'
const oldCardColor = `                        let unreadBorder = 'border-sky-500/60 shadow-sky-950/20';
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
                        }`;

const newCardColor = `                        let unreadBorder = 'border-sky-500/60 shadow-sky-950/20';
                        let pingColor = 'bg-sky-400';
                        if (cat === 'deal') {
                          unreadBorder = 'border-emerald-500/60 shadow-emerald-950/20';
                          pingColor = 'bg-emerald-400';
                        } else if (cat === 'call') {
                          unreadBorder = 'border-amber-500/60 shadow-amber-950/20';
                          pingColor = 'bg-amber-400';
                        } else if (cat === 'reward') {
                          unreadBorder = 'border-amber-500/60 shadow-amber-950/20';
                          pingColor = 'bg-amber-400';
                        } else if (cat === 'market') {
                          unreadBorder = 'border-sky-500/60 shadow-sky-950/20';
                          pingColor = 'bg-sky-400';
                        }`;

if (!nContent.includes(oldCardColor)) {
  console.error('oldCardColor not found in index.html!');
  process.exit(1);
}
nContent = nContent.replace(oldCardColor, newCardColor);
console.log('✓ Updated card color for reward');

const finalContent = isCrlf ? nContent.replace(/\n/g, '\r\n') : nContent;
fs.writeFileSync(indexHtmlPath, finalContent, 'utf8');
console.log('✓ Saved updated index.html successfully!');
