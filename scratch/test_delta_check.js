const fs = require('fs');

function simulateCheck(spinType, prevLetters, prevDigits, newLetters, newDigits, region = '777') {
  // Имитация evaluateLicensePlate
  const digits = String(newDigits);
  const letters = newLetters.join('');
  let value = 1000;
  if (digits[0] === digits[1] && digits[1] === digits[2]) value = 120000;
  if (['АМР', 'ЕКХ', 'ВОР', 'ХАМ', 'САС', 'КРА'].includes(letters)) value += 150000;

  const evalRes = { value };

  const prevLettersStr = Array.isArray(prevLetters) ? prevLetters.join('') : String(prevLetters || '');
  const newLettersStr = newLetters.join('');
  const lettersChanged = newLettersStr !== prevLettersStr;
  const digitsChanged = newDigits !== prevDigits;

  const hasTripleDigits = newDigits.length === 3 && newDigits[0] === newDigits[1] && newDigits[1] === newDigits[2];
  const isSpecialSeries = ['АМР', 'ЕКХ', 'ВОР', 'ХАМ', 'САС', 'КРА'].includes(newLettersStr);
  const isTripleLetters = (newLetters.length === 3 && newLetters[0] === newLetters[1] && newLetters[1] === newLetters[2]);
  const isRareLetters = isSpecialSeries || isTripleLetters;
  const isMegaPrice = Number(evalRes.value || 0) >= 150000;

  let isRare = false;
  if (spinType === 'letters') {
    isRare = lettersChanged && isRareLetters;
  } else if (spinType === 'digits') {
    isRare = digitsChanged && hasTripleDigits;
  } else {
    isRare = hasTripleDigits || isRareLetters || isMegaPrice;
  }

  return { isRare, evalRes };
}

console.log('=== ТЕСТИРОВАНИЕ ДЕЛЬТА-ПРОВЕРКИ SMART LOCK ===');

// Сценарий 1: У игрока стоят семерки (777). Крутим буквы: выпадают обычные С НН
const res1 = simulateCheck('letters', ['М', 'В', 'Н'], '777', ['С', 'Н', 'Н'], '777');
console.log('1. Крутка букв под 777 (выпали обычные С НН): isRare =', res1.isRare);
if (res1.isRare !== false) throw new Error('FAIL: Обычные буквы под 777 не должны вызывать Smart Lock!');

// Сценарий 2: Повторная крутка букв: выпадают обычные О АТ
const res2 = simulateCheck('letters', ['С', 'Н', 'Н'], '777', ['О', 'А', 'Т'], '777');
console.log('2. Вторая крутка букв под 777 (выпали обычные О АТ): isRare =', res2.isRare);
if (res2.isRare !== false) throw new Error('FAIL: Обычные буквы под 777 не должны вызывать Smart Lock!');

// Сценарий 3: Крутка букв под 777: выпала спецсерия В ОР
const res3 = simulateCheck('letters', ['О', 'А', 'Т'], '777', ['В', 'О', 'Р'], '777');
console.log('3. Крутка букв под 777 (выпала спецсерия ВОР): isRare =', res3.isRare);
if (res3.isRare !== true) throw new Error('FAIL: Спецсерия ВОР обязана активировать Smart Lock!');

// Сценарий 4: Крутка цифр: стояли обычные 382, выпали обычные 491
const res4 = simulateCheck('digits', ['А', 'В', 'Т'], '382', ['А', 'В', 'Т'], '491');
console.log('4. Крутка цифр (выпали обычные 491): isRare =', res4.isRare);
if (res4.isRare !== false) throw new Error('FAIL: Обычные цифры не должны вызывать Smart Lock!');

// Сценарий 5: Крутка цифр: выпали 555
const res5 = simulateCheck('digits', ['А', 'В', 'Т'], '491', ['А', 'В', 'Т'], '555');
console.log('5. Крутка цифр (выпали 555): isRare =', res5.isRare);
if (res5.isRare !== true) throw new Error('FAIL: 555 обязаны активировать Smart Lock!');

console.log('\n✅ ВСЕ ТЕСТЫ ДЕЛЬТА-ПРОВЕРКИ УСПЕШНО ПРОЙДЕНЫ!');
