const fs = require('fs');
const path = require('path');
const parser = require('@babel/parser');
const vm = require('vm');

const indexPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

// Determine line endings
const isCRLF = content.includes('\r\n');
const nl = isCRLF ? '\r\n' : '\n';

// ── 1. CSS FOR SETTINGS IN LIGHT THEME ─────────────────────────
const settingsCss = `${nl}${nl}    /* ─── НАСТРОЙКИ В СВЕТЛОЙ ТЕМЕ (SETTINGS LIGHT THEME & WCAG OPTIMIZATIONS) ─── */
    .theme-light .settings-screen {
      background-color: #f8fafc !important;
      color: #0f172a !important;
    }

    .theme-light .settings-header {
      background-color: rgba(255, 255, 255, 0.97) !important;
      border-bottom-color: #e2e8f0 !important;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04) !important;
    }

    .theme-light .settings-header h1,
    .theme-light .settings-header span {
      color: #0f172a !important;
    }

    .theme-light .settings-header button {
      color: #475569 !important;
    }

    .theme-light .settings-header button:hover {
      color: #0f172a !important;
    }

    .theme-light .settings-card {
      background-color: #ffffff !important;
      border-color: #e2e8f0 !important;
      box-shadow: 0 4px 16px -2px rgba(15, 23, 42, 0.04), 0 2px 6px -1px rgba(15, 23, 42, 0.02) !important;
    }

    .theme-light .settings-card .text-white {
      color: #0f172a !important;
    }

    .theme-light .settings-card .text-slate-400 {
      color: #64748b !important;
    }

    .theme-light .settings-card .text-slate-300 {
      color: #334155 !important;
    }

    .theme-light .settings-card .border-t,
    .theme-light .settings-card [class*="border-slate-800"] {
      border-color: #f1f5f9 !important;
    }

    .theme-light .settings-badge-new {
      background-color: #fef3c7 !important;
      border-color: #fde68a !important;
      color: #92400e !important;
    }

    /* Кнопки тем */
    .theme-light .settings-theme-inactive {
      background-color: #f8fafc !important;
      border-color: #cbd5e1 !important;
      color: #475569 !important;
    }

    .theme-light .settings-theme-inactive:hover {
      background-color: #f1f5f9 !important;
      color: #0f172a !important;
    }

    .theme-light .settings-theme-active {
      background-color: #fef3c7 !important;
      border-color: #f59e0b !important;
      color: #92400e !important;
      box-shadow: 0 2px 8px rgba(245, 158, 11, 0.18) !important;
    }

    /* Переключатели ВКЛ / ВЫКЛ */
    .theme-light .settings-toggle-off {
      background-color: #e2e8f0 !important;
      border-color: #cbd5e1 !important;
      color: #64748b !important;
    }

    .theme-light .settings-toggle-off:hover {
      background-color: #cbd5e1 !important;
      color: #1e293b !important;
    }

    .theme-light .settings-toggle-on {
      background-color: #10b981 !important;
      border-color: #059669 !important;
      color: #ffffff !important;
      box-shadow: 0 2px 8px rgba(16, 185, 129, 0.25) !important;
    }

    /* Выпадающий список select и range slider */
    .theme-light .settings-select {
      background-color: #ffffff !important;
      border-color: #cbd5e1 !important;
      color: #92400e !important;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04) !important;
    }

    .theme-light .settings-select option {
      background-color: #ffffff !important;
      color: #0f172a !important;
    }

    .theme-light input[type="range"].settings-slider {
      background: #e2e8f0 !important;
    }

    /* Перепройти обучение */
    .theme-light .settings-tutorial-btn {
      background-color: #fef3c7 !important;
      border-color: #f59e0b !important;
      color: #92400e !important;
    }

    .theme-light .settings-tutorial-btn:hover {
      background-color: #fde68a !important;
    }

    /* Карточки бэкапа и кнопки действий */
    .theme-light .settings-backup-export {
      background-color: #f0f9ff !important;
      border-color: #7dd3fc !important;
      color: #0284c7 !important;
    }

    .theme-light .settings-backup-export:hover {
      background-color: #e0f2fe !important;
      color: #0369a1 !important;
    }

    .theme-light .settings-backup-import {
      background-color: #f8fafc !important;
      border-color: #cbd5e1 !important;
      color: #334155 !important;
    }

    .theme-light .settings-backup-import:hover {
      background-color: #f1f5f9 !important;
      color: #0f172a !important;
    }

    /* Сообщество Telegram */
    .theme-light .settings-community-card {
      background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%) !important;
      border-color: #7dd3fc !important;
      box-shadow: 0 4px 14px rgba(14, 165, 233, 0.08) !important;
    }

    .theme-light .settings-community-card .text-white {
      color: #0369a1 !important;
    }

    .theme-light .settings-community-card .text-slate-300 {
      color: #334155 !important;
    }

    .theme-light .settings-community-card .text-sky-400 {
      color: #0284c7 !important;
    }

    /* Правовая информация */
    .theme-light .settings-privacy-btn {
      background-color: #ffffff !important;
      border-color: #e2e8f0 !important;
      color: #334155 !important;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.03) !important;
    }

    .theme-light .settings-privacy-btn:hover {
      background-color: #f8fafc !important;
      color: #0f172a !important;
    }

    /* Опасная зона: Сброс */
    .theme-light .settings-reset-btn {
      background: linear-gradient(to right, #fff1f2, #ffe4e6) !important;
      border-color: #fecdd3 !important;
      color: #e11d48 !important;
      box-shadow: 0 4px 14px rgba(225, 29, 72, 0.08) !important;
    }

    .theme-light .settings-reset-btn:hover {
      background: linear-gradient(to right, #ffe4e6, #fecdd3) !important;
      color: #be123c !important;
    }

    /* Режим разработчика в светлой теме */
    .theme-light .settings-dev-panel {
      background-color: #ffffff !important;
      border-color: #e2e8f0 !important;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.04) !important;
    }

    .theme-light .settings-dev-panel .text-white,
    .theme-light .settings-dev-panel .text-slate-200 {
      color: #0f172a !important;
    }

    .theme-light .settings-dev-input {
      background-color: #f8fafc !important;
      border-color: #cbd5e1 !important;
      color: #0f172a !important;
    }

    .theme-light .settings-dev-btn-emerald {
      background-color: #ecfdf5 !important;
      border-color: #a7f3d0 !important;
      color: #047857 !important;
    }
    .theme-light .settings-dev-btn-emerald:hover {
      background-color: #d1fae5 !important;
    }

    .theme-light .settings-dev-btn-cyan {
      background-color: #ecfeff !important;
      border-color: #a5f3fc !important;
      color: #0e7490 !important;
    }
    .theme-light .settings-dev-btn-cyan:hover {
      background-color: #cffafe !important;
    }

    .theme-light .settings-dev-btn-purple {
      background-color: #faf5ff !important;
      border-color: #e9d5ff !important;
      color: #7e22ce !important;
    }
    .theme-light .settings-dev-btn-purple:hover {
      background-color: #f3e8ff !important;
    }

    .theme-light .settings-dev-btn-amber {
      background-color: #fffbeb !important;
      border-color: #fde68a !important;
      color: #b45309 !important;
    }
    .theme-light .settings-dev-btn-amber:hover {
      background-color: #fef3c7 !important;
    }

    /* Футер версии */
    .theme-light .settings-footer button,
    .theme-light .settings-footer span {
      color: #64748b !important;
    }
    .theme-light .settings-footer button:hover {
      color: #0f172a !important;
    }

    /* Модальные окна в светлой теме */
    .theme-light .settings-modal-overlay {
      background-color: rgba(15, 23, 42, 0.5) !important;
      backdrop-filter: blur(4px) !important;
    }

    .theme-light .settings-modal-dialog {
      background-color: #ffffff !important;
      border-color: #e2e8f0 !important;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.05) !important;
      color: #0f172a !important;
    }

    .theme-light .settings-modal-dialog h3,
    .theme-light .settings-modal-dialog .text-white {
      color: #0f172a !important;
    }

    .theme-light .settings-modal-dialog p {
      color: #475569 !important;
    }

    .theme-light .settings-modal-header {
      background-color: #ffffff !important;
      border-bottom-color: #e2e8f0 !important;
    }

    .theme-light .settings-modal-footer {
      background-color: #f8fafc !important;
      border-top-color: #e2e8f0 !important;
    }

    .theme-light .settings-modal-box {
      background-color: #f8fafc !important;
      border-color: #e2e8f0 !important;
      color: #475569 !important;
    }

    .theme-light .settings-modal-textarea {
      background-color: #f8fafc !important;
      border-color: #cbd5e1 !important;
      color: #047857 !important;
    }

    .theme-light .settings-modal-textarea-amber {
      background-color: #f8fafc !important;
      border-color: #cbd5e1 !important;
      color: #92400e !important;
    }
    .theme-light .settings-modal-textarea-amber::placeholder {
      color: #94a3b8 !important;
    }

    .theme-light .settings-modal-cancel {
      background-color: #f1f5f9 !important;
      border-color: #cbd5e1 !important;
      color: #475569 !important;
    }

    .theme-light .settings-modal-cancel:hover {
      background-color: #e2e8f0 !important;
      color: #0f172a !important;
    }`;

// Insert CSS if not already present
if (!content.includes('.settings-screen')) {
  const notifBtnIdx = content.indexOf('.theme-light .status-bar-notif-btn');
  if (notifBtnIdx === -1) {
    console.error('Cannot find .theme-light .status-bar-notif-btn in index.html');
    process.exit(1);
  }
  const closeBraceIdx = content.indexOf('}', notifBtnIdx);
  content = content.slice(0, closeBraceIdx + 1) + settingsCss + content.slice(closeBraceIdx + 1);
  console.log('✓ Successfully inserted settings CSS into <style>');
} else {
  console.log('CSS already contains .settings-screen, skipping CSS insert');
}

// ── 2. UPDATED SETTINGS JSX ─────────────────────────────────────
const newSettingsBlock = `{activeApp === 'settings' && (
              <div className="flex-1 flex flex-col h-full min-h-0 overflow-hidden bg-[#090d18] settings-screen">
                {/* ВЕРХНИЙ СТАТУС-БАР */}
                <header className="pt-3 pb-3 px-4 bg-[#0d1322]/95 backdrop-blur-md border-b border-slate-800/80 sticky top-0 z-40 flex items-center justify-between shrink-0 settings-header">
                  <button
                    type="button"
                    onClick={navigateBack}
                    className="text-xs font-bold text-slate-400 hover:text-white flex items-center gap-1.5 transition active:scale-95 py-1 px-1"
                  >
                    <i className="fa-solid fa-arrow-left text-sm"></i>
                    <span>Назад</span>
                  </button>
                  <h1 className="text-xs font-black tracking-wider uppercase text-white drop-shadow-sm flex items-center gap-1.5">
                    <i className="fa-solid fa-sliders text-amber-400"></i>
                    <span>Настройки игры</span>
                  </h1>
                  <button
                    type="button"
                    onClick={() => { sfx.playTap(); setActiveApp('home'); }}
                    className="text-xs font-semibold text-slate-400 hover:text-white transition py-1 px-1"
                  >
                    В гараж
                  </button>
                </header>

                {/* ОСНОВНОЙ СКРОЛЛ НАСТРОЕК */}
                <main className="flex-1 p-3.5 space-y-3.5 overflow-y-auto custom-scrollbar">

                  {/* 1. ТЕМЫ ОФОРМЛЕНИЯ */}
                  <section className="bg-[#0f172a]/70 border border-slate-800/90 rounded-2xl p-3.5 shadow-lg space-y-2.5 settings-card">
                    <div className="text-[10px] font-black tracking-wider uppercase text-slate-400 flex items-center justify-between">
                      <span>Темы оформления</span>
                      <span className="text-[9px] text-amber-400/90 font-mono font-bold">
                        {settings.theme === 'slate' ? 'Активна тёмная' : 'Активна светлая'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          setSettings(prev => ({ ...prev, theme: 'slate' }));
                        }}
                        className={\`py-2.5 px-3 rounded-xl border font-black text-xs flex items-center justify-center gap-2 transition active:scale-95 \${
                          settings.theme === 'slate'
                            ? 'border-amber-500/80 bg-amber-500/10 text-amber-300 shadow-sm shadow-amber-500/10 settings-theme-active'
                            : 'border-slate-800 bg-[#070b14] text-slate-400 hover:text-slate-200 settings-theme-inactive'
                        }\`}
                      >
                        <i className="fa-solid fa-moon text-amber-400"></i>
                        <span>Тёмная (Slate)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          setSettings(prev => ({ ...prev, theme: 'light' }));
                          showPush('Светлая тема', 'Светлая тема активирована');
                        }}
                        className={\`py-2.5 px-3 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition active:scale-95 \${
                          settings.theme === 'light'
                            ? 'border-amber-500/80 bg-amber-500/10 text-amber-300 shadow-sm shadow-amber-500/10 settings-theme-active'
                            : 'border-slate-800 bg-[#070b14] text-slate-400 hover:text-slate-200 settings-theme-inactive'
                        }\`}
                      >
                        <i className="fa-solid fa-sun text-amber-300"></i>
                        <span>Светлая (Day)</span>
                      </button>
                    </div>
                  </section>

                  {/* 2. ЗВУКИ И ЭФФЕКТЫ */}
                  <section className="bg-[#0f172a]/70 border border-slate-800/90 rounded-2xl p-3.5 shadow-lg space-y-3 settings-card">
                    <div className="text-[10px] font-black tracking-wider uppercase text-slate-400">Звуки и эффекты</div>

                    {/* Звуковые эффекты */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-black text-white">Звуковые эффекты</div>
                        <div className="text-[10px] text-slate-400">Щелчки кнопок, шелест купюр, звонки</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const next = !settings.soundEnabled;
                          setSettings(prev => ({ ...prev, soundEnabled: next }));
                          sfx.setEnabled(next);
                          if (next) sfx.playTap();
                          if (settings.hapticsEnabled && navigator.vibrate) navigator.vibrate(15);
                        }}
                        className={\`px-3 py-1 rounded-lg text-xs font-black transition-all active:scale-95 \${
                          settings.soundEnabled
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 settings-toggle-on'
                            : 'bg-slate-800 border border-slate-700 text-slate-400 settings-toggle-off'
                        }\`}
                      >
                        {settings.soundEnabled ? 'ВКЛ' : 'ВЫКЛ'}
                      </button>
                    </div>

                    {/* Ползунок громкости */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-800/60">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-slate-300">Общая громкость</span>
                        <span className="font-mono font-black text-amber-400 text-xs">{Math.round(settings.soundVolume * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={Math.round(settings.soundVolume * 100)}
                        onChange={e => {
                          const val = Number(e.target.value);
                          setSettings(prev => ({ ...prev, soundVolume: val / 100 }));
                          sfx.setVol(val / 100);
                        }}
                        className="w-full accent-amber-500 settings-slider"
                      />
                    </div>

                    {/* Длительность уведомлений */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                      <div className="text-xs font-bold text-slate-300">Длительность уведомлений</div>
                      <select
                        value={settings.toastDuration}
                        onChange={e => {
                          const val = Number(e.target.value);
                          setSettings(prev => ({ ...prev, toastDuration: val }));
                          showPush('Уведомления', \`Длительность: \${val / 1000} сек\`);
                        }}
                        className="bg-[#090d18] border border-slate-700 rounded-xl px-2.5 py-1 text-xs font-mono font-bold text-amber-400 focus:outline-none focus:border-amber-500 settings-select"
                      >
                        <option value="2000">2 сек</option>
                        <option value="3000">3 сек</option>
                        <option value="4000">4 сек</option>
                        <option value="6000">6 сек</option>
                      </select>
                    </div>
                  </section>

                  {/* 3. УПРАВЛЕНИЕ И ИНТЕРФЕЙС */}
                  <section className="bg-[#0f172a]/70 border border-slate-800/90 rounded-2xl p-3.5 shadow-lg space-y-3 settings-card">
                    <div className="text-[10px] font-black tracking-wider uppercase text-slate-400">Управление и интерфейс</div>

                    {/* Защита от случайных покупок */}
                    <div className="flex items-center justify-between">
                      <div className="pr-2">
                        <div className="text-xs font-black text-white flex items-center gap-1.5">
                          <span>Защита от случайных покупок</span>
                          <span className="text-[9px] px-1 py-0.2 bg-amber-500/20 text-amber-300 border border-amber-500/40 rounded font-mono font-bold settings-badge-new">NEW</span>
                        </div>
                        <div className="text-[10px] text-slate-400 leading-snug">Подтверждение сделки для лотов дороже 100 000 ₽</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          setSettings(prev => ({ ...prev, confirmPurchases: !prev.confirmPurchases }));
                          if (settings.hapticsEnabled && navigator.vibrate) navigator.vibrate(15);
                        }}
                        className={\`px-3 py-1 rounded-lg text-xs font-black transition-all active:scale-95 \${
                          settings.confirmPurchases
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 settings-toggle-on'
                            : 'bg-slate-800 border border-slate-700 text-slate-400 settings-toggle-off'
                        }\`}
                      >
                        {settings.confirmPurchases ? 'ВКЛ' : 'ВЫКЛ'}
                      </button>
                    </div>

                    {/* Только важные уведомления */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                      <div className="pr-2">
                        <div className="text-xs font-black text-white">Только важные уведомления</div>
                        <div className="text-[10px] text-slate-400 leading-snug">Скрывать мелкие замеры толщиномера и подсказки</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          setSettings(prev => ({ ...prev, onlyImportantNotifications: !prev.onlyImportantNotifications }));
                          if (settings.hapticsEnabled && navigator.vibrate) navigator.vibrate(15);
                        }}
                        className={\`px-3 py-1 rounded-lg text-xs font-black transition-all active:scale-95 \${
                          settings.onlyImportantNotifications
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 settings-toggle-on'
                            : 'bg-slate-800 border border-slate-700 text-slate-400 settings-toggle-off'
                        }\`}
                      >
                        {settings.onlyImportantNotifications ? 'ВКЛ' : 'ВЫКЛ'}
                      </button>
                    </div>

                    {/* Виброотклик */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                      <div className="pr-2">
                        <div className="text-xs font-black text-white">Виброотклик (Haptic)</div>
                        <div className="text-[10px] text-slate-400 leading-snug">Тактильная отдача при нажатиях и сделках</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          const next = !settings.hapticsEnabled;
                          setSettings(prev => ({ ...prev, hapticsEnabled: next }));
                          if (next && navigator.vibrate) navigator.vibrate(20);
                        }}
                        className={\`px-3 py-1 rounded-lg text-xs font-black transition-all active:scale-95 \${
                          settings.hapticsEnabled
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 settings-toggle-on'
                            : 'bg-slate-800 border border-slate-700 text-slate-400 settings-toggle-off'
                        }\`}
                      >
                        {settings.hapticsEnabled ? 'ВКЛ' : 'ВЫКЛ'}
                      </button>
                    </div>

                    {/* Игровые подсказки */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                      <div className="pr-2">
                        <div className="text-xs font-black text-white">Игровые подсказки</div>
                        <div className="text-[10px] text-slate-400 leading-snug">Советы по марже, налогам и ремонту авто</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          setSettings(prev => ({ ...prev, showHints: !prev.showHints }));
                          if (settings.hapticsEnabled && navigator.vibrate) navigator.vibrate(15);
                        }}
                        className={\`px-3 py-1 rounded-lg text-xs font-black transition-all active:scale-95 \${
                          settings.showHints
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 settings-toggle-on'
                            : 'bg-slate-800 border border-slate-700 text-slate-400 settings-toggle-off'
                        }\`}
                      >
                        {settings.showHints ? 'ВКЛ' : 'ВЫКЛ'}
                      </button>
                    </div>

                    {/* Компактные числа */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                      <div className="pr-2">
                        <div className="text-xs font-black text-white">Компактные числа</div>
                        <div className="text-[10px] text-slate-400 leading-snug">Сокращать суммы (например, 1.2M ₽ вместо 1 200 000 ₽)</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          setSettings(prev => ({ ...prev, compactNumbers: !prev.compactNumbers }));
                          if (settings.hapticsEnabled && navigator.vibrate) navigator.vibrate(15);
                        }}
                        className={\`px-3 py-1 rounded-lg text-xs font-black transition-all active:scale-95 \${
                          settings.compactNumbers
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 settings-toggle-on'
                            : 'bg-slate-800 border border-slate-700 text-slate-400 settings-toggle-off'
                        }\`}
                      >
                        {settings.compactNumbers ? 'ВКЛ' : 'ВЫКЛ'}
                      </button>
                    </div>

                    {/* Перепройти обучение */}
                    <div className="pt-2 border-t border-slate-800/60 flex items-center justify-between">
                      <div className="pr-2">
                        <div className="text-xs font-black text-amber-400">Обучение с Михалычем</div>
                        <div className="text-[10px] text-slate-400 leading-snug">Пройти заново осмотр и торг без потери денег и машин</div>
                      </div>
                      <button
                        type="button"
                        onClick={handleRestartTutorial}
                        className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 rounded-xl text-xs font-black transition active:scale-95 flex items-center gap-1.5 shrink-0 settings-tutorial-btn"
                      >
                        <i className="fa-solid fa-graduation-cap"></i>
                        <span>Запустить</span>
                      </button>
                    </div>
                  </section>

                  {/* 4. ПРОИЗВОДИТЕЛЬНОСТЬ И БАТАРЕЯ */}
                  <section className="bg-[#0f172a]/70 border border-slate-800/90 rounded-2xl p-3.5 shadow-lg space-y-3 settings-card">
                    <div className="text-[10px] font-black tracking-wider uppercase text-slate-400 flex items-center gap-1.5">
                      <i className="fa-solid fa-bolt text-amber-400"></i>
                      <span>Оптимизация и батарея</span>
                    </div>

                    {/* Режим энергосбережения 30 FPS */}
                    <div className="flex items-center justify-between">
                      <div className="pr-2">
                        <div className="text-xs font-black text-white">Режим энергосбережения (30 FPS)</div>
                        <div className="text-[10px] text-slate-400 leading-snug">Снижает нагрев процессора и продлевает работу устройства</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          setSettings(prev => ({ ...prev, powerSave: !prev.powerSave }));
                          if (settings.hapticsEnabled && navigator.vibrate) navigator.vibrate(15);
                        }}
                        className={\`px-3 py-1 rounded-lg text-xs font-black transition-all active:scale-95 \${
                          settings.powerSave
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 settings-toggle-on'
                            : 'bg-slate-800 border border-slate-700 text-slate-400 settings-toggle-off'
                        }\`}
                      >
                        {settings.powerSave ? 'ВКЛ' : 'ВЫКЛ'}
                      </button>
                    </div>

                    {/* Упрощенные эффекты */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                      <div className="pr-2">
                        <div className="text-xs font-black text-white">Упрощенные эффекты</div>
                        <div className="text-[10px] text-slate-400 leading-snug">Отключает фоновые размытия и анимации искр/конфетти</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          setSettings(prev => ({ ...prev, reducedMotion: !prev.reducedMotion }));
                          if (settings.hapticsEnabled && navigator.vibrate) navigator.vibrate(15);
                        }}
                        className={\`px-3 py-1 rounded-lg text-xs font-black transition-all active:scale-95 \${
                          settings.reducedMotion
                            ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 settings-toggle-on'
                            : 'bg-slate-800 border border-slate-700 text-slate-400 settings-toggle-off'
                        }\`}
                      >
                        {settings.reducedMotion ? 'ВКЛ' : 'ВЫКЛ'}
                      </button>
                    </div>
                  </section>

                  {/* 5. РЕЗЕРВНОЕ КОПИРОВАНИЕ И ПЕРЕНОС ДАННЫХ */}
                  <section className="bg-[#0f172a]/70 border border-slate-800/90 rounded-2xl p-3.5 shadow-lg space-y-2.5 settings-card">
                    <div className="text-[10px] font-black tracking-wider uppercase text-slate-400 flex items-center gap-1.5">
                      <i className="fa-solid fa-floppy-disk text-sky-400"></i>
                      <span>Сохранения и бэкап</span>
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      Сохраните автопарк и баланс в виде зашифрованного текстового кода, чтобы не потерять прогресс при очистке кэша или перенести его на другой смартфон.
                    </p>
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button
                        type="button"
                        onClick={handleExportSave}
                        className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 border border-sky-500/40 text-sky-300 rounded-xl text-xs font-bold transition active:scale-95 flex items-center justify-center gap-1.5 shadow-sm settings-backup-export"
                      >
                        <i className="fa-solid fa-file-export"></i>
                        <span>Экспорт сейва</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.playTap();
                          setImportSaveCode('');
                          setImportSaveModalOpen(true);
                        }}
                        className="py-2.5 px-3 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 rounded-xl text-xs font-bold transition active:scale-95 flex items-center justify-center gap-1.5 settings-backup-import"
                      >
                        <i className="fa-solid fa-file-import"></i>
                        <span>Импорт сейва</span>
                      </button>
                    </div>
                  </section>

                  {/* 6. СООБЩЕСТВО И ОБНОВЛЕНИЯ */}
                  <section className="bg-gradient-to-br from-[#0d1627] to-[#09101d] border border-sky-500/40 rounded-2xl p-3.5 shadow-xl space-y-2.5 settings-community-card">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-sky-500/20 text-sky-400 border border-sky-400/40 flex items-center justify-center text-lg shadow-inner">
                          <i className="fa-brands fa-telegram"></i>
                        </div>
                        <div>
                          <div className="text-xs font-black text-white">Клуб перекупов в Telegram</div>
                          <div className="text-[10px] text-sky-400 font-mono">@baryga_game</div>
                        </div>
                      </div>
                      <a
                        href="https://t.me/baryga_game"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-black text-xs rounded-xl transition active:scale-95 shadow-md shadow-sky-500/20 flex items-center gap-1.5"
                      >
                        <span>Войти</span>
                        <i className="fa-solid fa-arrow-up-right-from-square text-[10px]"></i>
                      </a>
                    </div>
                    <p className="text-[10px] text-slate-300 leading-snug">
                      Регулярные промокоды на бесплатную пробивку баз, обсуждение редких лотов и прямая связь с разработчиками.
                    </p>
                  </section>

                  {/* 7. ПРАВОВАЯ ИНФОРМАЦИЯ */}
                  <section className="pt-0.5">
                    <button
                      type="button"
                      onClick={() => { sfx.playTap(); setPrivacyModalOpen(true); }}
                      className="w-full py-3 px-4 bg-[#0f172a]/70 hover:bg-[#0f172a] border border-slate-800 rounded-2xl text-xs font-bold text-slate-300 flex items-center justify-center gap-2 transition active:scale-95 settings-privacy-btn"
                    >
                      <i className="fa-solid fa-shield-halved text-emerald-400"></i>
                      <span>Политика конфиденциальности (152-ФЗ)</span>
                    </button>
                  </section>

                  {/* 8. ОПАСНАЯ ЗОНА: СБРОС ПРОГРЕССА */}
                  <section className="pt-1">
                    <button
                      type="button"
                      onClick={() => { sfx.playTap(); setResetGameModalOpen(true); }}
                      className="w-full py-3 px-4 bg-gradient-to-r from-rose-950/80 to-red-950/80 hover:from-rose-900 hover:to-red-900 border border-rose-500/40 rounded-2xl text-xs font-black uppercase tracking-wider text-rose-200 transition active:scale-95 shadow-lg shadow-rose-950/30 flex items-center justify-center gap-2 settings-reset-btn"
                    >
                      <i className="fa-solid fa-trash-can"></i>
                      <span>Сбросить все сохранения и начать заново</span>
                    </button>
                  </section>

                  {/* 9. СЕКРЕТНЫЙ РЕЖИМ РАЗРАБОТЧИКА (ЕСЛИ АКТИВИРОВАН) */}
                  {(settings.developerMode || developerAuth.open) && (
                    <div className="bg-slate-900 border border-slate-800 p-4 rounded-3xl space-y-3 settings-dev-panel">
                      <div className="flex justify-between items-center gap-3">
                        <div>
                          <div className="text-xs text-slate-200 font-bold flex items-center gap-1.5"><i className="fa-solid fa-code text-sky-400"></i>Режим разработчика</div>
                          <div className="text-[10px] text-slate-500 mt-0.5">Выдача ресурсов, уровня, навыков и оснащения</div>
                        </div>
                        <button
                          onClick={toggleDeveloperMode}
                          className={\`px-3 py-1.5 rounded-xl font-bold text-[10px] shrink-0 transition \${settings.developerMode ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-400'}\`}
                        >
                          {settings.developerMode ? 'ВКЛ' : 'ВЫКЛ'}
                        </button>
                      </div>
                      {settings.developerMode && (
                        <div className="pt-2 border-t border-slate-800 space-y-2">
                          <div className="text-[10px] text-amber-300 font-bold uppercase tracking-wider">Ресурсы</div>
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setPlayer(prev => ({ ...prev, cash: (Number(prev.cash) || 0) + 100000 }));
                                sfx?.playCash?.();
                              }}
                              className="p-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-emerald"
                            >
                              +100 000 ₽
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPlayer(prev => ({ ...prev, cash: (Number(prev.cash) || 0) + 1000000 }));
                                sfx?.playCash?.();
                              }}
                              className="p-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-emerald"
                            >
                              +1 000 000 ₽
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPlayer(prev => ({ ...prev, cash: (Number(prev.cash) || 0) + 10000000 }));
                                sfx?.playCash?.();
                              }}
                              className="p-2 rounded-xl bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-emerald"
                            >
                              +10 000 000 ₽
                            </button>
                          </div>

                          <div className="text-[10px] text-cyan-300 font-bold uppercase tracking-wider">XP и уровень</div>
                          <div className="grid grid-cols-4 gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setPlayer(prev => {
                                  let xp = (Number(prev.xp) || 0) + 1000;
                                  let lvl = Number(prev.level) || 1;
                                  let sp = Number(prev.skillPoints) || 0;
                                  let req = typeof getRequiredXP === 'function' ? getRequiredXP(lvl) : Math.round(200 * Math.pow(lvl, 1.5));
                                  while (xp >= req) {
                                    xp -= req;
                                    lvl++;
                                    sp++;
                                    req = typeof getRequiredXP === 'function' ? getRequiredXP(lvl) : Math.round(200 * Math.pow(lvl, 1.5));
                                  }
                                  return { ...prev, xp, level: lvl, skillPoints: sp };
                                });
                                sfx?.playSuccess?.();
                              }}
                              className="p-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-cyan"
                            >
                              +1 000 XP
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPlayer(prev => {
                                  let xp = (Number(prev.xp) || 0) + 10000;
                                  let lvl = Number(prev.level) || 1;
                                  let sp = Number(prev.skillPoints) || 0;
                                  let req = typeof getRequiredXP === 'function' ? getRequiredXP(lvl) : Math.round(200 * Math.pow(lvl, 1.5));
                                  while (xp >= req) {
                                    xp -= req;
                                    lvl++;
                                    sp++;
                                    req = typeof getRequiredXP === 'function' ? getRequiredXP(lvl) : Math.round(200 * Math.pow(lvl, 1.5));
                                  }
                                  return { ...prev, xp, level: lvl, skillPoints: sp };
                                });
                                sfx?.playSuccess?.();
                              }}
                              className="p-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-cyan"
                            >
                              +10 000 XP
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPlayer(prev => ({
                                  ...prev,
                                  level: (Number(prev.level) || 1) + 1,
                                  skillPoints: (Number(prev.skillPoints) || 0) + 1
                                }));
                                sfx?.playSuccess?.();
                              }}
                              className="p-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-cyan"
                            >
                              Уровень +1
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPlayer(prev => ({
                                  ...prev,
                                  level: 50,
                                  skillPoints: Math.max(Number(prev.skillPoints) || 0, 50)
                                }));
                                sfx?.playSuccess?.();
                              }}
                              className="p-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-cyan"
                            >
                              Уровень 50
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                const maxPerks = {
                                  eye: 5, psychologist: 5, mechanic: 5, bargain: 5,
                                  logistics: 5, media: 5, it_diagnostic: 5, lawyer: 5,
                                  dismantle: 5, garage_boss: 5, auctioneer: 5
                                };
                                setPlayer(prev => ({ ...prev, perks: maxPerks }));
                                sfx?.playSuccess?.();
                              }}
                              className="p-2 rounded-xl bg-purple-950 hover:bg-purple-900 border border-purple-500/40 text-purple-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-purple"
                            >
                              Прокачать все навыки
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setPlayer(prev => ({
                                  ...prev,
                                  equipment: { gaugeTier: 2, obdTier: 3, garageTier: 3 }
                                }));
                                sfx?.playSuccess?.();
                              }}
                              className="p-2 rounded-xl bg-amber-950 hover:bg-amber-900 border border-amber-500/40 text-amber-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-amber"
                            >
                              Прокачать всё оснащение
                            </button>
                          </div>
                        </div>
                      )}
                      {developerAuth.open && (
                        <div className="pt-3 border-t border-slate-800 space-y-2">
                          <label className="block text-[10px] text-slate-400">PIN-код разработчика</label>
                          <div className="flex gap-2">
                            <input
                              type="password"
                              inputMode="numeric"
                              maxLength="8"
                              value={developerAuth.pin}
                              onChange={event => setDeveloperAuth(prev => ({ ...prev, pin: event.target.value, error: false }))}
                              onKeyDown={event => { if (event.key === 'Enter') authorizeDeveloperMode(); }}
                              placeholder="Введите PIN"
                              className="flex-1 min-w-0 bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-amber-500 settings-dev-input"
                            />
                            <button onClick={authorizeDeveloperMode} className="px-3 py-2 rounded-xl bg-amber-600 text-slate-950 text-[10px] font-black">Войти</button>
                          </div>
                          {developerAuth.error && <div className="text-[10px] text-rose-400">Неверный PIN-код</div>}
                        </div>
                      )}
                    </div>
                  )}

                  {/* 10. ФУТЕР ВЕРСИИ */}
                  <footer className="text-center pt-2 pb-2 text-[10px] text-slate-500 space-y-0.5 settings-footer">
                    <button
                      type="button"
                      onClick={handleVersionTap}
                      className="text-[11px] text-slate-500 hover:text-slate-400 font-mono transition active:scale-95 cursor-pointer"
                    >
                      Барыга: Автоимперия <span className="font-mono text-slate-400 font-bold">v1.0.2 (Сборка 107)</span>
                    </button>
                    <div>Все права защищены • Сделано для автолюбителей</div>
                  </footer>

                </main>
              </div>
            )}`;

// ── 3. UPDATED MODALS JSX ───────────────────────────────────────
const newModalsBlock = `            {/* МОДАЛЬНОЕ ОКНО: ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ (152-ФЗ) */}
            {privacyModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 settings-modal-overlay">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-lg max-h-[85vh] flex flex-col shadow-2xl overflow-hidden settings-modal-dialog">
                  <div className="p-4 bg-slate-950 border-b border-slate-800 flex justify-between items-center shrink-0 settings-modal-header">
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <i className="fa-solid fa-shield-halved text-emerald-400"></i>
                      <span>Политика конфиденциальности</span>
                    </div>
                    <button
                      onClick={() => setPrivacyModalOpen(false)}
                      className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center text-xs transition active:scale-95 settings-modal-cancel"
                    >
                      <i className="fa-solid fa-xmark"></i>
                    </button>
                  </div>
                  <div className="p-4 overflow-y-auto space-y-3.5 text-xs text-slate-300 leading-relaxed custom-scrollbar">
                    <div className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800 text-[11px] text-slate-400 settings-modal-box">
                      Настоящая Политика составлена в строгом соответствии с Федеральным законом РФ № 152-ФЗ «О персональных данных».
                    </div>
                    <div>
                      <div className="font-bold text-white text-xs mb-1">1. Исключительно локальное хранение данных</div>
                      <p className="text-slate-400 text-[11px]">Все игровые данные (имя персонажа, состояние баланса, гараж, статистика сделок и настройки) хранятся исключительно на вашем мобильном устройстве через локальное энергонезависимое хранилище (MMKV / localStorage). Мы не передаем данные на удаленные сервера.</p>
                    </div>
                    <div>
                      <div className="font-bold text-white text-xs mb-1">2. Отсутствие сбора персональных данных</div>
                      <p className="text-slate-400 text-[11px]">Приложение «Барыга: Автоимперия» не запрашивает, не собирает и не обрабатывает ваши персональные данные: паспортные данные, номера телефонов, адреса электронной почты, геолокацию, контакты или банковские реквизиты. Все совпадения имен персонажей и госномеров являются художественным вымыслом.</p>
                    </div>
                    <div>
                      <div className="font-bold text-white text-xs mb-1">3. Полная автономность (Offline)</div>
                      <p className="text-slate-400 text-[11px]">Игра работает на 100% автономно без необходимости постоянного интернет-соединения. Игра не содержит трекеров персональных данных или скрытой телеметрии.</p>
                    </div>
                    <div>
                      <div className="font-bold text-white text-xs mb-1">4. Право на удаление данных</div>
                      <p className="text-slate-400 text-[11px]">Пользователь имеет право в любой момент полностью удалить все накопленные данные и игровой прогресс прямо в меню «Настройки» через кнопку «Сбросить все сохранения» или удалив приложение с устройства.</p>
                    </div>
                  </div>
                  <div className="p-3 bg-slate-950 border-t border-slate-800 flex justify-end shrink-0 settings-modal-footer">
                    <button
                      onClick={() => setPrivacyModalOpen(false)}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition active:scale-95"
                    >
                      Понятно, закрыть
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* МОДАЛЬНОЕ ОКНО: ЭКСПОРТ СОХРАНЕНИЯ */}
            {exportSaveModalOpen && (
              <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 settings-modal-overlay">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 max-w-sm w-full space-y-3 shadow-2xl settings-modal-dialog">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2 settings-modal-header">
                    <h3 className="text-xs font-black text-white flex items-center gap-1.5">
                      <i className="fa-solid fa-file-export text-sky-400"></i>
                      <span>Экспорт сохранения</span>
                    </h3>
                    <button onClick={() => setExportSaveModalOpen(false)} className="text-slate-400 hover:text-white text-xs px-2 py-1">✕</button>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Скопируйте данный защищённый код. Сохраните его в заметки или перешлите себе в Telegram для восстановления на другом устройстве:
                  </p>
                  <textarea
                    readOnly
                    value={exportSaveCode}
                    className="w-full h-28 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-[9px] font-mono text-emerald-400 select-all focus:outline-none settings-modal-textarea"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setExportSaveModalOpen(false)}
                      className="w-1/3 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl text-xs transition active:scale-95 settings-modal-cancel"
                    >
                      Закрыть
                    </button>
                    <button
                      onClick={handleCopyExportCode}
                      className="w-2/3 py-2 bg-sky-500 hover:bg-sky-400 text-slate-950 font-black rounded-xl text-xs uppercase transition active:scale-95 shadow-md"
                    >
                      <i className="fa-regular fa-copy mr-1"></i> Скопировать
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* МОДАЛЬНОЕ ОКНО: ИМПОРТ СОХРАНЕНИЯ */}
            {importSaveModalOpen && (
              <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 settings-modal-overlay">
                <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 max-w-sm w-full space-y-3 shadow-2xl settings-modal-dialog">
                  <div className="flex justify-between items-center border-b border-slate-800 pb-2 settings-modal-header">
                    <h3 className="text-xs font-black text-white flex items-center gap-1.5">
                      <i className="fa-solid fa-file-import text-amber-400"></i>
                      <span>Импорт сохранения</span>
                    </h3>
                    <button onClick={() => setImportSaveModalOpen(false)} className="text-slate-400 hover:text-white text-xs px-2 py-1">✕</button>
                  </div>
                  <p className="text-[10px] text-slate-400 leading-relaxed">
                    Вставьте код сохранения ниже. Текущий баланс и гараж будут заменены данными из бэкапа:
                  </p>
                  <textarea
                    placeholder="Вставьте код бэкапа сюда..."
                    value={importSaveCode}
                    onChange={e => setImportSaveCode(e.target.value)}
                    className="w-full h-28 bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-[10px] font-mono text-amber-300 focus:outline-none focus:border-amber-500 settings-modal-textarea-amber"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => setImportSaveModalOpen(false)}
                      className="w-1/3 py-2 bg-slate-800 text-slate-300 font-bold rounded-xl text-xs transition active:scale-95 settings-modal-cancel"
                    >
                      Отмена
                    </button>
                    <button
                      onClick={handleApplyImportCode}
                      className="w-2/3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black rounded-xl text-xs uppercase transition active:scale-95 shadow-md"
                    >
                      Восстановить
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* МОДАЛЬНОЕ ОКНО: ПОДТВЕРЖДЕНИЕ СБРОСА ПРОГРЕССА */}
            {resetGameModalOpen && (
              <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex items-center justify-center p-4 settings-modal-overlay">
                <div className="bg-slate-900 border border-rose-500/50 rounded-3xl p-5 max-w-sm w-full space-y-3.5 shadow-2xl text-center settings-modal-dialog">
                  <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center text-xl mx-auto border border-rose-500/40">
                    <i className="fa-solid fa-triangle-exclamation"></i>
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase">Полное удаление?</h3>
                    <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">
                      Все ваши купленные автомобили, прокачанные навыки Михалыча, баланс и репутация будут удалены навсегда. Отменить это действие невозможно!
                    </p>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => setResetGameModalOpen(false)}
                      className="w-1/2 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl text-xs transition settings-modal-cancel"
                    >
                      Отмена
                    </button>
                    <button
                      onClick={handleExecuteFullReset}
                      className="w-1/2 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-xl text-xs uppercase tracking-wider transition active:scale-95 shadow-lg shadow-rose-950/50"
                    >
                      Стереть всё
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* МОДАЛЬНОЕ ОКНО: ПОДТВЕРЖДЕНИЕ ПОКУПКИ АВТОМОБИЛЯ */}
            {purchaseConfirmModal && (
              <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-sm flex items-center justify-center p-4 settings-modal-overlay">
                <div className="bg-slate-900 border border-amber-500/50 rounded-3xl p-5 max-w-sm w-full space-y-3 shadow-2xl text-center settings-modal-dialog">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-lg mx-auto border border-amber-500/40">
                    <i className="fa-solid fa-shield-halved"></i>
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-white uppercase">Подтверждение сделки</h3>
                    <p className="text-xs font-bold text-amber-300 mt-1">
                      {purchaseConfirmModal.car.fullName}
                    </p>
                    <p className="text-sm font-black text-white mt-0.5 font-mono">
                      {purchaseConfirmModal.price.toLocaleString()} ₽
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1.5 leading-snug">
                      Включена защита от случайных покупок для лотов дороже 100 000 ₽.
                    </p>
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => setPurchaseConfirmModal(null)}
                      className="w-1/2 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs transition active:scale-95 settings-modal-cancel"
                    >
                      Отмена
                    </button>
                    <button
                      onClick={() => {
                        setPurchaseConfirmModal(null);
                        buyCarFinal(true);
                      }}
                      className="w-1/2 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl text-xs uppercase transition active:scale-95 shadow-md"
                    >
                      Купить
                    </button>
                  </div>
                </div>
              </div>
            )}`;

// ── 4. PRECISE REPLACEMENTS IN CONTENT ──────────────────────────
const sIdx = content.indexOf("{activeApp === 'settings' && (");
if (sIdx === -1) {
  console.error("Could not find {activeApp === 'settings' && (");
  process.exit(1);
}

const privCommentMarker = '{/* МОДАЛЬНОЕ ОКНО: ПОЛИТИКА КОНФИДЕНЦИАЛЬНОСТИ';
const privCommentIdx = content.indexOf(privCommentMarker, sIdx);
if (privCommentIdx === -1) {
  console.error("Could not find privCommentMarker");
  process.exit(1);
}

const sEnd = content.lastIndexOf(')}', privCommentIdx) + 2;

const travelMarker = '{/* МОДАЛЬНОЕ ОКНО: ПРЕДЛОЖЕНИЕ ПОЕЗДКИ В ПОРТОВЫЙ ГОРОД';
const travelIdx = content.indexOf(travelMarker, privCommentIdx);
if (travelIdx === -1) {
  console.error("Could not find travelMarker");
  process.exit(1);
}

console.log('Replacing Settings JSX from', sIdx, 'to', sEnd);
console.log('Replacing Modals JSX from', privCommentIdx, 'to', travelIdx);

// Build updated file
const updatedContent = 
  content.slice(0, sIdx) +
  newSettingsBlock +
  nl + nl +
  newModalsBlock +
  nl + nl +
  '            ' +
  content.slice(travelIdx);

// ── 5. VALIDATE WITH BABEL AST PARSER ──────────────────────────
const startTag = '<script type="text/babel">';
const endTag = '</script>';
const codeStart = updatedContent.indexOf(startTag) + startTag.length;
const codeEnd = updatedContent.lastIndexOf(endTag);
const jsCode = updatedContent.slice(codeStart, codeEnd);

try {
  const ast = parser.parse(jsCode, {
    sourceType: 'module',
    plugins: ['jsx']
  });
  console.log('✓ Babel AST parse SUCCESS! Root body count:', ast.program.body.length);
} catch (err) {
  console.error('✗ AST parse ERROR:', err.message);
  if (err.loc) {
    console.error(`  Line ${err.loc.line}, Col ${err.loc.column}`);
  }
  process.exit(1);
}

// ── 6. COMPILE WITH BABEL TO VERIFY RUNTIME TRANSFORM ───────────
try {
  const babelMin = fs.readFileSync(path.resolve(__dirname, '..', 'vendor/babel.min.js'), 'utf8');
  const ctx = { window: {}, console };
  vm.createContext(ctx);
  vm.runInContext(babelMin, ctx);
  const res = ctx.Babel.transform(jsCode, { presets: ['react'] });
  console.log('✓ Babel compilation SUCCESS! Bundle length:', res.code.length);
  fs.writeFileSync(path.resolve(__dirname, 'compiled_bundle.js'), res.code, 'utf8');
} catch (err) {
  console.error('✗ Babel runtime compile ERROR:', err.message);
  process.exit(1);
}

// ── 7. WRITE UPDATED FILE (UTF-8, NO BOM) ──────────────────────
fs.writeFileSync(indexPath, updatedContent, 'utf8');
console.log('✓ Successfully wrote updated index.html!');
