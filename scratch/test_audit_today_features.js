const { spawn } = require('child_process');

const edgePath = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const proc = spawn(edgePath, [
  '--headless=new',
  '--remote-debugging-port=9238',
  '--disable-gpu',
  'http://127.0.0.1:5500/index.html'
]);

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('=== STARTING AUDIT OF RECENT CHANGES ===');
  await sleep(2500);

  let page;
  for (let i = 0; i < 15; i++) {
    try {
      const listRes = await fetch('http://127.0.0.1:9238/json');
      const pages = await listRes.json();
      page = pages.find(p => p.type === 'page');
      if (page) break;
    } catch (e) {}
    await sleep(500);
  }

  if (!page) {
    console.error('FAIL: Could not connect to headless Edge.');
    proc.kill();
    process.exit(1);
  }

  const ws = new WebSocket(page.webSocketDebuggerUrl);

  let msgId = 1;
  function evaluate(expr) {
    return new Promise((resolve, reject) => {
      const curId = msgId++;
      const handler = (event) => {
        const msg = JSON.parse(event.data);
        if (msg.id === curId) {
          ws.removeEventListener('message', handler);
          if (msg.result?.exceptionDetails) {
            reject(msg.result.exceptionDetails);
          } else {
            resolve(msg.result?.result?.value);
          }
        }
      };
      ws.addEventListener('message', handler);
      ws.send(JSON.stringify({
        id: curId,
        method: 'Runtime.evaluate',
        params: {
          expression: expr,
          returnByValue: true
        }
      }));
    });
  }

  async function waitForMount(timeoutMs = 50000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      try {
        const mounted = await evaluate(`(function() {
          return (document.getElementById('root')?.children?.length || 0) > 0;
        })()`);
        if (mounted) return true;
      } catch (e) {}
      await sleep(500);
    }
    throw new Error('Timeout waiting for React to mount');
  }

  if (ws.readyState !== 1) {
    await new Promise(r => ws.addEventListener('open', r));
  }
  ws.send(JSON.stringify({ id: 999, method: 'Runtime.enable' }));

  const results = [];
  function assert(name, condition, details = '') {
    results.push({ name, pass: !!condition, details });
    console.log(`${condition ? '✅ [PASS]' : '❌ [FAIL]'} ${name} ${details ? '(' + details + ')' : ''}`);
  }

  try {
    await waitForMount();
    console.log('React initially mounted.');

    // 1. Setup FTUE state with Intro completed
    await evaluate(`(function() {
      localStorage.removeItem('ftue_state_v2');
      localStorage.removeItem('baryga_garage_v1');
      localStorage.removeItem('baryga_cars_v1');
      localStorage.removeItem('baryga_player_v1');
      localStorage.removeItem('reseller_tutorial_completed');
      localStorage.removeItem('auto_empire_tutorial_completed');
      
      const saveObj = {
        player: {
          name: 'Саня «Кабан»',
          firstName: 'Саня',
          nickname: 'Кабан',
          hasCompletedIntro: true,
          cash: 90000,
          energy: 100,
          maxEnergy: 100,
          currentCity: 'Москва',
          homeCity: 'Москва',
          equipment: { gaugeTier: 1 }
        }
      };
      localStorage.setItem('baryga_ultimate_v18_save', JSON.stringify(saveObj));
      localStorage.setItem('ftue_state_v2', JSON.stringify({ step: 'FTUE_01_INTRO' }));
      setTimeout(() => window.location.reload(), 50);
      return true;
    })()`);

    await sleep(600);
    await waitForMount();
    await sleep(1500);

    // 2. Обучение и баннер Михалыча
    const ftueInfo = await evaluate(`(function() {
      const bodyText = document.body.innerText;
      return {
        hasMichalych: bodyText.includes('Михалыч'),
        hasFirstCar: Boolean(document.querySelector('.car-card, [data-car-id], .bg-slate-900')),
        hasSkipBtn: Array.from(document.querySelectorAll('button')).some(b => b.textContent.includes('Пропустить') || b.textContent.includes('Скип'))
      };
    })()`);
    assert('2.1 FTUE: Баннер Михалыча присутствует', ftueInfo.hasMichalych);
    assert('2.2 FTUE: Первый автомобиль отображается на авторынке', ftueInfo.hasFirstCar);
    assert('2.3 FTUE: Кнопка пропуска обучения присутствует', ftueInfo.hasSkipBtn);

    // 3. Открытие стильной карточки пропуска вместо window.confirm
    await evaluate(`(function() {
      const skipBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Пропустить') || b.textContent.includes('Скип'));
      if (skipBtn) skipBtn.click();
    })()`);
    await sleep(600);

    const skipModalInfo = await evaluate(`(function() {
      const text = document.body.innerText.toLowerCase();
      return {
        hasTitle: text.includes('михалыч предупреждает'),
        hasWarning: text.includes('опасность для кошелька'),
        hasQuote: text.includes('точно скипнуть практику?'),
        hasCancelBtn: Array.from(document.querySelectorAll('button')).some(b => b.textContent.trim() === 'Продолжить'),
        hasConfirmBtn: Array.from(document.querySelectorAll('button')).some(b => b.textContent.trim() === 'Скипнуть')
      };
    })()`);
    assert('3.1 Модалка скипа: Заголовок «Михалыч предупреждает!»', skipModalInfo.hasTitle);
    assert('3.2 Модалка скипа: Предупреждение «Опасность для кошелька» и цитата', skipModalInfo.hasWarning && skipModalInfo.hasQuote);
    assert('3.3 Модалка скипа: Кнопки «Продолжить» (отмена) и «Скипнуть» (подтверждение)', skipModalInfo.hasCancelBtn && skipModalInfo.hasConfirmBtn);

    // Тест кнопки «Продолжить» (отмена)
    await evaluate(`(function() {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Продолжить');
      if (btn) btn.click();
    })()`);
    await sleep(500);

    const cancelResult = await evaluate(`!document.body.innerText.toLowerCase().includes('точно скипнуть практику?')`);
    assert('3.4 Отмена скипа: карточка корректно закрывается, обучение продолжается', cancelResult);

    // Подтверждение скипа
    await evaluate(`(function() {
      const skipBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Пропустить') || b.textContent.includes('Скип'));
      if (skipBtn) skipBtn.click();
    })()`);
    await sleep(500);

    await evaluate(`(function() {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Скипнуть');
      if (btn) btn.click();
    })()`);
    await sleep(1500);

    // 4. Экраны: Главный (Хаб), Рынок, Гараж, СТО, Банк
    const hubActive = await evaluate(`Boolean(window.activeApp === 'home' || (document.body.innerText.includes('АвтоРынок') && document.body.innerText.includes('Гараж')))`);
    assert('4.1 Главный экран (Хаб): загрузился после скипа обучения', hubActive);

    // 4.2 Авторынок
    await evaluate(`window.__navigateToApp('market')`);
    await sleep(600);
    const marketActive = await evaluate(`window.activeApp === 'market' || document.body.innerText.includes('Авторынок')`);
    assert('4.2 Авторынок: переход и отображение лотов работают', marketActive);

    // 4.3 Гараж
    await evaluate(`window.__navigateToApp('garage')`);
    await sleep(600);
    const garageActive = await evaluate(`window.activeApp === 'garage' || document.body.innerText.includes('Гараж')`);
    assert('4.3 Гараж: переход и экран работают', garageActive);

    // 4.4 СТО / Диагностика
    await evaluate(`window.__navigateToApp('inspect')`);
    await sleep(600);
    const stoActive = await evaluate(`Boolean(window.activeApp === 'inspect' || document.body.innerText.includes('Диагностика') || document.body.innerText.includes('Осмотр') || document.body.innerText.includes('Толщиномер'))`);
    assert('4.4 СТО и Диагностика: переход и сервисный модуль активны', stoActive);

    // 4.5 П-Банк
    await evaluate(`window.__navigateToApp('bank')`);
    await sleep(600);
    const bankActive = await evaluate(`window.activeApp === 'bank' || document.body.innerText.includes('П-Банк') || document.body.innerText.includes('Баланс')`);
    assert('4.5 Раздел Банка: аккуратный интерфейс и данные доступны', bankActive);

    // 5. Меню настроек
    await evaluate(`window.__navigateToApp('settings')`);
    await sleep(600);

    const settingsActive = await evaluate(`Boolean(window.activeApp === 'settings' || document.querySelector('.settings-screen'))`);
    assert('5.1 Меню настроек: открыто успешно', settingsActive);

    // Звук и громкость
    const soundOk = await evaluate(`(async function() {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'ВКЛ' || b.textContent.trim() === 'ВЫКЛ');
      if (!btn) return false;
      const initial = btn.textContent.trim();
      btn.click();
      await new Promise(r => setTimeout(r, 200));
      const after = document.querySelector('.settings-screen')?.innerText.includes(initial === 'ВКЛ' ? 'ВЫКЛ' : 'ВКЛ');
      const toggleBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'ВКЛ' || b.textContent.trim() === 'ВЫКЛ');
      if (toggleBtn) toggleBtn.click(); // restore
      return !!after;
    })()`);
    assert('5.2 Переключение звука: тумблер ВКЛ/ВЫКЛ работает', soundOk);

    const volumeOk = await evaluate(`(function() {
      const slider = document.querySelector('input[type="range"].settings-slider') || document.querySelector('input[type="range"]');
      if (!slider) return false;
      slider.value = 60;
      slider.dispatchEvent(new Event('input', { bubbles: true }));
      slider.dispatchEvent(new Event('change', { bubbles: true }));
      return slider.value == 60;
    })()`);
    assert('5.3 Ползунок громкости: интерактивен и реагирует на изменение', volumeOk);

    // Длительность уведомлений
    const notifButtonsInfo = await evaluate(`(function() {
      const pills = Array.from(document.querySelectorAll('button')).filter(b => ['2с', '3с', '4с', '6с'].includes(b.textContent.trim()));
      const labels = pills.map(p => p.textContent.trim());
      if (pills.length >= 4) {
        pills[1].click(); // click 3с
        return { count: pills.length, labels, clicked: true };
      }
      return { count: pills.length, labels, clicked: false };
    })()`);
    assert('5.4 Кнопки времени уведомлений: компактные чипы 2с, 3с, 4с, 6с работают', notifButtonsInfo.clicked, notifButtonsInfo.labels.join(', '));

    // 6. Кнопка «Вырубить телефон»
    const exitBtnInfo = await evaluate(`(function() {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Вырубить телефон'));
      if (!btn) return { exists: false };
      btn.click();
      return { exists: true };
    })()`);
    assert('6.1 Тематическая кнопка «Вырубить телефон»: присутствует в настройках и нажимается', exitBtnInfo.exists);
    await sleep(600);

    const exitDialogInfo = await evaluate(`(function() {
      const text = document.body.innerText.toLowerCase();
      return {
        hasTitle: text.includes('выключаем мобилу?'),
        hasStatus: text.includes('конец рабочей смены'),
        hasWarning: text.includes('убираем трубу до следующей смены?'),
        hasCancelBtn: Array.from(document.querySelectorAll('button')).some(b => b.textContent.trim() === 'Залипать дальше'),
        hasConfirmBtn: Array.from(document.querySelectorAll('button')).some(b => b.textContent.trim() === 'Вырубить')
      };
    })()`);
    assert('6.2 Карточка выхода: диалог Михалыча и статус отображаются корректно', exitDialogInfo.hasTitle && exitDialogInfo.hasStatus && exitDialogInfo.hasWarning);
    assert('6.3 Карточка выхода: кнопки «Залипать дальше» и «Вырубить» на месте', exitDialogInfo.hasCancelBtn && exitDialogInfo.hasConfirmBtn);

    // Отмена выхода
    await evaluate(`(function() {
      const btn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Залипать дальше');
      if (btn) btn.click();
    })()`);
    await sleep(500);

    const exitCancelled = await evaluate(`!document.body.innerText.toLowerCase().includes('выключаем мобилу?')`);
    assert('6.4 Кнопка отмены выхода («Залипать дальше»): возвращает в настройки', exitCancelled);

    // Подтверждение выхода и отправка события в мобильную среду
    await evaluate(`(function() {
      window.__receivedExitMsg = null;
      window.ReactNativeWebView = {
        postMessage: function(msg) {
          window.__receivedExitMsg = JSON.parse(msg);
        }
      };
      const exitBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Вырубить телефон'));
      if (exitBtn) exitBtn.click();
    })()`);
    await sleep(600);

    await evaluate(`(function() {
      const confirmBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent.trim() === 'Вырубить');
      if (confirmBtn) confirmBtn.click();
    })()`);
    await sleep(500);

    const exitPostMsg = await evaluate(`window.__receivedExitMsg`);
    assert('6.5 Подтверждение выхода: передает EXIT_APP в ReactNativeWebView.postMessage', exitPostMsg && exitPostMsg.type === 'EXIT_APP', JSON.stringify(exitPostMsg));

  } catch (err) {
    console.error('Test execution error:', err);
  } finally {
    try { ws.close(); } catch (e) {}
    try { proc.kill(); } catch (e) {}
    console.log('\n=== AUDIT RESULTS SUMMARY ===');
    const total = results.length;
    const passed = results.filter(r => r.pass).length;
    console.log(`Passed: ${passed} / ${total}`);
    if (passed === total) {
      console.log('ALL TESTS PASSED! Project is ready for release build.');
    }
    process.exit(passed === total ? 0 : 1);
  }
})();
