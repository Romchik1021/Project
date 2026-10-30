const fs = require('fs');

const file = 'index.html';
let content = fs.readFileSync(file, 'utf8');

// Векторная плашка, полностью повторяющая чертеж ГОСТ Р 50577 (520x112 мм)
const gostPlateSVG = `{/* ВЕКТОРНЫЙ ГОСНОМЕР ПО ЧЕРТЕЖУ ГОСТ Р 50577 (520 × 112 мм) */}
                      <div className="w-full max-w-[420px] mx-auto py-1">
                        <svg 
                          viewBox="0 0 520 112" 
                          className="w-full h-auto select-none drop-shadow-md"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          {/* Металлическая пластина со скруглением ГОСТ */}
                          <rect x="1.5" y="1.5" width="517" height="109" rx="10" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />

                          {/* Вдавленная черная окантовка ГОСТ */}
                          <rect x="4.5" y="4.5" width="511" height="103" rx="8" fill="#FFFFFF" stroke="#000000" strokeWidth="4.5" />

                          {/* Вертикальный разделитель региона */}
                          <line x1="390" y1="4.5" x2="390" y2="107.5" stroke="#000000" strokeWidth="4.5" />

                          {/* Отверстия под крепежные болты ГОСТ */}
                          <circle cx="26" cy="56" r="3.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2"/>
                          <circle cx="366" cy="56" r="3.5" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1.2"/>

                          {/* Символы номера: общая нижняя базовая линия y = 86 */}
                          {/* Первая буква (высота 58 мм) */}
                          <text 
                            x="68" 
                            y="86" 
                            fontFamily="'Arial Black', Impact, -apple-system, sans-serif" 
                            fontWeight="900" 
                            fontSize="62" 
                            fill="#000000" 
                            textAnchor="middle"
                          >
                            {currentPlate.l1}
                          </text>

                          {/* 3 цифры номера (высота 76 мм — возвышаются над буквами!) */}
                          <text 
                            x="138" 
                            y="86" 
                            fontFamily="'Arial Black', Impact, -apple-system, sans-serif" 
                            fontWeight="900" 
                            fontSize="86" 
                            fill="#000000" 
                            textAnchor="middle"
                          >
                            {currentPlate.digits[0] || '0'}
                          </text>
                          <text 
                            x="198" 
                            y="86" 
                            fontFamily="'Arial Black', Impact, -apple-system, sans-serif" 
                            fontWeight="900" 
                            fontSize="86" 
                            fill="#000000" 
                            textAnchor="middle"
                          >
                            {currentPlate.digits[1] || '0'}
                          </text>
                          <text 
                            x="258" 
                            y="86" 
                            fontFamily="'Arial Black', Impact, -apple-system, sans-serif" 
                            fontWeight="900" 
                            fontSize="86" 
                            fill="#000000" 
                            textAnchor="middle"
                          >
                            {currentPlate.digits[2] || '0'}
                          </text>

                          {/* Две буквы серии (высота 58 мм) */}
                          <text 
                            x="318" 
                            y="86" 
                            fontFamily="'Arial Black', Impact, -apple-system, sans-serif" 
                            fontWeight="900" 
                            fontSize="62" 
                            fill="#000000" 
                            textAnchor="middle"
                          >
                            {currentPlate.l2}
                          </text>
                          <text 
                            x="358" 
                            y="86" 
                            fontFamily="'Arial Black', Impact, -apple-system, sans-serif" 
                            fontWeight="900" 
                            fontSize="62" 
                            fill="#000000" 
                            textAnchor="middle"
                          >
                            {currentPlate.l3}
                          </text>

                          {/* Правая секция: Цифры региона регистрации */}
                          <text 
                            x="454" 
                            y="66" 
                            fontFamily="'Arial Black', Impact, -apple-system, sans-serif" 
                            fontWeight="900" 
                            fontSize={String(currentPlate.region).length > 2 ? '54' : '64'} 
                            letterSpacing="-1" 
                            fill="#000000" 
                            textAnchor="middle"
                          >
                            {currentPlate.region}
                          </text>

                          {/* Правая секция: надпись RUS и флаг РФ */}
                          <text 
                            x="424" 
                            y="97" 
                            fontFamily="Arial, -apple-system, sans-serif" 
                            fontWeight="900" 
                            fontSize="19" 
                            letterSpacing="0.5" 
                            fill="#000000" 
                            textAnchor="middle"
                          >
                            RUS
                          </text>
                          <g transform="translate(450, 81)">
                            <rect x="0" y="0" width="28" height="18" rx="1" fill="#FFFFFF" stroke="#000000" strokeWidth="1.2" />
                            <rect x="0.5" y="6" width="27" height="6" fill="#0039A6" />
                            <rect x="0.5" y="12" width="27" height="5.5" fill="#D52B1E" />
                          </g>
                        </svg>
                      </div>`;

// Точечный поиск и замена всех старых плашек под "Текущий регистрационный знак"
const marker = 'Текущий регистрационный знак';
let replaceCount = 0;
let pos = 0;

while (true) {
  const markerIdx = content.indexOf(marker, pos);
  if (markerIdx === -1) break;

  const nextTag = content.indexOf('<div', markerIdx + marker.length);
  if (nextTag === -1) break;

  // Ищем окончание блока плашки перед блоком оценки редкости
  const nextSectionIdx = content.indexOf('evalData', nextTag);
  if (nextSectionIdx === -1) break;

  const closingDiv = content.lastIndexOf('</div>', nextSectionIdx);
  if (closingDiv !== -1 && closingDiv > nextTag) {
    const endTag = closingDiv + '</div>'.length;
    console.log(`Заменяем старую плашку на позиции ${nextTag} - ${endTag}`);
    content = content.slice(0, nextTag) + gostPlateSVG + content.slice(endTag);
    pos = nextTag + gostPlateSVG.length;
    replaceCount++;
  } else {
    pos = markerIdx + marker.length;
  }
}

if (replaceCount > 0) {
  fs.writeFileSync(file, content, 'utf8');
  console.log(`🎉 Успешно заменено плашек: ${replaceCount}. Знак приведен в строгое соответствие с ГОСТ Р 50577!`);
} else {
  console.error('❌ Не удалось найти контейнеры плашки для замены.');
  process.exit(1);
}
