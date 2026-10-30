const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

// 1. Fix handleRestartTutorial
content = content.replace(
  `      const handleRestartTutorial = () => {
        try {
          localStorage.removeItem('reseller_tutorial_completed');
        } catch (e) { }
        setPlayer(prev => ({ ...prev, hasCompletedIntro: false }));
        setTutorialActive(true);
        setActiveApp('home');
        showPush('Обучение', 'Обучение с Михалычем перезапущено!');
      };`,
  `      const handleRestartTutorial = () => {
        try {
          localStorage.removeItem('reseller_tutorial_completed');
          localStorage.removeItem('ftue_state_v2');
        } catch (e) { }
        setPlayer(prev => ({ ...prev, hasCompletedIntro: true, tutorialRewardClaimed: false }));
        handleSetFtueStep('FTUE_01_INTRO');
        setActiveApp('home');
        showPush('Обучение', 'Обучение с Михалычем перезапущено!');
      };`
);

// 2. Fix inspect-cheburek data-ftue-target
content = content.replace(
  `data-ftue-target={idx === 0 ? "inspect-cheburek" : undefined}`,
  `data-ftue-target={(car.id === 'car_tutorial_cheburek' || ftueStep === 'FTUE_03_MARKET_SELECT') ? "inspect-cheburek" : undefined}`
);

fs.writeFileSync('index.html', content, 'utf8');
console.log('Fixed errors in index.html');
