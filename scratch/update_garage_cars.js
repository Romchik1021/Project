const fs = require('fs');
const path = require('path');

const indexPath = path.join(__dirname, '..', 'index.html');
let content = fs.readFileSync(indexPath, 'utf8');

// 1. Update jackpotCars
const jStart = content.indexOf('const jackpotCars = [');
if (jStart === -1) throw new Error('jackpotCars not found');
const jEnd = content.indexOf('];', jStart) + 2;

const newJackpotCars = `const jackpotCars = [
              { make: 'Karin', model: 'Marco 2 JZX100', year: 1998, price: 1750000, desc: 'Легендарный самурай с турбошестёркой под слоем вековой пыли! Мотор шепчет, турбина сухая!' },
              { make: 'Ubermacht', model: '5-line E34', year: 1993, price: 1650000, desc: 'Черная баварская «плита» на широкой морде и дисках BBS. 20 лет стояла в сухом боксе!' },
              { make: 'RUNE', model: 'Cheburek 2101', year: 1982, price: 260000, desc: 'Настоящая капсула времени! Родная диагональная резина, пробег 1 400 км, все заводские пломбы на месте!' },
              { make: 'Annis', model: 'GS-R M32', year: 1994, price: 2150000, desc: 'Турбовый полноприводный зверь прямо из Владивостока! Кузов в идеале, японские кованые диски!' },
              { make: 'Ubermacht', model: 'W3 E30 1990', year: 1990, price: 1850000, desc: 'Коллекционная классика баварского инжиниринга. Идеальный салон и легендарный кузов!' },
              { make: 'Benefactor', model: 'S-series W140', year: 1996, price: 2200000, desc: 'Знаменитый пятилитровый «Кабан» на коже и двойных стёклах! 18 лет стоял в чехле под консервацией!' },
              { make: 'Karin', model: 'Superia A80', year: 1997, price: 2450000, desc: 'Легендарная твин-турбо ракета из Японии! Заводской спойлер, тарга, сухой гараж спас кузов от коррозии!' },
              { make: 'Vzlet', model: 'Classic 07', year: 1984, price: 280000, desc: 'Экспортный люкс в заводской упаковке СССР! Пробег всего 850 км, нетронутый хром и красный велюр!' },
              { make: 'Vulcar', model: 'Ingot 240GL', year: 1988, price: 750000, desc: 'Неубиваемый шведский универсал из гаража иностранного консульства! Родное ЛКП и велюровый салон.' },
              { make: 'Bravado', model: 'Gauntlet Classic 1970', year: 1970, price: 1850000, desc: 'Настоящий американский маслкар с V8! Завезен моряком в 80-х и укрыт брезентом на 35 лет!' }
            ];`;

content = content.substring(0, jStart) + newJackpotCars + content.substring(jEnd);
console.log('✓ Replaced jackpotCars in garage auction (Cheburek: 260k, Vzlet: 280k, JDM/Bavaria: 1.65M-2.45M)');

// 2. Update classicCars
const cStart = content.indexOf('const classicCars = [');
if (cStart === -1) throw new Error('classicCars not found');
const cEnd = content.indexOf('];', cStart) + 2;

const newClassicCars = `const classicCars = [
              { make: 'Vzlet', model: 'Classic 07', year: 2004, price: 140000, desc: 'Бодрая классика на ходу, велюровый салон и бодрый карбюратор. Документы в полном порядке!' },
              { make: 'BF', model: 'Beatles 1965', year: 1968, price: 195000, desc: 'Винтажный олдтаймер с круглыми фарами и хромированными колпаками. Кузов в родной краске!' },
              { make: 'BF', model: 'Wolf MK1', year: 1986, price: 155000, desc: 'Олдскульный хэтчбек первого поколения. Завелся с первого оборота ключа!' },
              { make: 'Ubermacht', model: 'W5 E28', year: 1987, price: 280000, desc: 'Акулья морда, строгая баварская геометрия. Сухой гараж надежно сохранил металл от ржавчины!' },
              { make: 'Karin', model: 'AE86 Brueno', year: 1985, price: 275000, desc: 'Культовая «Хачироку» со слепыми фарами! Задний привод, живой карбюраторный твин-кам!' },
              { make: 'Weeny', model: 'Maxiz 2005', year: 2005, price: 120000, desc: 'Британский микро-хэтчбек на литых дисках. Управляется как карт, салон без прокуров!' },
              { make: 'Mammoth', model: 'Vantura G-1500', year: 1989, price: 240000, desc: 'Большой винтажный микроавтобус с диваном и шторками. Отличный проект для дальних путешествий!' },
              { make: 'Vzlet', model: '14-Line', year: 2008, price: 145000, desc: 'Заводской хэтчбек цвета «млечный путь», один дедушка в ПТС, пороги и дно обработаны пушсалом!' },
              { make: 'BF', model: 'Logun I Restyle', year: 2009, price: 175000, desc: 'Проверенная временем рабочая лошадка, двигатель работает как швейцарские часы.' },
              { make: 'RUNE', model: 'Prior 16V', year: 2010, price: 215000, desc: 'Чёрный седан с заводским кондиционером, бодрый 16-клапанник, полностью комплектный!' }
            ];`;

content = content.substring(0, cStart) + newClassicCars + content.substring(cEnd);
console.log('✓ Replaced classicCars in garage auction (strictly 35k-280k)');

fs.writeFileSync(indexPath, content, 'utf8');
console.log('✓ Successfully wrote index.html, new length:', content.length);
