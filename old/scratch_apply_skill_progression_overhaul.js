const fs = require('fs');
const path = require('path');

const indexHtmlPath = path.resolve(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexHtmlPath, 'utf8');

console.log('Original content length:', content.length);

function toCRLF(str) {
  return str.replace(/\r?\n/g, '\r\n');
}

function replaceBlock(oldStr, newStr, label) {
  const target = toCRLF(oldStr);
  const replacement = toCRLF(newStr);
  if (!content.includes(target)) {
    throw new Error(`Target not found for: ${label}`);
  }
  content = content.replace(target, replacement);
  console.log(`✓ Replaced: ${label}`);
}

// 1. Update SKILLS_DB and define getSkillPointsForLevel & checkLevelUp
const oldSkillsDbStr = `    const SKILLS_DB = [
      { key: 'eye', title: 'Глаз-алмаз', desc: '+25% к шансу выявить скрытую шпаклёвку органолептически' },
      { key: 'psychologist', title: 'Психолог', desc: '+1 дополнительный ход терпения у продавцов' },
      { key: 'mechanic', title: 'Механик', desc: 'Скидка -20% на детейлинг и ремонт в сервисе' },
      { key: 'bargain', title: 'Красноречие', desc: '+20% к размеру скидки за каждый аргумент в торге' },
      { key: 'logistics', title: 'Логист', desc: 'Скидка на билеты между городами (-10% за ур., до -50%)' },
      { key: 'media', title: 'Медиа-гуру', desc: '+25% к приросту подписчиков в блоге' },
      { key: 'it_diagnostic', title: 'IT-Диагност', desc: '+15% точности сканера ELM 327 и +15% навара с кодирования PROS' },
      { key: 'lawyer', title: 'Юрист / Безопасник', desc: 'Скидка -20% на платные базы (ГИБДД, РСА, Антифрод)' },
      { key: 'dismantle', title: 'Король Разборок', desc: '+20% к выручке от продажи снятых ништяков' },
      { key: 'garage_boss', title: 'Шеф Гаража', desc: 'Скидка -15% на запчасти и +15% навара за сервис' },
      { key: 'auctioneer', title: 'Аукционист', desc: 'Скидка на победную ставку в гаражах (-5% за ранг, до -25%) и шанс +4% за ранг выбить редкий джекпот/капсулу' },
    ];`;

const newSkillsDbStr = `    function getSkillPointsForLevel(newLevel) {
      if (newLevel <= 10) {
        return 2; // Уровни 2-10: по 2 очка за уровень (18 очков)
      }
      if (newLevel <= 30) {
        return 1; // Уровни 11-30: по 1 очку за уровень (20 очков)
      }
      // Уровни 31-50: по 1 очку только на четных уровнях (10 очков)
      return (newLevel % 2 === 0) ? 1 : 0;
    }

    function checkLevelUp(currentXP, currentLevel, currentSP, claimedRanks = []) {
      let xp = Number(currentXP) || 0;
      let level = Number(currentLevel) || 1;
      let sp = Number(currentSP) || 0;
      const levelUps = [];
      const rankUps = [];
      const updatedClaimedRanks = Array.isArray(claimedRanks) ? [...claimedRanks] : [];
      let req = getRequiredXP(level);

      while (xp >= req && level < 50) {
        xp -= req;
        level += 1;
        const awardedSP = getSkillPointsForLevel(level);
        sp += awardedSP;
        levelUps.push({ level, sp: awardedSP });

        const prevRank = getRankByLevel(level - 1);
        const newRank = getRankByLevel(level);
        if (newRank.title !== prevRank.title && !updatedClaimedRanks.includes(newRank.title)) {
          sp += 1;
          updatedClaimedRanks.push(newRank.title);
          rankUps.push(newRank);
        }

        req = getRequiredXP(level);
      }

      return {
        xp,
        level,
        sp,
        rank: getRankByLevel(level).title,
        claimedRankBonuses: updatedClaimedRanks,
        levelUps,
        rankUps
      };
    }

    const SKILLS_DB = [
      { key: 'eye', title: 'Глаз-алмаз', desc: '+25% к шансу выявить скрытую шпаклёвку органолептически', maxLevel: 5 },
      { key: 'psychologist', title: 'Психолог', desc: '+1 ход терпения за каждые 2 ранга (до +3 ходов на 5-м ранге)', maxLevel: 5 },
      { key: 'mechanic', title: 'Механик', desc: '-5% за ранг на обслуживание и запчасти (до -25% на 5-м ранге)', maxLevel: 5 },
      { key: 'bargain', title: 'Красноречие', desc: '+5% за ранг к скидке за каждый аргумент в торге (до +25% на 5-м ранге)', maxLevel: 5 },
      { key: 'logistics', title: 'Логист', desc: 'Скидка на билеты между городами (-10% за ур., до -50%)', maxLevel: 5 },
      { key: 'media', title: 'Медиа-гуру', desc: '+25% к приросту подписчиков в блоге', maxLevel: 5 },
      { key: 'it_diagnostic', title: 'IT-Диагност', desc: '+15% точности сканера ELM 327 и +15% навара с кодирования PROS', maxLevel: 5 },
      { key: 'lawyer', title: 'Юрист / Безопасник', desc: 'Скидка -20% на платные базы (ГИБДД, РСА, Антифрод)', maxLevel: 5 },
      { key: 'dismantle', title: 'Король Разборок', desc: '+20% к выручке от продажи снятых ништяков', maxLevel: 5 },
      { key: 'garage_boss', title: 'Шеф Гаража', desc: 'Скидка -15% на запчасти и +15% навара за сервис', maxLevel: 5 },
      { key: 'auctioneer', title: 'Аукционист', desc: 'Скидка на победную ставку в гаражах (-5% за ранг, до -25%) и шанс +4% за ранг выбить редкий джекпот/капсулу', maxLevel: 5 },
    ];`;

replaceBlock(oldSkillsDbStr, newSkillsDbStr, 'SKILLS_DB');

// 2. Early migration block in localStorage
const oldEarlyPlayerMigration = `          ['cash', 'totalProfit', 'rep', 'level', 'xp'].forEach(prop => {
            if (parsedSave.player[prop] === null) {
              parsedSave.player[prop] = prop === 'cash' ? 90000 : (prop === 'rep' ? 5.0 : 0);
              changed = true;
            }
          });`;

const newEarlyPlayerMigration = `          ['cash', 'totalProfit', 'rep', 'level', 'xp'].forEach(prop => {
            if (parsedSave.player[prop] === null) {
              parsedSave.player[prop] = prop === 'cash' ? 90000 : (prop === 'rep' ? 5.0 : 0);
              changed = true;
            }
          });

          // Миграция прогрессии навыков и вех рангов (шкала 55 очков)
          const pLvl = Math.max(1, Math.min(50, Number(parsedSave.player.level) || 1));
          parsedSave.player.rank = parsedSave.player.rank || getRankByLevel(pLvl).title;
          const earnedRankBonuses = PLAYER_RANKS.filter(r => r.minLvl <= pLvl && r.minLvl > 1).map(r => r.title);
          parsedSave.player.claimedRankBonuses = Array.isArray(parsedSave.player.claimedRankBonuses)
            ? [...new Set([...parsedSave.player.claimedRankBonuses, ...earnedRankBonuses])]
            : earnedRankBonuses;

          const isTutDone = Boolean(parsedSave.player.tutorialRewardClaimed || parsedSave.player.starterQuests?.rewardClaimed || localStorage.getItem('reseller_tutorial_completed'));
          parsedSave.player.tutorialRewardClaimed = isTutDone;

          let calcEarnedSP = 0;
          for (let l = 2; l <= pLvl; l++) {
            calcEarnedSP += getSkillPointsForLevel(l);
          }
          calcEarnedSP += parsedSave.player.claimedRankBonuses.length;
          if (isTutDone) calcEarnedSP += 1;

          parsedSave.player.perks = parsedSave.player.perks || {};
          let allocatedPerks = 0;
          SKILLS_DB.forEach(s => {
            const v = Math.max(0, Math.min(5, Number(parsedSave.player.perks[s.key]) || 0));
            parsedSave.player.perks[s.key] = v;
            allocatedPerks += v;
          });
          const starterPerkAllocated = (parsedSave.player.perks.mechanic > 0 || parsedSave.player.perks.psychologist > 0 || parsedSave.player.perks.it_diagnostic > 0) ? 1 : 0;
          const netPerksBought = Math.max(0, allocatedPerks - starterPerkAllocated);
          const expSP = Math.max(0, calcEarnedSP - netPerksBought);
          parsedSave.player.skillPoints = Math.max(0, Math.min(55 - netPerksBought, Math.max(Number(parsedSave.player.skillPoints) || 0, expSP)));
          changed = true;`;

replaceBlock(oldEarlyPlayerMigration, newEarlyPlayerMigration, 'Early save migration');

// 3. TutorialModal Act 5 text and completion reward
const oldTutorialAct5Coupon = `{/* БОНУС ТУТОРИАЛА: КУПОН НА БЕСПЛАТНУЮ ПРОБИВКУ */}
                <div className="p-3 bg-gradient-to-r from-sky-950/80 to-slate-950 border border-sky-400/60 rounded-2xl flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sky-400 flex items-center justify-center text-xl shrink-0">
                    <i className="fa-solid fa-ticket"></i>
                  </div>
                  <div>
                    <div className="text-xs font-black text-sky-300">🎁 Подарочный купон от Михалыча</div>
                    <div className="text-[10px] text-slate-300 mt-0.5">1 бесплатная комплексная пробивка по базам ГИБДД/ФССП!</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sfx?.playCash?.();
                    onComplete({ freeDbCoupon: 1 });
                  }}`;

const newTutorialAct5Coupon = `{/* БОНУС ТУТОРИАЛА: ОЧКО НАВЫКОВ И КУПОН НА БЕСПЛАТНУЮ ПРОБИВКУ */}
                <div className="p-3 bg-gradient-to-r from-sky-950/80 to-slate-950 border border-sky-400/60 rounded-2xl flex items-center gap-3 text-left">
                  <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/50 text-sky-400 flex items-center justify-center text-xl shrink-0">
                    <i className="fa-solid fa-graduation-cap"></i>
                  </div>
                  <div>
                    <div className="text-xs font-black text-sky-300">🎁 Награда от Михалыча: +1 очко навыков</div>
                    <div className="text-[10px] text-slate-300 mt-0.5">+1 очко навыков и купон на бесплатную проверку баз ГИБДД/ФССП!</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    sfx?.playCash?.();
                    onComplete({ freeDbCoupon: 1, skillPoints: 1 });
                  }}`;

replaceBlock(oldTutorialAct5Coupon, newTutorialAct5Coupon, 'Tutorial Act 5');

// 4. defaultPlayer object and state initialization
const oldDefaultPlayerTail = `          unlockedAchievements: [],
          starterQuests: {
            step1Completed: false,
            step2Completed: false,
            step3Completed: false,
            isCompleted: false,
            rewardClaimed: false
          },
          lastVideoDay: 0,
          svhStorage: [],
          lastContainerAuctionDay: 0,
          containerCooldownUntilDay: 0,
        };`;

const newDefaultPlayerTail = `          rank: 'Новичок',
          claimedRankBonuses: [],
          tutorialRewardClaimed: false,
          unlockedAchievements: [],
          starterQuests: {
            step1Completed: false,
            step2Completed: false,
            step3Completed: false,
            isCompleted: false,
            rewardClaimed: false
          },
          lastVideoDay: 0,
          svhStorage: [],
          lastContainerAuctionDay: 0,
          containerCooldownUntilDay: 0,
        };`;

replaceBlock(oldDefaultPlayerTail, newDefaultPlayerTail, 'defaultPlayer tail');

// 5. useState save hydration in App
const oldHydrateReturn = `              return {
                ...defaultPlayer,
                ...p,
                firstName: p.firstName || (p.name ? p.name.split(' ')[0] : defaultPlayer.firstName),
                nickname: p.nickname !== undefined ? p.nickname : defaultPlayer.nickname,
                city: p.city === 'Подмосковье' ? 'Подольск' : (p.city || p.homeCity || p.currentCity || defaultPlayer.city),
                homeCity: p.homeCity === 'Подмосковье' ? 'Подольск' : (p.homeCity || p.city || p.currentCity || defaultPlayer.homeCity),
                currentCity: p.currentCity === 'Подмосковье' ? 'Подольск' : (p.currentCity || p.city || p.homeCity || defaultPlayer.currentCity),
                specialization: loadedSpec,
                containerCooldownUntilDay: p.containerCooldownUntilDay || 0,
                patienceBonus: p.patienceBonus !== undefined ? p.patienceBonus : (loadedSpec === 'bargainer' ? 1 : 0),
                repairDiscount: p.repairDiscount !== undefined ? p.repairDiscount : (loadedSpec === 'mechanic' ? 0.20 : 0),
                garageSlots: p.garageSlots || p.garageCapacity || 2,
                garageCapacity: p.garageCapacity || p.garageSlots || 2,
                perks: { ...defaultPlayer.perks, ...(p.perks || {}) },
                equipment: { ...defaultPlayer.equipment, ...(p.equipment || {}) },
                starterQuests: { ...defaultPlayer.starterQuests, ...(p.starterQuests || {}) },
                boughtCities: Array.isArray(p.boughtCities) && p.boughtCities.length > 0 ? p.boughtCities.map(c => c === 'Подмосковье' ? 'Подольск' : c) : [(p.currentCity === 'Подмосковье' ? 'Подольск' : p.currentCity) || (p.homeCity === 'Подмосковье' ? 'Подольск' : p.homeCity) || 'Москва'],
                svhStorage: Array.isArray(p.svhStorage) ? p.svhStorage : [],
                unlockedAchievements: Array.isArray(p.unlockedAchievements) ? p.unlockedAchievements : [],
                completedEndgames: Array.isArray(p.completedEndgames) ? p.completedEndgames : [],
                museumCars: Array.isArray(p.museumCars) ? p.museumCars : [],
                govCars: Array.isArray(p.govCars) ? p.govCars : [],
                endgameGoal: p.endgameGoal || 'monopoly'
              };`;

const newHydrateReturn = `              const pLvl = Math.max(1, Math.min(50, Number(p.level) || 1));
              const pRank = p.rank || getRankByLevel(pLvl).title;
              const earnedRanks = PLAYER_RANKS.filter(r => r.minLvl <= pLvl && r.minLvl > 1).map(r => r.title);
              const claimedRankBonuses = Array.isArray(p.claimedRankBonuses)
                ? [...new Set([...p.claimedRankBonuses, ...earnedRanks])]
                : earnedRanks;

              const isTutDone = Boolean(p.tutorialRewardClaimed || p.starterQuests?.rewardClaimed || localStorage.getItem('reseller_tutorial_completed'));

              let calcEarnedSP = 0;
              for (let l = 2; l <= pLvl; l++) {
                calcEarnedSP += getSkillPointsForLevel(l);
              }
              calcEarnedSP += claimedRankBonuses.length;
              if (isTutDone) calcEarnedSP += 1;

              const loadedPerks = { ...defaultPlayer.perks, ...(p.perks || {}) };
              let allocatedPerks = 0;
              SKILLS_DB.forEach(s => {
                const v = Math.max(0, Math.min(5, Number(loadedPerks[s.key]) || 0));
                loadedPerks[s.key] = v;
                allocatedPerks += v;
              });
              const starterPerkAllocated = (loadedPerks.mechanic > 0 || loadedPerks.psychologist > 0 || loadedPerks.it_diagnostic > 0) ? 1 : 0;
              const netPerksBought = Math.max(0, allocatedPerks - starterPerkAllocated);
              const expSP = Math.max(0, calcEarnedSP - netPerksBought);
              const finalSkillPoints = Math.max(0, Math.min(55 - netPerksBought, Math.max(Number(p.skillPoints) || 0, expSP)));

              return {
                ...defaultPlayer,
                ...p,
                firstName: p.firstName || (p.name ? p.name.split(' ')[0] : defaultPlayer.firstName),
                nickname: p.nickname !== undefined ? p.nickname : defaultPlayer.nickname,
                city: p.city === 'Подмосковье' ? 'Подольск' : (p.city || p.homeCity || p.currentCity || defaultPlayer.city),
                homeCity: p.homeCity === 'Подмосковье' ? 'Подольск' : (p.homeCity || p.city || p.currentCity || defaultPlayer.homeCity),
                currentCity: p.currentCity === 'Подмосковье' ? 'Подольск' : (p.currentCity || p.city || p.homeCity || defaultPlayer.currentCity),
                specialization: loadedSpec,
                rank: pRank,
                claimedRankBonuses,
                tutorialRewardClaimed: isTutDone,
                skillPoints: finalSkillPoints,
                containerCooldownUntilDay: p.containerCooldownUntilDay || 0,
                patienceBonus: p.patienceBonus !== undefined ? p.patienceBonus : (loadedSpec === 'bargainer' ? 1 : 0),
                repairDiscount: p.repairDiscount !== undefined ? p.repairDiscount : (loadedSpec === 'mechanic' ? 0.05 : 0),
                garageSlots: p.garageSlots || p.garageCapacity || 2,
                garageCapacity: p.garageCapacity || p.garageSlots || 2,
                perks: loadedPerks,
                equipment: { ...defaultPlayer.equipment, ...(p.equipment || {}) },
                starterQuests: { ...defaultPlayer.starterQuests, ...(p.starterQuests || {}) },
                boughtCities: Array.isArray(p.boughtCities) && p.boughtCities.length > 0 ? p.boughtCities.map(c => c === 'Подмосковье' ? 'Подольск' : c) : [(p.currentCity === 'Подмосковье' ? 'Подольск' : p.currentCity) || (p.homeCity === 'Подмосковье' ? 'Подольск' : p.homeCity) || 'Москва'],
                svhStorage: Array.isArray(p.svhStorage) ? p.svhStorage : [],
                unlockedAchievements: Array.isArray(p.unlockedAchievements) ? p.unlockedAchievements : [],
                completedEndgames: Array.isArray(p.completedEndgames) ? p.completedEndgames : [],
                museumCars: Array.isArray(p.museumCars) ? p.museumCars : [],
                govCars: Array.isArray(p.govCars) ? p.govCars : [],
                endgameGoal: p.endgameGoal || 'monopoly'
              };`;

replaceBlock(oldHydrateReturn, newHydrateReturn, 'useState save hydration');

// 6. claimEndgameGoal
const oldEndgameXP = `        setPlayer(p => {
          let nextXP = (p.xp || 0) + goal.rewardXP;
          let nextLevel = p.level || 1;
          let nextSkillPoints = p.skillPoints || 0;
          let requiredXP = getRequiredXP(nextLevel);
          while (nextXP >= requiredXP) {
            nextXP -= requiredXP;
            nextLevel += 1;
            nextSkillPoints += 3;
            requiredXP = getRequiredXP(nextLevel);
          }
          return {
            ...p,
            cash: (p.cash || 0) + goal.reward,
            xp: nextXP,
            level: nextLevel,
            skillPoints: nextSkillPoints,
            completedEndgames: [...new Set([...(p.completedEndgames || []), goal.id])],
            endgameGoal: null
          };
        });`;

const newEndgameXP = `        setPlayer(p => {
          const { xp: nextXP, level: nextLevel, sp: nextSkillPoints, rank: nextRank, claimedRankBonuses: nextClaimedRanks, levelUps, rankUps } = checkLevelUp(
            (p.xp || 0) + goal.rewardXP,
            p.level || 1,
            p.skillPoints || 0,
            p.claimedRankBonuses
          );
          levelUps.forEach(({ level: lvl, sp: earnedSP }) => {
            showPush('НОВЫЙ УРОВЕНЬ!', \`Вы достигли уровня \${lvl}!\${earnedSP > 0 ? \` +\${earnedSP} очк\${earnedSP === 1 ? 'о' : 'а'} навыков.\` : ''}\`);
          });
          rankUps.forEach(r => {
            showPush('Повышение статуса!', 'Повышение статуса! +1 очко навыков.');
          });
          return {
            ...p,
            cash: (p.cash || 0) + goal.reward,
            xp: nextXP,
            level: nextLevel,
            skillPoints: nextSkillPoints,
            rank: nextRank,
            claimedRankBonuses: nextClaimedRanks,
            completedEndgames: [...new Set([...(p.completedEndgames || []), goal.id])],
            endgameGoal: null
          };
        });`;

replaceBlock(oldEndgameXP, newEndgameXP, 'Endgame XP level up');

// 7. addXP function
const oldAddXP = `      const addXP = (amount) => {
        let nextXP = player.xp + amount;
        let nextLvl = player.level;
        let nextSP = player.skillPoints;
        const levelUps = [];
        let reqXP = getRequiredXP(nextLvl);

        while (nextXP >= reqXP) {
          nextXP -= reqXP;
          nextLvl += 1;
          nextSP += 3;
          levelUps.push(nextLvl);
          reqXP = getRequiredXP(nextLvl);
        }

        setPlayer(p => ({ ...p, xp: nextXP, level: nextLvl, skillPoints: nextSP }));
        levelUps.forEach(level => showPush('НОВЫЙ УРОВЕНЬ!', \`Вы достигли уровня \${level}! +3 очка навыков.\`));
      };`;

const newAddXP = `      const addXP = (amount) => {
        const { xp: nextXP, level: nextLvl, sp: nextSP, rank: nextRank, claimedRankBonuses: nextClaimedRanks, levelUps, rankUps } = checkLevelUp(
          player.xp + amount,
          player.level,
          player.skillPoints,
          player.claimedRankBonuses
        );

        setPlayer(p => ({
          ...p,
          xp: nextXP,
          level: nextLvl,
          skillPoints: nextSP,
          rank: nextRank,
          claimedRankBonuses: nextClaimedRanks
        }));

        levelUps.forEach(({ level: lvl, sp: earnedSP }) => {
          showPush('НОВЫЙ УРОВЕНЬ!', \`Вы достигли уровня \${lvl}!\${earnedSP > 0 ? \` +\${earnedSP} очк\${earnedSP === 1 ? 'о' : 'а'} навыков.\` : ''}\`);
        });

        rankUps.forEach(r => {
          showPush('Повышение статуса!', 'Повышение статуса! +1 очко навыков.');
        });
      };`;

replaceBlock(oldAddXP, newAddXP, 'addXP function');

// 8. checkAchievements level up
const oldAchLevelUp = `        let nextXP = player.xp + xpBonus;
        let nextLvl = player.level;
        let nextSP = player.skillPoints;
        const levelUps = [];
        let reqXP = getRequiredXP(nextLvl);
        while (nextXP >= reqXP) {
          nextXP -= reqXP;
          nextLvl += 1;
          nextSP += 3;
          levelUps.push(nextLvl);
          reqXP = getRequiredXP(nextLvl);
        }

        setPlayer(p => ({
          ...p,
          cash: p.cash + cashBonus,
          xp: nextXP,
          level: nextLvl,
          skillPoints: nextSP,
          unlockedAchievements: [...new Set([...(p.unlockedAchievements || []), ...newUnlocked.map(a => a.id)])]
        }));

        sfx.playCash();
        newUnlocked.forEach(ach => {
          addBankRecord('income', \`Награда за достижение «\${ach.title}»\`, ach.reward, 'achieve');
          showPush('🏆 ДОСТИЖЕНИЕ!', \`«\${ach.title}» получено (+\${ach.reward.toLocaleString()} ₽, +\${ach.xp} XP)!\`);
        });
        levelUps.forEach(level => showPush('НОВЫЙ УРОВЕНЬ!', \`Вы достигли уровня \${level}! +3 очка навыков.\`));`;

const newAchLevelUp = `        const { xp: nextXP, level: nextLvl, sp: nextSP, rank: nextRank, claimedRankBonuses: nextClaimedRanks, levelUps, rankUps } = checkLevelUp(
          player.xp + xpBonus,
          player.level,
          player.skillPoints,
          player.claimedRankBonuses
        );

        setPlayer(p => ({
          ...p,
          cash: p.cash + cashBonus,
          xp: nextXP,
          level: nextLvl,
          skillPoints: nextSP,
          rank: nextRank,
          claimedRankBonuses: nextClaimedRanks,
          unlockedAchievements: [...new Set([...(p.unlockedAchievements || []), ...newUnlocked.map(a => a.id)])]
        }));

        sfx.playCash();
        newUnlocked.forEach(ach => {
          addBankRecord('income', \`Награда за достижение «\${ach.title}»\`, ach.reward, 'achieve');
          showPush('🏆 ДОСТИЖЕНИЕ!', \`«\${ach.title}» получено (+\${ach.reward.toLocaleString()} ₽, +\${ach.xp} XP)!\`);
        });
        levelUps.forEach(({ level: lvl, sp: earnedSP }) => {
          showPush('НОВЫЙ УРОВЕНЬ!', \`Вы достигли уровня \${lvl}!\${earnedSP > 0 ? \` +\${earnedSP} очк\${earnedSP === 1 ? 'о' : 'а'} навыков.\` : ''}\`);
        });
        rankUps.forEach(r => {
          showPush('Повышение статуса!', 'Повышение статуса! +1 очко навыков.');
        });`;

replaceBlock(oldAchLevelUp, newAchLevelUp, 'checkAchievements level up');

// 9. Mechanic repairs discount (0.20 -> 0.05)
// Line 13242
const oldMech1 = `        const discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);
        const cost = Math.max(10000, Math.round(baseCost * Math.max(0.4, discount)));`;
const newMech1 = `        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const cost = Math.max(10000, Math.round(baseCost * Math.max(0.4, discount)));`;

// Line 13285
const oldMech2 = `        const discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);
        const cost = Math.max(8000, Math.round(baseCost * Math.max(0.4, discount)));`;
const newMech2 = `        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const cost = Math.max(8000, Math.round(baseCost * Math.max(0.4, discount)));`;

// Line 13328
const oldMech3 = `        const discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);
        const cost = Math.max(6000, Math.round(baseCost * Math.max(0.4, discount)));`;
const newMech3 = `        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const cost = Math.max(6000, Math.round(baseCost * Math.max(0.4, discount)));`;

// Line 13384
const oldMech4 = `        const discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);
        const totalCost = Math.max(`;
const newMech4 = `        const discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);
        const totalCost = Math.max(`;

// Line 13455
const oldMech5 = `        const discount = 1 - (player.perks.mechanic * 0.20);
        const cost = Math.round(baseCost * Math.max(0.5, discount));`;
const newMech5 = `        const discount = 1 - (player.perks.mechanic * 0.05);
        const cost = Math.round(baseCost * Math.max(0.5, discount));`;

// Line 13585
const oldMech6 = `          let discount = 1 - (player.perks.mechanic * 0.20) - (player.perks.garage_boss * 0.15);`;
const newMech6 = `          let discount = 1 - (player.perks.mechanic * 0.05) - (player.perks.garage_boss * 0.15);`;

replaceBlock(oldMech1, newMech1, 'mech1');
replaceBlock(oldMech2, newMech2, 'mech2');
replaceBlock(oldMech3, newMech3, 'mech3');
replaceBlock(oldMech4, newMech4, 'mech4');
replaceBlock(oldMech5, newMech5, 'mech5');
replaceBlock(oldMech6, newMech6, 'mech6');

// 10. Psychologist patience bonus in handleSellerMessage and stars
const oldPsychPatience = `          let newPatience = (activeCar.patience !== undefined ? activeCar.patience : (activeCar.seller?.maxPatience || 5));
          if (travelBuff?.type === 'fresh_look' && (!activeCar.chatMessages || activeCar.chatMessages.length <= 1)) {
            newPatience += 1;
          }`;

const newPsychPatience = `          const psychBonus = Math.floor((player.perks?.psychologist || 0) / 2) + ((player.perks?.psychologist || 0) >= 5 ? 1 : 0);
          let newPatience = (activeCar.patience !== undefined ? activeCar.patience : ((activeCar.seller?.maxPatience || 5) + psychBonus));
          if (!activeCar.chatMessages || activeCar.chatMessages.length <= 1) {
            newPatience += psychBonus;
          }
          if (travelBuff?.type === 'fresh_look' && (!activeCar.chatMessages || activeCar.chatMessages.length <= 1)) {
            newPatience += 1;
          }`;

replaceBlock(oldPsychPatience, newPsychPatience, 'Psychologist patience bonus');

// 11. Bargain discount calculations (0.04/0.035 -> 0.05)
const oldBargain1 = `              const legalDiscountPct = 0.09 + (player.perks.bargain * 0.04) + (player.perks.lawyer * 0.03);`;
const newBargain1 = `              const legalDiscountPct = 0.09 + (player.perks.bargain * 0.05) + (player.perks.lawyer * 0.03);`;

const oldBargain2 = `              const techDiscountPct = 0.085 + (player.perks.bargain * 0.04);`;
const newBargain2 = `              const techDiscountPct = 0.085 + (player.perks.bargain * 0.05);`;

const oldBargain3 = `              const odoDiscountPct = 0.075 + (player.perks.bargain * 0.035);`;
const newBargain3 = `              const odoDiscountPct = 0.075 + (player.perks.bargain * 0.05);`;

const oldBargain4 = `              const foamDiscountPct = 0.07 + (player.perks.bargain * 0.035);`;
const newBargain4 = `              const foamDiscountPct = 0.07 + (player.perks.bargain * 0.05);`;

const oldBargain5 = `              const discountAmount = Math.round(activeCar.askingPrice * (0.04 + player.perks.bargain * 0.035) * sellerConcessionFactor * proofBonus);`;
const newBargain5 = `              const discountAmount = Math.round(activeCar.askingPrice * (0.04 + player.perks.bargain * 0.05) * sellerConcessionFactor * proofBonus);`;

replaceBlock(oldBargain1, newBargain1, 'bargain1');
replaceBlock(oldBargain2, newBargain2, 'bargain2');
replaceBlock(oldBargain3, newBargain3, 'bargain3');
replaceBlock(oldBargain4, newBargain4, 'bargain4');
replaceBlock(oldBargain5, newBargain5, 'bargain5');

// 12. upgradePerk maxRank check and toasts
const oldUpgradePerk = `      const upgradePerk = (perkKey) => {
        const cur = player.perks[perkKey] || 0;
        const maxRank = (perkKey === 'bargain' || perkKey === 'psychologist' || perkKey === 'mechanic') ? 3 : 5;
        if (cur >= maxRank) {
          showPush('Максимальный навык', \`Навык уже прокачан до \${maxRank} уровня!\`);
          return;
        }
        if (player.skillPoints <= 0) {
          showPush('Нет очков навыков', 'Повышайте уровень персонажа, чтобы получать очки навыков (+3 за уровень).');
          return;
        }
        sfx.playCash();
        const nextLevel = cur + 1;
        if (perkKey === 'auctioneer' && nextLevel >= 5) {
          checkAchievements('auction_master');
        }
        setPlayer(p => ({
          ...p,
          skillPoints: p.skillPoints - 1,
          perks: { ...p.perks, [perkKey]: nextLevel }
        }));
        showPush('Навык улучшен!', \`Уровень повышен до \${nextLevel}/\${maxRank}!\`);
      };`;

const newUpgradePerk = `      const upgradePerk = (perkKey) => {
        const cur = player.perks[perkKey] || 0;
        const maxRank = 5;
        if (cur >= maxRank) {
          showPush('Максимальный навык', \`Навык уже прокачан до \${maxRank} уровня!\`);
          return;
        }
        if (player.skillPoints <= 0) {
          showPush('Нет очков навыков', 'Повышайте уровень персонажа и статус перекупа, чтобы получать очки навыков.');
          return;
        }
        sfx.playCash();
        const nextLevel = cur + 1;
        if (perkKey === 'auctioneer' && nextLevel >= 5) {
          checkAchievements('auction_master');
        }
        setPlayer(p => ({
          ...p,
          skillPoints: p.skillPoints - 1,
          perks: { ...p.perks, [perkKey]: nextLevel }
        }));
        showPush('Навык улучшен!', \`Уровень повышен до \${nextLevel}/\${maxRank}!\`);
      };`;

replaceBlock(oldUpgradePerk, newUpgradePerk, 'upgradePerk');

// 13. devMaxSkills and devSetLevel
const oldDevSkills = `      const devSetLevel = (level) => {
        setPlayer(prev => ({ ...prev, level, xp: 0, skillPoints: Math.max(prev.skillPoints || 0, level >= 50 ? 150 : level * 3) }));
        showPush('Режим разработчика', \`Установлен уровень \${level}\`);
      };

      const devMaxSkills = () => {
        setPlayer(prev => ({
          ...prev,
          skillPoints: 0,
          perks: Object.fromEntries(Object.keys(prev.perks || {}).map(key => [key, (key === 'bargain' || key === 'psychologist' || key === 'mechanic') ? 3 : 5]))
        }));
        showPush('Режим разработчика', 'Все навыки прокачаны до максимума');
      };`;

const newDevSkills = `      const devSetLevel = (level) => {
        let sp = 0;
        for (let l = 2; l <= level; l++) {
          sp += getSkillPointsForLevel(l);
        }
        const earnedRanks = PLAYER_RANKS.filter(r => r.minLvl <= level && r.minLvl > 1).map(r => r.title);
        sp += earnedRanks.length;
        if (player.tutorialRewardClaimed || player.starterQuests?.rewardClaimed || localStorage.getItem('reseller_tutorial_completed')) {
          sp += 1;
        }
        setPlayer(prev => ({
          ...prev,
          level,
          xp: 0,
          rank: getRankByLevel(level).title,
          claimedRankBonuses: earnedRanks,
          skillPoints: Math.min(55, sp)
        }));
        showPush('Режим разработчика', \`Установлен уровень \${level} (\${sp} SP)\`);
      };

      const devMaxSkills = () => {
        setPlayer(prev => ({
          ...prev,
          skillPoints: 0,
          perks: Object.fromEntries(Object.keys(prev.perks || {}).map(key => [key, 5]))
        }));
        showPush('Режим разработчика', 'Все 11 навыков прокачаны до максимума (5/5)');
      };`;

replaceBlock(oldDevSkills, newDevSkills, 'devSetLevel and devMaxSkills');

// 14. claimStarterQuestReward
const oldStarterQuestClaim = `      const claimStarterQuestReward = () => {
        if (!player.starterQuests?.isCompleted || player.starterQuests?.rewardClaimed) return;
        sfx.playCash();
        setPlayer(prev => ({
          ...prev,
          cash: prev.cash + 5000,
          starterQuests: { ...prev.starterQuests, rewardClaimed: true }
        }));
        addXP(50);
        checkAchievements('baptism_by_fire');
        showPush('🎉 КУРС ЗАВЕРШЁН!', 'Получена награда: +5 000 ₽, +50 XP и достижение «Боевое крещение»!');
      };`;

const newStarterQuestClaim = `      const claimStarterQuestReward = () => {
        if (!player.starterQuests?.isCompleted || player.starterQuests?.rewardClaimed) return;
        sfx.playCash();
        setPlayer(prev => {
          const alreadyTutClaimed = Boolean(prev.tutorialRewardClaimed);
          return {
            ...prev,
            cash: prev.cash + 5000,
            skillPoints: (prev.skillPoints || 0) + (alreadyTutClaimed ? 0 : 1),
            tutorialRewardClaimed: true,
            starterQuests: { ...prev.starterQuests, rewardClaimed: true }
          };
        });
        addXP(50);
        checkAchievements('baptism_by_fire');
        showPush('🎉 КУРС ЗАВЕРШЁН!', 'Получена награда: +5 000 ₽, +50 XP, +1 очко навыков и достижение «Боевое крещение»!');
      };`;

replaceBlock(oldStarterQuestClaim, newStarterQuestClaim, 'claimStarterQuestReward');

// 15. TutorialModal onComplete in App
const oldTutAppComplete = `          {/* ОБУЧЕНИЕ: ТУТОРИАЛ МИХАЛЫЧА */}
          {tutorialActive && (
            <TutorialModal
              sfx={sfx}
              onComplete={(rewards) => {
                setTutorialActive(false);
                if (rewards?.freeDbCoupon) {
                  setPlayer(p => ({
                    ...p,
                    freeDbChecks: (p.freeDbChecks || 0) + rewards.freeDbCoupon
                  }));
                  showPush('🎁 Бонус обучения', 'Получен купон на 1 бесплатную проверку баз ГИБДД/ФССП!');
                }
                try {
                  localStorage.setItem('reseller_tutorial_completed', 'true');
                } catch (e) { }
              }}
              onSkip={() => {
                setTutorialActive(false);
                try {
                  localStorage.setItem('reseller_tutorial_completed', 'true');
                } catch (e) { }
              }}
            />
          )}`;

const newTutAppComplete = `          {/* ОБУЧЕНИЕ: ТУТОРИАЛ МИХАЛЫЧА */}
          {tutorialActive && (
            <TutorialModal
              sfx={sfx}
              onComplete={(rewards) => {
                setTutorialActive(false);
                setPlayer(p => {
                  const alreadyAwarded = Boolean(p.tutorialRewardClaimed);
                  return {
                    ...p,
                    freeDbChecks: (p.freeDbChecks || 0) + (rewards?.freeDbCoupon || 0),
                    skillPoints: (p.skillPoints || 0) + (alreadyAwarded ? 0 : 1),
                    tutorialRewardClaimed: true
                  };
                });
                showPush('🎁 Обучение Михалыча', 'Обучение завершено! +1 очко навыков и купон на проверку баз!');
                try {
                  localStorage.setItem('reseller_tutorial_completed', 'true');
                } catch (e) { }
              }}
              onSkip={() => {
                setTutorialActive(false);
                try {
                  localStorage.setItem('reseller_tutorial_completed', 'true');
                } catch (e) { }
              }}
            />
          )}`;

replaceBlock(oldTutAppComplete, newTutAppComplete, 'TutorialModal onComplete in App');

// 16. UI occurrences of maxRank in Profile and Upgrades modal
const oldUiMaxRank1 = `                        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                          {SKILLS_DB.map(s => {
                            const cur = player.perks[s.key] || 0;
                            const maxRank = (s.key === 'bargain' || s.key === 'psychologist' || s.key === 'mechanic') ? 3 : 5;
                            return (
                              <div key={s.key} className="bg-slate-900/70 p-1.5 rounded-lg border border-slate-800 flex justify-between items-center">
                                <span className="text-slate-300 truncate mr-1">{s.title}</span>
                                <span className="font-mono font-bold text-purple-400">{cur}/{maxRank}</span>
                              </div>
                            );
                          })}
                        </div>`;

const newUiMaxRank1 = `                        <div className="grid grid-cols-2 gap-1.5 text-[10px]">
                          {SKILLS_DB.map(s => {
                            const cur = player.perks[s.key] || 0;
                            const maxRank = s.maxLevel || 5;
                            return (
                              <div key={s.key} className="bg-slate-900/70 p-1.5 rounded-lg border border-slate-800 flex justify-between items-center">
                                <span className="text-slate-300 truncate mr-1">{s.title}</span>
                                <span className="font-mono font-bold text-purple-400">{cur}/{maxRank}</span>
                              </div>
                            );
                          })}
                        </div>`;

replaceBlock(oldUiMaxRank1, newUiMaxRank1, 'UI maxRank in Profile');

const oldUiMaxRank2 = `                    <div className="space-y-2.5">
                      {SKILLS_DB.map(s => {
                        const cur = player.perks[s.key] || 0;
                        const maxRank = (s.key === 'bargain' || s.key === 'psychologist' || s.key === 'mechanic') ? 3 : 5;
                        return (
                          <div key={s.key} className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-between gap-3 shadow-md hover:border-purple-500/30 transition-all">
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-purple-400 flex items-center gap-2">
                                <span>{s.title}</span>
                                <span className="text-purple-300 font-mono font-normal text-[11px]">({cur} / {maxRank})</span>
                              </div>
                              <div className="text-[10px] text-slate-400 leading-snug mt-0.5">{s.desc}</div>
                            </div>
                            <button
                              disabled={cur >= maxRank || player.skillPoints <= 0}
                              onClick={() => upgradePerk(s.key)}
                              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-30 disabled:pointer-events-none text-white font-bold rounded-xl text-xs shrink-0 active:scale-95 transition shadow"
                            >
                              + Качать
                            </button>
                          </div>
                        );
                      })}
                    </div>`;

const newUiMaxRank2 = `                    <div className="space-y-2.5">
                      {SKILLS_DB.map(s => {
                        const cur = player.perks[s.key] || 0;
                        const maxRank = s.maxLevel || 5;
                        return (
                          <div key={s.key} className="bg-slate-900 border border-slate-800 p-3.5 rounded-2xl flex items-center justify-between gap-3 shadow-md hover:border-purple-500/30 transition-all">
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-purple-400 flex items-center gap-2">
                                <span>{s.title}</span>
                                <span className="text-purple-300 font-mono font-normal text-[11px]">({cur} / {maxRank})</span>
                              </div>
                              <div className="text-[10px] text-slate-400 leading-snug mt-0.5">{s.desc}</div>
                            </div>
                            <button
                              disabled={cur >= maxRank || player.skillPoints <= 0}
                              onClick={() => upgradePerk(s.key)}
                              className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 disabled:opacity-30 disabled:pointer-events-none text-white font-bold rounded-xl text-xs shrink-0 active:scale-95 transition shadow"
                            >
                              + Качать
                            </button>
                          </div>
                        );
                      })}
                    </div>`;

replaceBlock(oldUiMaxRank2, newUiMaxRank2, 'UI maxRank in Upgrades Modal');

// 17. Dev settings buttons for XP and level
const oldDevButtonsXP = `                          <div className="grid grid-cols-4 gap-1.5">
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
                          </div>`;

const newDevButtonsXP = `                          <div className="grid grid-cols-4 gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                addXP(1000);
                                sfx?.playSuccess?.();
                              }}
                              className="p-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-cyan"
                            >
                              +1 000 XP
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                addXP(10000);
                                sfx?.playSuccess?.();
                              }}
                              className="p-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-cyan"
                            >
                              +10 000 XP
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const targetLvl = Math.min(50, (Number(player.level) || 1) + 1);
                                devSetLevel(targetLvl);
                                sfx?.playSuccess?.();
                              }}
                              className="p-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-cyan"
                            >
                              Уровень +1
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                devSetLevel(50);
                                sfx?.playSuccess?.();
                              }}
                              className="p-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-[10px] font-bold active:scale-95 transition settings-dev-btn-cyan"
                            >
                              Уровень 50
                            </button>
                          </div>`;

replaceBlock(oldDevButtonsXP, newDevButtonsXP, 'Dev settings buttons');

// Write back to index.html with CRLF preserved
fs.writeFileSync(indexHtmlPath, content, 'utf8');
console.log('✓ Successfully wrote updated content to index.html (new length:', content.length, ')');
