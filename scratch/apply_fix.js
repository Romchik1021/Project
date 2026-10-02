const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');
const isCrlf = content.includes('\r\n');
const nl = isCrlf ? '\r\n' : '\n';

// 1. openContainerAuctionTerminal
const target1 = [
  '        // Проверка: находится ли игрок в городе порта',
  '        if (player.currentCity !== targetPortCity) {',
  '          setContainerAuction(prev => ({ ...prev, portCity: targetPortCity, travelPromptModal: true }));',
  '          return;',
  '        }',
  '',
  '        // Если игрок в порту — открываем терминал (при новом рейсе сбрасываем счетчик открытий)',
  '        initContainerAuctionRound(targetManifest, canStartNewVoyage);'
].join(nl);

const replace1 = [
  '        // Проверка: находится ли игрок в городе порта',
  '        if (player.currentCity !== targetPortCity) {',
  '          setShowExtraIncomeModal(false);',
  '          setContainerAuction(prev => ({ ...prev, portCity: targetPortCity, travelPromptModal: true }));',
  '          return;',
  '        }',
  '',
  '        // Если игрок в порту — открываем терминал (при новом рейсе сбрасываем счетчик открытий)',
  '        setShowExtraIncomeModal(false);',
  '        initContainerAuctionRound(targetManifest, canStartNewVoyage);'
].join(nl);

// 2. openGarageAuction
const target2 = [
  '          setGarageAuctionBox(newBox);',
  '        }',
  '        setGarageAuctionStep(\'bid\');'
].join(nl);

const replace2 = [
  '          setGarageAuctionBox(newBox);',
  '        }',
  '        setShowExtraIncomeModal(false);',
  '        setGarageAuctionStep(\'bid\');'
].join(nl);

// 3. navigateToApp
const target3 = [
  '        if (app === \'extraIncome\' || app === \'extra_income\') {',
  '          setShowExtraIncomeModal(true);',
  '          return;',
  '        }',
  '        if (app === \'tools\') {'
].join(nl);

const replace3 = [
  '        if (app === \'extraIncome\' || app === \'extra_income\') {',
  '          setShowExtraIncomeModal(true);',
  '          return;',
  '        }',
  '        setShowExtraIncomeModal(false);',
  '        if (app === \'tools\') {'
].join(nl);

// 4. startFreelanceInspection
const target4 = [
  '        sfx.playTap();',
  '        setActiveFreelanceOrder(order);'
].join(nl);

const replace4 = [
  '        sfx.playTap();',
  '        setShowExtraIncomeModal(false);',
  '        setActiveFreelanceOrder(order);'
].join(nl);

// 5. Tab 1 button (Freelance - Выехать на осмотр)
const target5 = [
  '                                    <button',
  '                                      onClick={() => startFreelanceInspection(order)}',
  '                                      className="btn-freelance-inspect'
].join(nl);

const replace5 = [
  '                                    <button',
  '                                      onClick={() => {',
  '                                        sfx.playTap();',
  '                                        setShowExtraIncomeModal(false);',
  '                                        startFreelanceInspection(order);',
  '                                      }}',
  '                                      className="btn-freelance-inspect'
].join(nl);

// 6. Tab 2 button (Barn / Гаражи - Начать торги в ГСК)
const target6 = [
  '                              <button',
  '                                onClick={() => {',
  '                                  sfx.playTap();',
  '                                  openGarageAuction();',
  '                                }}'
].join(nl);

const replace6 = [
  '                              <button',
  '                                onClick={() => {',
  '                                  sfx.playTap();',
  '                                  setShowExtraIncomeModal(false);',
  '                                  openGarageAuction();',
  '                                }}'
].join(nl);

// 7. Tab 3 button (Containers / Контейнеры - Войти/Купить)
const target7 = [
  '                              <button',
  '                                onClick={() => {',
  '                                  sfx.playTap();',
  '                                  openContainerAuctionTerminal();',
  '                                }}'
].join(nl);

const replace7 = [
  '                              <button',
  '                                onClick={() => {',
  '                                  sfx.playTap();',
  '                                  setShowExtraIncomeModal(false);',
  '                                  openContainerAuctionTerminal();',
  '                                }}'
].join(nl);

// 8. travelPromptModal button (Купить билет в г. ...)
const target8 = [
  '                    <button',
  '                      onClick={() => {',
  '                        sfx.playTap?.();',
  '                        setContainerAuction(prev => ({ ...prev, travelPromptModal: false }));',
  '                        navigateToApp(\'transport\');',
  '                      }}'
].join(nl);

const replace8 = [
  '                    <button',
  '                      onClick={() => {',
  '                        sfx.playTap?.();',
  '                        setShowExtraIncomeModal(false);',
  '                        setContainerAuction(prev => ({ ...prev, travelPromptModal: false }));',
  '                        navigateToApp(\'transport\');',
  '                      }}'
].join(nl);

// 9. garageAuctionModal z-index
const target9 = [
  '            {garageAuctionModal && garageAuctionBox && (',
  '              <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md'
].join(nl);

const replace9 = [
  '            {garageAuctionModal && garageAuctionBox && (',
  '              <div className="fixed inset-0 z-[130] bg-black/85 backdrop-blur-md'
].join(nl);

const checks = [
  ['1. openContainerAuctionTerminal', target1, replace1],
  ['2. openGarageAuction', target2, replace2],
  ['3. navigateToApp', target3, replace3],
  ['4. startFreelanceInspection', target4, replace4],
  ['5. Tab 1 button', target5, replace5],
  ['6. Tab 2 button', target6, replace6],
  ['7. Tab 3 button', target7, replace7],
  ['8. travelPromptModal button', target8, replace8],
  ['9. garageAuctionModal z-index', target9, replace9],
];

let allOk = true;
checks.forEach(([name, target]) => {
  const count = content.split(target).length - 1;
  console.log(name + ': ' + (count === 1 ? 'Found 1 instance [OK]' : 'Count = ' + count + ' [FAIL]'));
  if (count !== 1) allOk = false;
});

if (allOk) {
  checks.forEach(([name, target, replace]) => {
    content = content.replace(target, replace);
  });
  fs.writeFileSync('index.html', content, 'utf8');
  console.log('All changes applied successfully to index.html!');
} else {
  console.error('Aborting: some targets were not found uniquely.');
  process.exit(1);
}
