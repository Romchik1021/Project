const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');

// 1. Заменяем генератор цифр и букв на сбалансированный с системой Гаранта (Pity Timer)
const oldRandomLogic = /const randomLetter = \(\) =>[\s\S]*?const handleSelectRegion =/;

const newBalancedLogic = `const [pityCounter, setPityCounter] = React.useState(0);

      const randomLetter = () => GOST_ALLOWED_LETTERS[Math.floor(Math.random() * GOST_ALLOWED_LETTERS.length)];

      // Сбалансированный генератор цифр: ~78% рядовые, ~14% красивые, ~6.5% редкие, ~1.5% джекпот
      const randomDigits = (forceGood = false) => {
        const r = Math.random();
        if (forceGood) {
          // Гарант на 15-й крутке без улова: выдаем зеркалку, сотню или первый десяток
          if (r < 0.25) {
            const d = Math.floor(1 + Math.random() * 9);
            return \`00\${d}\`;
          }
          if (r < 0.55) {
            const d = Math.floor(1 + Math.random() * 9);
            return \`\${d}00\`;
          }
          const d1 = Math.floor(1 + Math.random() * 9);
          const d2 = Math.floor(Math.random() * 10);
          return \`\${d1}\${d2}\${d1}\`;
        }

        // 1. Три одинаковые цифры (111..999): шанс 2.2% (вместо старых 5%)
        if (r < 0.022) {
          const d = Math.floor(1 + Math.random() * 9);
          return \`\${d}\${d}\${d}\`;
        }
        // 2. Первый десяток (001..009): шанс 3.0% (вместо старых 7%)
        if (r < 0.052) {
          const d = Math.floor(1 + Math.random() * 9);
          return \`00\${d}\`;
        }
        // 3. Ровные сотни (100..900): шанс 4.0%
        if (r < 0.092) {
          const d = Math.floor(1 + Math.random() * 9);
          return \`\${d}00\`;
        }
        // 4. Зеркальные номера (101..989): шанс 9.5%
        if (r < 0.187) {
          const d1 = Math.floor(1 + Math.random() * 9);
          let d2 = Math.floor(Math.random() * 10);
          if (d2 === d1) d2 = (d1 + 1) % 10;
          return \`\${d1}\${d2}\${d1}\`;
        }
        // 5. Обычные рядовые числа (около 81.3%)
        let n = Math.floor(10 + Math.random() * 989);
        let s = String(n).padStart(3, '0');
        // Исключаем случайное совпадение с зеркалкой или сотней в рядовом пуле
        if (s[0] === s[2] || (s[1] === '0' && s[2] === '0')) {
          n = ((n + 13) % 890) + 101;
          s = String(n).padStart(3, '0');
        }
        return s;
      };

      // Расчет стоимости с учетом удержания редкой комбинации
      const isHoldingRareDigits = !currentPlate.sold && !currentPlate.saved && (
        (currentPlate.digits[0] === currentPlate.digits[1] && currentPlate.digits[1] === currentPlate.digits[2]) ||
        parseInt(currentPlate.digits, 10) <= 9
      );
      const isHoldingRareLetters = !currentPlate.sold && !currentPlate.saved && (
        ['ЕКХ', 'АМР', 'ВОР', 'ХАМ', 'ААА', 'ХХХ', 'ООО', 'ККК', 'ССС', 'МММ'].includes(currentPlate.l1 + currentPlate.l2 + currentPlate.l3)
      );

      const effectiveDigitsCost = isHoldingRareLetters ? Math.round(activeTariff.digitsCost * 1.5) : activeTariff.digitsCost;
      const effectiveLettersCost = isHoldingRareDigits ? Math.round(activeTariff.lettersCost * 1.5) : activeTariff.lettersCost;

      const handleSpin = (mode) => {
        const cost = mode === 'digits'
          ? effectiveDigitsCost
          : mode === 'letters'
          ? effectiveLettersCost
          : activeTariff.allCost;

        if ((player?.cash || 0) < cost) {
          if (sfx?.playError) sfx.playError();
          if (typeof showPush === 'function') showPush('Недостаточно средств', \`Для крутки нужно \${cost.toLocaleString()} ₽ в П-Банке!\`);
          return;
        }
        if (sfx?.playTap) sfx.playTap();
        if (typeof setPlayer === 'function') {
          setPlayer(p => ({ ...p, cash: Math.max(0, (p.cash || 0) - cost) }));
        }
        if (typeof addBankRecord === 'function') {
          addBankRecord('expense', \`Терминал ГРЗ [\${selectedRegion}]: крутка (\${mode === 'digits' ? 'Цифры' : mode === 'letters' ? 'Буквы' : 'Всё сразу'})\`, cost, 'db_check');
        }

        const triggerGuarantee = pityCounter >= 14;

        setCurrentPlate(prev => {
          const isLockedOut = prev.sold || prev.saved || prev.region !== selectedRegion;
          const effectiveMode = isLockedOut ? 'all' : mode;

          let nextL1 = prev.l1, nextL2 = prev.l2, nextL3 = prev.l3, nextDigits = prev.digits;

          if (effectiveMode === 'digits' || effectiveMode === 'all') {
            nextDigits = randomDigits(triggerGuarantee);
          }
          if (effectiveMode === 'letters' || effectiveMode === 'all') {
            const specialRoll = Math.random();
            // Вероятность спецсерии 1.8% (вместо 4.5%), чтобы АМР/ЕКХ/ААА были по-настоящему редкими
            if (specialRoll < 0.018 || (triggerGuarantee && effectiveMode === 'letters')) {
              const specials = ['ЕКХ', 'АМР', 'ВОР', 'ААА', 'ХХХ', 'ООО', 'ККК', 'ССС'];
              const pick = specials[Math.floor(Math.random() * specials.length)];
              nextL1 = pick[0]; nextL2 = pick[1]; nextL3 = pick[2];
            } else {
              nextL1 = randomLetter(); nextL2 = randomLetter(); nextL3 = randomLetter();
              // Снижаем шанс случайного дубля при удерживаемых трех цифрах
              if (isHoldingRareDigits && nextL1 === nextL2 && nextL2 === nextL3 && Math.random() < 0.65) {
                nextL3 = GOST_ALLOWED_LETTERS[(GOST_ALLOWED_LETTERS.indexOf(nextL3) + 1) % GOST_ALLOWED_LETTERS.length];
              }
            }
          }

          const nextEval = evaluateGostPlate(nextL1, nextDigits, nextL2, nextL3, selectedRegion);
          if (nextEval.tier === 'common') {
            setPityCounter(c => c + 1);
          } else {
            setPityCounter(0);
          }

          return {
            l1: nextL1,
            digits: nextDigits,
            l2: nextL2,
            l3: nextL3,
            region: selectedRegion,
            sold: false,
            saved: false
          };
        });
      };

      const handleSelectRegion =`;

if (oldRandomLogic.test(content)) {
  content = content.replace(oldRandomLogic, newBalancedLogic);
  console.log('✅ 1. Шансы выпадения номеров сбалансированы + добавлен Гарант (Pity Timer)!');
}

// 2. Обновляем отображение цены на кнопках Цифры / Буквы и индикатор Гаранта
content = content.replace(
  `Крутки ведомственной базы (без расхода энергии дня)`,
  `Крутки базы • До гаранта спецзнака: \${Math.max(1, 15 - pityCounter)} кр.`
);
content = content.replace(
  `{activeTariff.digitsCost.toLocaleString()} ₽`,
  `{effectiveDigitsCost.toLocaleString()} ₽{isHoldingRareLetters ? ' 🔒' : ''}`
);
content = content.replace(
  `{activeTariff.lettersCost.toLocaleString()} ₽`,
  `{effectiveLettersCost.toLocaleString()} ₽{isHoldingRareDigits ? ' 🔒' : ''}`
);

// 3. Делаем наглядной нехватку энергии на кнопках клиентов в "Услугах и Запретах"
content = content.replace(
  /<span>Оформить \(талон 1\/2\)<\/span>/g,
  `<span>{(player?.energy || 0) < order.energy ? \`Мало энергии (нужно \${order.energy} ⚡)\` : 'Оформить (талон 1/2)'}</span>`
);

fs.writeFileSync(file, content, 'utf8');
console.log('🎉 Готово! Баланс круток и индикация энергии обновлены.');
