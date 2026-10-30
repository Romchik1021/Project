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
      text: "Вон дед выкатил 'Чебурек' за 65 штук. Поет: 'не бит, не крашен, дед за хлебом ездил'. Не верь на слово, жми 'Осмотр'! Спасет карман.",
      btnText: null, // ждет нажатия кнопки на карточке
      highlight: '.market-card:first-child .btn-inspect, [data-car-id="cheburek_2101"] .btn-inspect',
      bindClick: '.market-card:first-child .btn-inspect, [data-car-id="cheburek_2101"] .btn-inspect',
      onNext: () => FTUEManager.setStep('FTUE_04_PAINT_GAUGE')
    },
    FTUE_04_PAINT_GAUGE: {
      text: "Доставай толщиномер! Тыкай в заднее правое крыло. Лови бегунок строго в зеленой зоне!",
      btnText: null,
      highlight: '[data-part="fender_rr"], #fender_rr',
      bindClick: '[data-part="fender_rr"], #fender_rr',
      onFailText: "Руки не тряси! Спокойно приложи прибор еще раз.",
      onSuccessText: "Опа! 580 микрон! Там шпатли в два пальца. Но погоди, давай глянем бумаги!",
      onNext: () => FTUEManager.setStep('FTUE_05_DOCS_CHECK')
    },
    FTUE_05_DOCS_CHECK: {
      text: "Никогда не бери тачку без сверки номеров и ПТС! Планка вварена или номер сгнил — деньги на ветер. Жми проверку документов!",
      btnText: null,
      highlight: '#btn-check-docs, .btn-inspect-docs',
      bindClick: '#btn-check-docs, .btn-inspect-docs',
      onNext: () => {
        alert("📋 ПТС: ДУБЛИКАТ. Номера кузова и мотора сходятся.");
        FTUEManager.setStep('FTUE_06_STETHOSCOPE');
      }
    },
    FTUE_06_STETHOSCOPE: {
      text: "Дед клянется, что мотор шепчет? Бери стетоскоп, прикладывай к клапанной крышке и слушай стуки!",
      btnText: null,
      highlight: '#btn-stethoscope, .btn-engine-listen',
      bindClick: '#btn-stethoscope, .btn-engine-listen',
      onNext: () => {
        FTUEManager.setStep('FTUE_07_BARGAIN_PATIENCE');
      }
    },
    FTUE_07_BARGAIN_PATIENCE: {
      text: "Гляди на звёзды терпения продавца (⭐⭐⭐⭐). Начнешь хамить без повода — дед выгонит. Жми по очереди: шпатлю и цокот клапанов!",
      btnText: null,
      highlight: '.bargain-argument-card, #btn-bargain-start',
      onNext: () => FTUEManager.setStep('FTUE_08_BARGAIN_DEAL')
    },
    FTUE_08_BARGAIN_DEAL: {
      text: "Красава! Сбили тринадцать штук чистыми фактами до 52 000 ₽. Жми 'Оформить сделку'!",
      btnText: null,
      highlight: '#btn-confirm-deal, .btn-deal-submit',
      bindClick: '#btn-confirm-deal, .btn-deal-submit',
      onNext: () => {
        if (typeof switchTab === 'function') switchTab('garage');
        FTUEManager.setStep('FTUE_09_GARAGE_WASH');
      }
    },
    FTUE_09_GARAGE_WASH: {
      text: "Тачка в боксе, но грязная как черт. Покупатель на такую не клюнет. Жми 'Помыть авто' — наведем блеск!",
      btnText: null,
      highlight: '#btn-wash-car, .btn-car-wash',
      bindClick: '#btn-wash-car, .btn-car-wash',
      onNext: () => FTUEManager.setStep('FTUE_10_SELL_PROFIT')
    },
    FTUE_10_SELL_PROFIT: {
      text: "Совсем другое дело! Ставь 69 000 ₽ и жми 'Выставить на продажу' — снимем первый куш!",
      btnText: null,
      highlight: '#btn-sell-car, .btn-sell-submit',
      bindClick: '#btn-sell-car, .btn-sell-submit',
      onNext: () => FTUEManager.completeTutorial()
    }
  },

  init() {
    this.injectStyles();
    this.createDOM();
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try { this.state = JSON.parse(saved); } catch(e) {}
    }
    if (this.state.step !== 'COMPLETED') {
      this.render();
    }
  },

  save() {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.state));
  },

  setStep(stepId) {
    this.state.step = stepId;
    this.save();
    this.render();
  },

  completeTutorial() {
    this.state.step = 'COMPLETED';
    this.save();
    this.hide();
    if (typeof sfx !== 'undefined' && sfx.playCash) sfx.playCash();
    alert("🏆 Обучение завершено! Михалыч: 'Гараж теперь твой, развивай бизнес!' (+15 200 ₽ кэша, +100 XP)");
  },

  openSandbox() {
    this.state.isSandbox = true;
    this.setStep('FTUE_04_PAINT_GAUGE');
  },

  injectStyles() {
    if (document.getElementById('ftue-styles')) return;
    const style = document.createElement('style');
    style.id = 'ftue-styles';
    style.innerHTML = `
      #ftue-overlay {
        position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
        background: rgba(10, 15, 25, 0.75); z-index: 9998;
        pointer-events: auto; display: none; transition: opacity 0.3s;
      }
      #ftue-dialog-card {
        position: fixed; bottom: 20px; left: 50%; transform: translateX(-50%);
        width: 92%; max-width: 480px; background: #1a2233; border: 2px solid #f39c12;
        border-radius: 12px; padding: 14px 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.8);
        z-index: 9999; color: #fff; font-family: sans-serif; display: none;
      }
      .ftue-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; }
      .ftue-avatar { font-weight: bold; color: #f1c40f; font-size: 14px; text-transform: uppercase; }
      .ftue-skip { background: transparent; border: none; color: #8892b0; font-size: 11px; cursor: pointer; text-decoration: underline; }
      .ftue-text { font-size: 13px; line-height: 1.4; color: #ecf0f1; margin-bottom: 12px; }
      .ftue-btn {
        width: 100%; padding: 10px; background: #27ae60; border: none; border-radius: 8px;
        color: #fff; font-weight: bold; font-size: 13px; cursor: pointer; text-transform: uppercase;
      }
      .ftue-pulse-target {
        position: relative !important; z-index: 9999 !important;
        outline: 3px solid #f1c40f !important; outline-offset: 4px;
        animation: ftuePulse 1.2s infinite alternate !important;
      }
      @keyframes ftuePulse {
        from { box-shadow: 0 0 4px #f1c40f; }
        to { box-shadow: 0 0 18px #f39c12; }
      }
    `;
    document.head.appendChild(style);
  },

  createDOM() {
    if (document.getElementById('ftue-overlay')) return;
    const overlay = document.createElement('div');
    overlay.id = 'ftue-overlay';

    const card = document.createElement('div');
    card.id = 'ftue-dialog-card';
    card.innerHTML = `
      <div class="ftue-header">
        <span class="ftue-avatar">🧔 Михалыч (Наставник)</span>
        <button class="ftue-skip" id="ftue-btn-skip">Пропустить</button>
      </div>
      <div class="ftue-text" id="ftue-text-body"></div>
      <button class="ftue-btn" id="ftue-btn-action">Далее</button>
    `;

    document.body.appendChild(overlay);
    document.body.appendChild(card);

    document.getElementById('ftue-btn-skip').onclick = () => {
      if (confirm("Михалыч предупреждает: Пропустишь школу — сольешь банк на первом же утопленнике. Точно скипнуть?")) {
        FTUEManager.completeTutorial();
      }
    };
  },

  render() {
    const conf = this.stepsConfig[this.state.step];
    if (!conf) return this.hide();

    const overlay = document.getElementById('ftue-overlay');
    const card = document.getElementById('ftue-dialog-card');
    const textBody = document.getElementById('ftue-text-body');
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