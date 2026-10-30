const fs = require('fs');

const path = 'index.html';
let content = fs.readFileSync(path, 'utf8');

fs.writeFileSync('index.html.bak_devmode', content, 'utf8');
console.log('🔧 Внедряем современный пульт разработчика Dev Studio 2.0...');

// ============================================================================
// 1. ИНЪЕКЦИЯ КОМПОНЕНТА DEV STUDIO В РАЗМЕТКУ НАСТРОЕК
// ============================================================================
const oldDevBlockRegex = /\{developerMode\s*&&\s*\([\s\S]*?Выдача ресурсов, уровня[\s\S]*?<\/div>\s*\)\s*\}/;

const newDevStudioJsx = `{developerMode && (
  <div className="mt-8 p-5 bg-slate-950/90 border border-amber-500/40 rounded-3xl shadow-2xl backdrop-blur-xl animate-fade-in text-white select-none">
    {/* Шапка пульта */}
    <div className="flex items-center justify-between pb-4 border-b border-slate-800">
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-mono text-sm font-black">
          &lt;/&gt;
        </div>
        <div>
          <h3 className="text-base font-black text-white tracking-wide flex items-center gap-2">
            Dev Studio 2.0
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono">DEBUG ACTIVE</span>
          </h3>
          <p className="text-[11px] text-slate-400">Тонкая настройка баланса, индивидуальных перков и симуляции</p>
        </div>
      </div>
      <button 
        onClick={() => setDeveloperMode(false)}
        className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition"
      >
        Закрыть
      </button>
    </div>

    {/* Навигация по вкладкам дебага */}
    <div className="grid grid-cols-4 gap-1.5 my-4 p-1 bg-slate-900 rounded-2xl border border-slate-800 text-xs font-bold">
      {[
        { id: 'balance', label: '💰 Финансы & Силы', icon: 'fa-wallet' },
        { id: 'perks', label: '🎓 Перки (14)', icon: 'fa-graduation-cap' },
        { id: 'equipment', label: '🛠 Инструменты', icon: 'fa-toolbox' },
        { id: 'world', label: '🌍 Мир & Время', icon: 'fa-globe' }
      ].map(tab => (
        <button
          key={tab.id}
          onClick={() => setDevTab(tab.id)}
          className={\`py-2 rounded-xl flex items-center justify-center gap-1.5 transition \${(devTab || 'balance') === tab.id ? 'bg-amber-500 text-slate-950 font-black shadow-md' : 'text-slate-400 hover:text-white'}\`}
        >
          <i className={\`fa-solid \${tab.icon}\`}></i>
          <span className="hidden sm:inline">{tab.label}</span>
        </button>
      ))}
    </div>

    {/* ВКЛАДКА 1: ФИНАНСЫ И ЭНЕРГИЯ */}
    {(devTab === 'balance' || !devTab) && (
      <div className="space-y-4 animate-fade-in">
        {/* Блок наличных денег */}
        <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">Наличные средства игрока:</span>
            <span className="text-sm font-black font-mono text-emerald-400">
              {(player?.balance || 0).toLocaleString('ru-RU')} ₽
            </span>
          </div>

          {/* Прямой ввод суммы */}
          <div className="flex gap-2">
            <div className="relative flex-1">
              <input
                type="number"
                placeholder="Впишите любую точную сумму..."
                value={customDevMoney}
                onChange={(e) => setCustomDevMoney(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white font-mono placeholder:text-slate-600 focus:outline-none focus:border-amber-500"
              />
              <span className="absolute right-3 top-2.5 text-xs text-slate-500 font-bold">₽</span>
            </div>
            <button
              onClick={() => {
                const val = parseInt(customDevMoney, 10);
                if (!isNaN(val)) {
                  setPlayer(prev => ({ ...prev, balance: Math.max(0, val) }));
                  if (typeof showPush === 'function') showPush('Dev Studio', \`Баланс установлен: \${val.toLocaleString('ru-RU')} ₽\`);
                }
              }}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl transition shadow"
            >
              Установить
            </button>
          </div>

          {/* Ползунок денег от 0 до 50М */}
          <div className="space-y-1">
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>0 ₽</span>
              <span>Ползунок (до 50 000 000 ₽)</span>
              <span>50М ₽</span>
            </div>
            <input
              type="range"
              min="0"
              max="50000000"
              step="50000"
              value={player?.balance || 0}
              onChange={(e) => setPlayer(prev => ({ ...prev, balance: Number(e.target.value) }))}
              className="w-full accent-amber-500 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
            />
          </div>

          {/* Быстрые пресеты */}
          <div className="grid grid-cols-4 gap-2 pt-1">
            {[
              { lbl: 'Обнулить (0 ₽)', val: 0, color: 'hover:bg-red-950/60 text-red-300' },
              { lbl: '+100 000 ₽', val: (player?.balance || 0) + 100000, color: 'hover:bg-slate-800 text-slate-300' },
              { lbl: '+1 000 000 ₽', val: (player?.balance || 0) + 1000000, color: 'hover:bg-slate-800 text-slate-300' },
              { lbl: '50 000 000 ₽', val: 50000000, color: 'hover:bg-emerald-950/60 text-emerald-400' }
            ].map((p, idx) => (
              <button
                key={idx}
                onClick={() => setPlayer(prev => ({ ...prev, balance: p.val }))}
                className={\`py-1.5 px-2 bg-slate-950 border border-slate-800 rounded-xl text-[11px] font-bold transition \${p.color}\`}
              >
                {p.lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Блок энергии */}
        <div className="p-4 bg-slate-900/80 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-300">Запас сил:</span>
              <span className="text-sm font-black font-mono text-amber-400">{player?.energy || 0} ⚡</span>
            </div>
            <button
              onClick={() => setPlayer(prev => ({ ...prev, infiniteEnergy: !prev.infiniteEnergy }))}
              className={\`px-3 py-1 rounded-full text-xs font-bold border transition flex items-center gap-1.5 \${player?.infiniteEnergy ? 'bg-amber-500/20 border-amber-500 text-amber-300' : 'bg-slate-950 border-slate-700 text-slate-400'}\`}
            >
              <i className="fa-solid fa-infinity"></i>
              <span>{player?.infiniteEnergy ? 'Бесконечная: ВКЛ' : 'Бесконечная: ВЫКЛ'}</span>
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setPlayer(prev => ({ ...prev, energy: 0 }))}
              className="py-1.5 bg-slate-950 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-400 transition"
            >
              Слить в 0 ⚡ (Усталость)
            </button>
            <button
              onClick={() => setPlayer(prev => ({ ...prev, energy: 100 }))}
              className="py-1.5 bg-amber-500/20 border border-amber-500/40 hover:bg-amber-500/30 rounded-xl text-xs font-bold text-amber-300 transition"
            >
              Восстановить (100 ⚡)
            </button>
            <button
              onClick={() => setPlayer(prev => ({ ...prev, energy: 999 }))}
              className="py-1.5 bg-amber-500/20 border border-amber-500/40 hover:bg-amber-500/30 rounded-xl text-xs font-bold text-amber-300 transition"
            >
              Оверчардж (999 ⚡)
            </button>
          </div>
        </div>
      </div>
    )}

    {/* ВКЛАДКА 2: ИНДИВИДУАЛЬНЫЕ ПЕРКИ И НАВЫКИ */}
    {devTab === 'perks' && (
      <div className="space-y-4 animate-fade-in">
        {/* Массовые тумблеры */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              const maxPerks = {};
              [
                'eye', 'bargain', 'psychology', 'mechanic', 'bodywork', 'logistics', 
                'media', 'diagnost', 'jurist', 'mreoConnections', 'mreo', 'dismantle', 
                'chief', 'auctioneer'
              ].forEach(k => maxPerks[k] = 5);
              setPlayer(prev => ({ ...prev, perks: { ...(prev.perks || {}), ...maxPerks }, sp: 0 }));
              if (typeof showPush === 'function') showPush('Dev Studio', 'Все 14 навыков прокачаны на максимум (5/5)!');
            }}
            className="flex-1 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-black transition shadow"
          >
            ★ Выкрутить все 14 веток на максимум (5/5)
          </button>
          <button
            onClick={() => {
              const zeroPerks = {};
              [
                'eye', 'bargain', 'psychology', 'mechanic', 'bodywork', 'logistics', 
                'media', 'diagnost', 'jurist', 'mreoConnections', 'mreo', 'dismantle', 
                'chief', 'auctioneer'
              ].forEach(k => zeroPerks[k] = 0);
              setPlayer(prev => ({ ...prev, perks: { ...(prev.perks || {}), ...zeroPerks }, sp: 10 }));
              if (typeof showPush === 'function') showPush('Dev Studio', 'Все навыки сброшены в 0 (чистый новичок)');
            }}
            className="px-4 py-2 bg-slate-900 border border-slate-800 hover:bg-red-950/40 text-slate-300 hover:text-red-400 rounded-xl text-xs font-bold transition"
          >
            Сбросить всё в 0
          </button>
        </div>

        {/* Сетка индивидуальных навыков */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-[360px] overflow-y-auto pr-1">
          {[
            { id: 'eye', name: 'Глаз-алмаз (Шпаклёвка)' },
            { id: 'psychology', name: 'Психолог (+ход торга)' },
            { id: 'mechanic', name: 'Механик (Скидка ремонта)' },
            { id: 'bargain', name: 'Красноречие (Скидка торга)' },
            { id: 'logistics', name: 'Логист (Билеты & перегон)' },
            { id: 'media', name: 'Медиа-гуру (АвтоБлог)' },
            { id: 'diagnost', name: 'IT-Диагност (ELM/Launch)' },
            { id: 'jurist', name: 'Юрист (Базы ГИБДД)' },
            { id: 'mreoConnections', name: 'Связи в МРЭО (Сейф/Спин)' },
            { id: 'dismantle', name: 'Король разборок (Ништяки)' },
            { id: 'chief', name: 'Шеф гаража (Цех)' },
            { id: 'auctioneer', name: 'Аукционист (Контейнеры)' }
          ].map(skill => {
            const currentLvl = Number(player?.perks?.[skill.id] || 0);
            return (
              <div key={skill.id} className="p-2.5 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-200 truncate">{skill.name}</div>
                  <div className="text-[10px] text-amber-400 font-mono">Уровень: {currentLvl} / 5</div>
                </div>

                {/* Селектор уровня 0..5 */}
                <div className="flex gap-1 shrink-0">
                  {[0, 1, 2, 3, 4, 5].map(lvl => (
                    <button
                      key={lvl}
                      onClick={() => {
                        setPlayer(prev => ({
                          ...prev,
                          perks: { ...(prev.perks || {}), [skill.id]: lvl }
                        }));
                      }}
                      className={\`w-6 h-6 rounded-lg text-xs font-bold transition flex items-center justify-center \${currentLvl === lvl ? 'bg-amber-500 text-slate-950 font-black shadow' : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'}\`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Уровень игрока и SP */}
        <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-slate-300">Уровень авторитета:</span>
            <span className="text-sm font-black font-mono text-cyan-400">#{player?.level || 1}</span>
          </div>
          <div className="flex gap-1.5">
            {[1, 5, 10, 25, 50, 80].map(lvl => (
              <button
                key={lvl}
                onClick={() => setPlayer(prev => ({ ...prev, level: lvl }))}
                className={\`px-2 py-1 rounded-lg text-xs font-bold border transition \${(player?.level || 1) === lvl ? 'bg-cyan-500 text-slate-950 border-cyan-400' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'}\`}
              >
                #{lvl}
              </button>
            ))}
          </div>
        </div>
      </div>
    )}

    {/* ВКЛАДКА 3: ИНСТРУМЕНТЫ И ОБОРУДОВАНИЕ */}
    {devTab === 'equipment' && (
      <div className="space-y-3 animate-fade-in">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            { id: 'etari', name: 'Толщиномер ETARI ET-555 PRO', key: 'hasThicknessGauge' },
            { id: 'elm', name: 'Автосканер ELM 327 v1.5', key: 'hasElm' },
            { id: 'launch', name: 'Проф-сканер Launch PRO-X', key: 'hasLaunch' },
            { id: 'lift', name: 'Цеховой подъёмник и стапель', key: 'hasLift' },
            { id: 'compressor', name: 'Компрессор & Инструмент PRO', key: 'hasCompressor' },
            { id: 'welding', name: 'Моторный кран + сварка', key: 'hasWelding' }
          ].map(tool => {
            const isOwned = Boolean(player?.[tool.key] || player?.tools?.[tool.id] || player?.equipment?.[tool.id]);
            return (
              <div key={tool.id} className="p-3 bg-slate-900 rounded-xl border border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 truncate pr-2">{tool.name}</span>
                <button
                  onClick={() => {
                    setPlayer(prev => ({
                      ...prev,
                      [tool.key]: !isOwned,
                      tools: { ...(prev.tools || {}), [tool.id]: !isOwned },
                      equipment: { ...(prev.equipment || {}), [tool.id]: !isOwned }
                    }));
                  }}
                  className={\`px-3 py-1 rounded-lg text-xs font-bold transition \${isOwned ? 'bg-emerald-600 text-white shadow' : 'bg-slate-950 border border-slate-800 text-slate-500'}\`}
                >
                  {isOwned ? 'КУПЛЕНО' : 'НЕТ'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    )}

    {/* ВКЛАДКА 4: МИР, ВРЕМЯ И ТЕЛЕПОРТ */}
    {devTab === 'world' && (
      <div className="space-y-4 animate-fade-in">
        {/* Перемотка времени */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Текущий игровой день:</span>
            <span className="text-amber-400 font-mono font-black">День {player?.day || 1}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => setPlayer(prev => ({ ...prev, day: (prev.day || 1) + 1, energy: 100 }))}
              className="py-2 bg-slate-950 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-bold transition"
            >
              +1 День (+100 ⚡)
            </button>
            <button
              onClick={() => setPlayer(prev => ({ ...prev, day: (prev.day || 1) + 7, energy: 100 }))}
              className="py-2 bg-slate-950 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-bold transition"
            >
              +7 Дней (Неделя)
            </button>
            <button
              onClick={() => setPlayer(prev => ({ ...prev, day: (prev.day || 1) + 30, energy: 100 }))}
              className="py-2 bg-slate-950 border border-slate-800 hover:bg-slate-800 rounded-xl text-xs font-bold transition"
            >
              +30 Дней (Месяц)
            </button>
          </div>
        </div>

        {/* Мгновенная телепортация в город */}
        <div className="p-4 bg-slate-900 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-300">
            <span>Мгновенная телепортация:</span>
            <span className="text-cyan-400 font-mono font-black">{player?.city || 'Москва'}</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
            {[
              'Москва', 'Санкт-Петербург', 'Нижний Новгород', 'Казань', 
              'Краснодар', 'Самара', 'Екатеринбург', 'Омск', 
              'Новосибирск', 'Красноярск', 'Владивосток'
            ].map(cityName => (
              <button
                key={cityName}
                onClick={() => {
                  setPlayer(prev => ({ ...prev, city: cityName, currentCity: cityName }));
                  if (typeof showPush === 'function') showPush('Телепорт', \`Вы мгновенно прибыли в г. \${cityName}\`);
                }}
                className={\`py-1.5 px-2 rounded-xl text-[11px] font-bold border transition truncate \${(player?.city || 'Москва') === cityName ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-black' : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'}\`}
              >
                {cityName}
              </button>
            ))}
          </div>
        </div>
      </div>
    )}
  </div>
)}`;

// ============================================================================
// 2. ДОБАВЛЕНИЕ ЛОКАЛЬНЫХ СТЕЙТОВ ДЛЯ ДЕБАГ-ПАНЕЛИ
// ============================================================================
if (!content.includes('const [devTab, setDevTab]')) {
  const stateAnchor = content.indexOf('const [developerMode, setDeveloperMode]');
  if (stateAnchor !== -1) {
    content = content.slice(0, stateAnchor) + 
      `const [devTab, setDevTab] = React.useState('balance');\n  ` +
      `const [customDevMoney, setCustomDevMoney] = React.useState('');\n  ` +
      content.slice(stateAnchor);
    console.log('✓ Добавлены стейты devTab и customDevMoney');
  }
}

// Заменяем старую разметку девмода на Dev Studio 2.0
if (oldDevBlockRegex.test(content)) {
  content = content.replace(oldDevBlockRegex, newDevStudioJsx);
  console.log('✓ Старый блок читов заменен на современную Dev Studio 2.0');
} else {
  // Если регулярка не зацепила старый блок, ищем по маркеру
  const devMarker = 'Режим разработчика';
  const devIdx = content.indexOf(devMarker);
  if (devIdx !== -1) {
    const blockStart = content.lastIndexOf('{developerMode && (', devIdx);
    if (blockStart !== -1) {
      const blockEnd = content.indexOf(')}', devIdx);
      if (blockEnd !== -1) {
        content = content.slice(0, blockStart) + newDevStudioJsx + content.slice(blockEnd + 2);
        console.log('✓ Панель читов обновлена по позиционному маркеру');
      }
    }
  }
}

fs.writeFileSync(path, content, 'utf8');
console.log('✅ index.html успешно обновлен с Dev Studio 2.0!');
