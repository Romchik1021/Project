const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

// 1. Refine filteredCars to keep tutorial Cheburek at index 0 when FTUE is active
const oldFilteredCars = `const filteredCars = useMemo(() => {
        return marketCars.filter(car => {`;

const newFilteredCars = `const filteredCars = useMemo(() => {
        let list = marketCars.filter(car => {`;

if (content.includes(oldFilteredCars)) {
  content = content.replace(oldFilteredCars, newFilteredCars);

  const oldSortEnd = `return 0;
        });
      }, [marketCars, marketFilter, player.currentCity]);`;

  const newSortEnd = `return 0;
        });
        if (ftueStep !== 'COMPLETED') {
          const tutIdx = list.findIndex(c => c.id === 'car_tutorial_cheburek');
          if (tutIdx > 0) {
            const [tut] = list.splice(tutIdx, 1);
            list.unshift(tut);
          }
        }
        return list;
      }, [marketCars, marketFilter, player.currentCity, ftueStep]);`;

  content = content.replace(oldSortEnd, newSortEnd);
  console.log('Pinned Cheburek to index 0 in filteredCars');
}

// 2. Refine market loading on mount
const oldMigratedMarket = `setMarketCars(migratedMarket);
            } else {
              setMarketCars(generateInitialMarket(180));
            }`;

const newMigratedMarket = `const finalMarket = (ftueStep !== 'COMPLETED' && !migratedMarket.some(c => c.id === 'car_tutorial_cheburek'))
                ? [generateTutorialCheburekLot(p.player?.currentCity || p.player?.city || 'Москва'), ...migratedMarket]
                : migratedMarket;
              setMarketCars(finalMarket);
            } else {
              setMarketCars(generateInitialMarket(180, p?.player?.currentCity || 'Москва'));
            }`;

if (content.includes(oldMigratedMarket)) {
  content = content.replace(oldMigratedMarket, newMigratedMarket);
  console.log('Refined market loading on mount');
}

// 3. In handleCompleteRegistration, ensure marketCars Cheburek city matches chosenCity
const oldHandleRegEnd = `setPlayer(newPlayer);
        setActiveApp('home');
        showPush('Добро пожаловать в игру!', \`Вы начали карьеру перекупа в г. \${chosenCity}. Удачи в сделках!\`);`;

const newHandleRegEnd = `setPlayer(newPlayer);
        setMarketCars(prev => {
          if (prev.some(c => c.id === 'car_tutorial_cheburek')) {
            return prev.map(c => c.id === 'car_tutorial_cheburek' ? { ...c, city: chosenCity } : c);
          }
          return [generateTutorialCheburekLot(chosenCity), ...prev];
        });
        setActiveApp('home');
        showPush('Добро пожаловать в игру!', \`Вы начали карьеру перекупа в г. \${chosenCity}. Удачи в сделках!\`);`;

if (content.includes(oldHandleRegEnd)) {
  content = content.replace(oldHandleRegEnd, newHandleRegEnd);
  console.log('Refined handleCompleteRegistration for marketCars');
}

fs.writeFileSync('index.html', content, 'utf8');
console.log('apply_ftue2.js finished successfully');
