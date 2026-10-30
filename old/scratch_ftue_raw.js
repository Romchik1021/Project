<USER_REQUEST>
подумай как внедрить это обучение вместо того, что сейчас у меня есть
"
Ran command: Check file status (`powershell -Command "Get-Item 'f:\Project\index.html' | Select-Object Length, LastWriteTime"`)

```javascript
// ============================================================================
// FTUE & ТУТОРИАЛ: «ШКОЛА ПЕРЕКУПА МИХАЛЫЧА»
// ============================================================================

const FTUEManager = {
  STORAGE_KEY: 'ftue_state_v2',
  
  state: {
    step: 'FTUE_01_INTRO', // 'FTUE_01_INTRO' .. 'FTUE_10_SELL_PROFIT', 'COMPLETED'
    isSandbox: false,
    attempts: 0
  },

  stepsConfig: {
    FTUE_01_INTRO: {
      text: "Здорово, студент! Рынок б/у тачек — не салон с шампанским. Либо ты варишь маржу, либо тебя обувают на первом же перекрёстке. Слушай меня — останешься с деньгами.",
      btnText: "Я в деле, Михалыч!",
      highlight: null,
      onNext: () => FTUEManager.setStep('FTUE_02_ENERGY')
    },
    FTUE_02_ENERGY: {
      text: "Видишь молнию (⚡)? Это твои силы на день. Осмотр, проверка доков, споры у капота и бокс жрут силы. Ноль на шкале — с ног свалишься. Запомнил? Погнали на рынок!",
      btnText: "На авторынок ➔",
      highlight: '#energy-bar, .energy-container',
      action: () => {
        if (typeof switchTab === 'function') switchTab('market');
        FTUEManager.setStep('FTUE_03_MARKET_SELECT');
      }
    },
    FTUE_03_MARKET_SELECT: {
      text: "Вон дед выкатил 'Чебурек' за 65 штук. Поет: 'не бит, не крашен, дед за хлебом ездил'. Не верь на слово, жми 'Осмот
<truncated 7934 bytes>
 textBody = document.getElementById('ftue-text-body');
    const btnAction = document.getElementById('ftue-btn-action');

    // Очистить предыдущий фокус
    document.querySelectorAll('.ftue-pulse-target').forEach(el => el.classList.remove('ftue-pulse-target'));

    overlay.style.display = 'block';
    card.style.display = 'block';
    textBody.innerText = conf.text;

    if (conf.btnText) {
      btnAction.style.display = 'block';
      btnAction.innerText = conf.btnText;
      btnAction.onclick = () => {
        if (conf.action) conf.action();
        else if (conf.onNext) conf.onNext();
      };
    } else {
      btnAction.style.display = 'none';
    }

    if (conf.highlight) {
      const el = document.querySelector(conf.highlight);
      if (el) {
        el.classList.add('ftue-pulse-target');
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        if (conf.bindClick) {
          const handler = (e) => {
            el.removeEventListener('click', handler);
            if (conf.onNext) conf.onNext();
          };
          el.addEventListener('click', handler, { once: true });
        }
      }
    }
  },

  hide() {
    const overlay = document.getElementById('ftue-overlay');
    const card = document.getElementById('ftue-dialog-card');
    if (overlay) overlay.style.display = 'none';
    if (card) card.style.display = 'none';
    document.querySelectorAll('.ftue-pulse-target').forEach(el => el.classList.remove('ftue-pulse-target'));
  }
};

// Автозапуск при старте страницы
document.addEventListener('DOMContentLoaded', () => FTUEManager.init());
```
"
</USER_REQUEST>
<ADDITIONAL_METADATA>
The current local time is: 2026-10-10T01:03:05+07:00.

The user's current state is as follows:
Active Document: f:\Project\scratch\fix_gauge_standby.js (LANGUAGE_JAVASCRIPT)
Cursor is on line: 1
Other open documents:
- f:\Project\scratch\fix_gauge_standby.js (LANGUAGE_JAVASCRIPT)
</ADDITIONAL_METADATA>