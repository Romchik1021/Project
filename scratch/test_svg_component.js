const fs = require('fs');

const svgCode = `
    const InspectionBlueprintSVG = React.memo(function InspectionBlueprintSVG({
      car,
      defectPins = [],
      onPartClick,
      onPinClick
    }) {
      const profile = getBodyProfile(car);
      const isCoupe = profile === 'coupe';
      const isSuv = profile === 'suv';
      const isHatch = profile === 'hatch';

      const getZoneStyle = React.useCallback((zoneId) => {
        const evalInfo = evaluateCarZoneStatus(car, zoneId);
        if (evalInfo.hasDefect) {
          if (evalInfo.type === 'cut') {
            return { fill: 'rgba(168, 85, 247, 0.22)', stroke: '#a855f7', strokeWidth: '2' };
          }
          if (evalInfo.type === 'shpaklya') {
            return { fill: 'rgba(239, 68, 68, 0.2)', stroke: '#ef4444', strokeWidth: '2' };
          }
          return { fill: 'rgba(245, 158, 11, 0.15)', stroke: '#f59e0b', strokeWidth: '1.8' };
        }
        if (evalInfo.status === 'factory') {
          return { fill: 'rgba(16, 185, 129, 0.08)', stroke: '#10b981', strokeWidth: '1.5' };
        }
        return { fill: '#090d16', stroke: '#334155', strokeWidth: '1.2' };
      }, [car]);

      const handlePartClick = (zoneId) => {
        if (typeof onPartClick === 'function') {
          onPartClick(zoneId);
        }
      };

      const decoStroke = '#475569';

      return (
        <svg
          viewBox="0 0 800 820"
          className="w-full max-w-[420px] mx-auto select-none"
        >
          {/* Фон технического чертежа */}
          <rect x="8" y="8" width="784" height="804" rx="16" fill="#020617" fillOpacity="0.4" stroke="#1e293b" strokeWidth="1.5" strokeDasharray="4 4" />

          {/* ========================================================================= */}
          {/* 1. ПЕРЕДНИЙ БАМПЕР И ФАРЫ (bumper_f, фары, решётка)                       */}
          {/* ========================================================================= */}
          <g id="proj-front">
            {/* Передний бампер (#bumper-front / bumper_f) */}
            <path
              id="bumper-front"
              data-zone="bumper_f"
              d="M 268,60 C 290,44 510,44 532,60 C 538,88 534,120 528,136 C 504,130 296,130 272,136 C 266,120 262,88 268,60 Z"
              style={getZoneStyle('bumper_f')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('bumper_f')}
            />

            {/* Передние фары */}
            {/* Левая фара */}
            <path
              d="M 276,78 C 290,72 322,72 328,86 C 322,98 290,100 274,94 Z"
              fill="#0f172a"
              stroke={decoStroke}
              strokeWidth="1.2"
            />
            <circle cx="298" cy="85" r="4" fill="#38bdf8" fillOpacity="0.7" stroke="#0284c7" strokeWidth="1" />

            {/* Правая фара */}
            <path
              d="M 524,78 C 510,72 478,72 472,86 C 478,98 510,100 526,94 Z"
              fill="#0f172a"
              stroke={decoStroke}
              strokeWidth="1.2"
            />
            <circle cx="502" cy="85" r="4" fill="#38bdf8" fillOpacity="0.7" stroke="#0284c7" strokeWidth="1" />

            {/* Решётка радиатора с вертикальными ламелями */}
            <rect x="350" y="66" width="100" height="32" rx="4" fill="#090d16" stroke={decoStroke} strokeWidth="1.2" />
            <line x1="362" y1="68" x2="362" y2="96" stroke={decoStroke} strokeWidth="0.8" />
            <line x1="374" y1="68" x2="374" y2="96" stroke={decoStroke} strokeWidth="0.8" />
            <line x1="386" y1="68" x2="386" y2="96" stroke={decoStroke} strokeWidth="0.8" />
            <line x1="400" y1="68" x2="400" y2="96" stroke={decoStroke} strokeWidth="1.2" />
            <line x1="414" y1="68" x2="414" y2="96" stroke={decoStroke} strokeWidth="0.8" />
            <line x1="426" y1="68" x2="426" y2="96" stroke={decoStroke} strokeWidth="0.8" />
            <line x1="438" y1="68" x2="438" y2="96" stroke={decoStroke} strokeWidth="0.8" />
            <circle cx="400" cy="82" r="6" fill="#1e293b" stroke="#64748b" strokeWidth="1" />
          </g>

          {/* ========================================================================= */}
          {/* 2. ЦЕНТРАЛЬНАЯ ЧАСТЬ (Капот, Лобовое, Крыша, Заднее стекло, Багажник)     */}
          {/* ========================================================================= */}
          <g id="proj-center">
            {/* Капот (#hood / hood) */}
            <path
              id="hood"
              data-zone="hood"
              d="M 314,138 C 342,134 458,134 486,138 C 484,184 482,236 480,280 C 450,284 350,284 320,280 C 318,236 316,184 314,138 Z"
              style={getZoneStyle('hood')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('hood')}
            />
            {/* Рельефные выштамповки капота */}
            <path d="M 350,146 C 352,190 354,236 356,276" stroke={decoStroke} strokeWidth="1.2" fill="none" opacity="0.6" />
            <path d="M 450,146 C 448,190 446,236 444,276" stroke={decoStroke} strokeWidth="1.2" fill="none" opacity="0.6" />

            {/* Лобовое стекло (windshield) */}
            <path
              d="M 320,280 C 350,284 450,284 480,280 C 478,304 476,334 474,356 C 440,350 360,350 326,356 C 324,334 322,304 320,280 Z"
              fill="#0a101d"
              stroke={decoStroke}
              strokeWidth="1.2"
            />
            {/* Стеклоочистители */}
            <line x1="344" y1="302" x2="394" y2="288" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="406" y1="302" x2="456" y2="288" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />

            {/* Боковые зеркала заднего вида */}
            <path d="M 296,288 C 274,282 270,298 286,306 Z" fill="#0f172a" stroke={decoStroke} strokeWidth="1.2" />
            <path d="M 504,288 C 526,282 530,298 514,306 Z" fill="#0f172a" stroke={decoStroke} strokeWidth="1.2" />

            {/* Крыша (#roof / roof) */}
            <path
              id="roof"
              data-zone="roof"
              d="M 326,356 C 360,350 440,350 474,356 C 474,420 474,490 474,550 C 440,554 360,554 326,550 C 326,490 326,420 326,356 Z"
              style={getZoneStyle('roof')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('roof')}
            />
            {/* Люк / Панорама */}
            <rect x="354" y="380" width="92" height="60" rx="6" fill="#070c18" stroke="#334155" strokeWidth="1.2" strokeDasharray="3 2" />
            {isSuv && (
              <>
                <rect x="330" y="362" width="6" height="182" rx="3" fill="#334155" stroke="#64748b" strokeWidth="1" />
                <rect x="464" y="362" width="6" height="182" rx="3" fill="#334155" stroke="#64748b" strokeWidth="1" />
              </>
            )}

            {/* Заднее стекло */}
            <path
              d="M 326,550 C 360,554 440,554 474,550 C 476,574 478,598 480,620 C 450,616 350,616 320,620 C 322,598 324,574 326,550 Z"
              fill="#0a101d"
              stroke={decoStroke}
              strokeWidth="1.2"
            />
            <line x1="336" y1="570" x2="464" y2="570" stroke="#334155" strokeWidth="0.8" opacity="0.6" />
            <line x1="332" y1="585" x2="468" y2="585" stroke="#334155" strokeWidth="0.8" opacity="0.6" />
            <line x1="328" y1="600" x2="472" y2="600" stroke="#334155" strokeWidth="0.8" opacity="0.6" />

            {/* Багажник (#trunk / trunk) */}
            <path
              id="trunk"
              data-zone="trunk"
              d="M 320,620 C 350,616 450,616 480,620 C 484,644 484,670 486,696 C 458,700 342,700 314,696 C 316,670 316,644 320,620 Z"
              style={getZoneStyle('trunk')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('trunk')}
            />
            {isCoupe && (
              <path d="M 310,684 C 350,678 450,678 490,684 L 492,692 C 450,686 350,686 308,692 Z" fill="#1e293b" stroke="#cbd5e1" strokeWidth="1.2" />
            )}
            <rect x="364" y="660" width="72" height="20" rx="3" fill="#090d16" stroke={decoStroke} strokeWidth="1" />
          </g>

          {/* ========================================================================= */}
          {/* 3. ЗАДНИЙ БАМПЕР (#bumper-rear / bumper_r)                                */}
          {/* ========================================================================= */}
          <g id="proj-rear">
            <path
              id="bumper-rear"
              data-zone="bumper_r"
              d="M 272,696 C 310,690 490,690 528,696 C 536,730 534,772 522,796 C 480,804 320,804 278,796 C 266,772 264,730 272,696 Z"
              style={getZoneStyle('bumper_r')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('bumper_r')}
            />
            {/* Задние фонари */}
            <path d="M 276,708 C 290,704 320,706 326,718 C 318,728 290,726 274,722 Z" fill="#991b1b" stroke="#ef4444" strokeWidth="1.2" />
            <path d="M 524,708 C 510,704 480,706 474,718 C 482,728 510,726 526,722 Z" fill="#991b1b" stroke="#ef4444" strokeWidth="1.2" />

            {/* Патрубки выхлопа */}
            <rect x="300" y="792" width="22" height="10" rx="3" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
            <rect x="478" y="792" width="22" height="10" rx="3" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.2" />
          </g>

          {/* ========================================================================= */}
          {/* 4. ЛЕВЫЙ БОРТ (Крылья, Двери, Колёса)                                     */}
          {/* ========================================================================= */}
          <g id="proj-left">
            {/* Переднее левое колесо */}
            <circle cx="128" cy="204" r="34" className="wheel-panel" fill="#0f172a" stroke="#475569" strokeWidth="3" />
            <circle cx="128" cy="204" r="18" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="128" y1="188" x2="128" y2="220" stroke="#64748b" strokeWidth="1.5" />
            <line x1="112" y1="204" x2="144" y2="204" stroke="#64748b" strokeWidth="1.5" />

            {/* Переднее левое крыло (#fender-front-left / fender_fl) */}
            <path
              id="fender-front-left"
              data-zone="fender_fl"
              d="M 268,60 L 268,136 L 272,136 C 296,130 314,138 314,138 C 316,184 318,236 320,280 L 304,278 C 300,278 220,278 184,278 C 176,240 176,170 216,140 C 236,136 256,136 268,136 Z"
              style={getZoneStyle('fender_fl')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('fender_fl')}
            />
            {/* Арка переднего левого крыла */}
            <path d="M 128,162 C 156,162 176,180 176,204 C 176,228 156,246 128,246" fill="none" stroke={decoStroke} strokeWidth="1.5" />

            {/* Передняя левая дверь (#door-front-left / door_fl) */}
            <path
              id="door-front-left"
              data-zone="door_fl"
              d={isCoupe
                ? "M 184,278 L 304,278 C 302,374 300,470 302,550 L 182,550 C 178,470 180,374 184,278 Z"
                : "M 184,278 L 304,278 C 302,324 300,370 300,418 L 180,418 C 180,370 182,324 184,278 Z"
              }
              style={getZoneStyle('door_fl')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('door_fl')}
            />
            {/* Остекление передней двери */}
            <path
              id="window-front-left"
              d={isCoupe
                ? "M 218,290 L 292,290 L 290,538 L 214,538 Z"
                : "M 218,290 L 292,290 L 288,406 L 214,406 Z"
              }
              fill="#070c18"
              stroke="#334155"
              strokeWidth="1.2"
            />
            {/* Дверная ручка */}
            <rect x="190" y={isCoupe ? 408 : 340} width="16" height="6" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1" />

            {/* Задняя левая дверь (door_rl, только если не купе) */}
            {!isCoupe && (
              <>
                <path
                  id="door-rear-left"
                  data-zone="door_rl"
                  d="M 180,418 L 300,418 C 300,462 302,506 302,550 L 182,550 C 182,506 180,462 180,418 Z"
                  style={getZoneStyle('door_rl')}
                  className="cursor-pointer transition-colors duration-200"
                  onClick={() => handlePartClick('door_rl')}
                />
                <path
                  id="window-rear-left"
                  d="M 214,426 L 288,426 L 290,538 L 216,538 Z"
                  fill="#070c18"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
                <rect x="190" y="478" width="16" height="6" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1" />
              </>
            )}

            {/* Заднее левое колесо */}
            <circle cx="128" cy="620" r="34" className="wheel-panel" fill="#0f172a" stroke="#475569" strokeWidth="3" />
            <circle cx="128" cy="620" r="18" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="128" y1="604" x2="128" y2="636" stroke="#64748b" strokeWidth="1.5" />
            <line x1="112" y1="620" x2="144" y2="620" stroke="#64748b" strokeWidth="1.5" />

            {/* Заднее левое крыло (#fender-rear-left / fender_rl) */}
            <path
              id="fender-rear-left"
              data-zone="fender_rl"
              d="M 182,550 L 302,550 C 302,550 320,620 320,620 C 316,644 316,670 314,696 L 272,696 C 256,696 236,696 216,692 C 176,662 176,592 184,550 Z"
              style={getZoneStyle('fender_rl')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('fender_rl')}
            />
            {/* Арка заднего левого крыла */}
            <path d="M 128,578 C 156,578 176,596 176,620 C 176,644 156,662 128,662" fill="none" stroke={decoStroke} strokeWidth="1.5" />
          </g>

          {/* ========================================================================= */}
          {/* 5. ПРАВЫЙ БОРТ (Крылья, Двери, Колёса)                                    */}
          {/* ========================================================================= */}
          <g id="proj-right">
            {/* Переднее правое колесо */}
            <circle cx="672" cy="204" r="34" className="wheel-panel" fill="#0f172a" stroke="#475569" strokeWidth="3" />
            <circle cx="672" cy="204" r="18" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="672" y1="188" x2="672" y2="220" stroke="#64748b" strokeWidth="1.5" />
            <line x1="656" y1="204" x2="688" y2="204" stroke="#64748b" strokeWidth="1.5" />

            {/* Переднее правое крыло (#fender-front-right / fender_fr) */}
            <path
              id="fender-front-right"
              data-zone="fender_fr"
              d="M 532,60 L 532,136 L 528,136 C 504,130 486,138 486,138 C 484,184 482,236 480,280 L 496,278 C 500,278 580,278 616,278 C 624,240 624,170 584,140 C 564,136 544,136 532,136 Z"
              style={getZoneStyle('fender_fr')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('fender_fr')}
            />
            {/* Арка переднего правого крыла */}
            <path d="M 672,162 C 644,162 624,180 624,204 C 624,228 644,246 672,246" fill="none" stroke={decoStroke} strokeWidth="1.5" />

            {/* Передняя правая дверь (#door-front-right / door_fr) */}
            <path
              id="door-front-right"
              data-zone="door_fr"
              d={isCoupe
                ? "M 616,278 L 496,278 C 498,374 500,470 498,550 L 618,550 C 622,470 620,374 616,278 Z"
                : "M 616,278 L 496,278 C 498,324 500,370 500,418 L 620,418 C 620,370 618,324 616,278 Z"
              }
              style={getZoneStyle('door_fr')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('door_fr')}
            />
            {/* Остекление передней правой двери */}
            <path
              id="window-front-right"
              d={isCoupe
                ? "M 582,290 L 508,290 L 510,538 L 586,538 Z"
                : "M 582,290 L 508,290 L 512,406 L 586,406 Z"
              }
              fill="#070c18"
              stroke="#334155"
              strokeWidth="1.2"
            />
            {/* Дверная ручка */}
            <rect x="594" y={isCoupe ? 408 : 340} width="16" height="6" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1" />

            {/* Задняя правая дверь (door_rr, только если не купе) */}
            {!isCoupe && (
              <>
                <path
                  id="door-rear-right"
                  data-zone="door_rr"
                  d="M 620,418 L 500,418 C 500,462 498,506 498,550 L 618,550 C 618,506 620,462 620,418 Z"
                  style={getZoneStyle('door_rr')}
                  className="cursor-pointer transition-colors duration-200"
                  onClick={() => handlePartClick('door_rr')}
                />
                <path
                  id="window-rear-right"
                  d="M 586,426 L 512,426 L 510,538 L 584,538 Z"
                  fill="#070c18"
                  stroke="#334155"
                  strokeWidth="1.2"
                />
                <rect x="594" y="478" width="16" height="6" rx="2" fill="#334155" stroke="#64748b" strokeWidth="1" />
              </>
            )}

            {/* Заднее правое колесо */}
            <circle cx="672" cy="620" r="34" className="wheel-panel" fill="#0f172a" stroke="#475569" strokeWidth="3" />
            <circle cx="672" cy="620" r="18" fill="#1e293b" stroke="#94a3b8" strokeWidth="1.5" />
            <line x1="672" y1="604" x2="672" y2="636" stroke="#64748b" strokeWidth="1.5" />
            <line x1="656" y1="620" x2="688" y2="620" stroke="#64748b" strokeWidth="1.5" />

            {/* Заднее правое крыло (#fender-rear-right / fender_rr) */}
            <path
              id="fender-rear-right"
              data-zone="fender_rr"
              d="M 618,550 L 498,550 C 498,550 480,620 480,620 C 484,644 484,670 486,696 L 528,696 C 544,696 564,696 584,692 C 624,662 624,592 616,550 Z"
              style={getZoneStyle('fender_rr')}
              className="cursor-pointer transition-colors duration-200"
              onClick={() => handlePartClick('fender_rr')}
            />
            {/* Арка заднего правого крыла */}
            <path d="M 672,578 C 644,578 624,596 624,620 C 624,644 644,662 672,662" fill="none" stroke={decoStroke} strokeWidth="1.5" />
          </g>

          {/* ========================================================================= */}
          {/* 6. НОМЕРНЫЕ ПИНЫ ДЕФЕКТОВ (Стиль Авто.ру: r="14", белая цифра, stroke="2.5") */}
          {/* ========================================================================= */}
          {defectPins.map((pin, idx) => {
            const pinCoords = BLUEPRINT_PIN_COORDS[profile]?.[pin.id] || { x: pin.x, y: pin.y };
            const pinColor = pin.type === 'shpaklya' ? '#ef4444' : (pin.type === 'cut' ? '#a855f7' : '#f59e0b');

            return (
              <g
                key={pin.id}
                transform={\`translate(\${pinCoords.x}, \${pinCoords.y})\`}
                className="cursor-pointer transition-transform hover:scale-110"
                onClick={(e) => {
                  e.stopPropagation();
                  if (typeof onPinClick === 'function') onPinClick(pin);
                  else if (typeof onPartClick === 'function') onPartClick(pin.id);
                }}
              >
                <circle
                  r="14"
                  fill={pinColor}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  className="filter drop-shadow-[0_2px_5px_rgba(0,0,0,0.8)]"
                />
                <text
                  y="0.5"
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill="#ffffff"
                  fontSize="13"
                  fontWeight="900"
                >
                  {idx + 1}
                </text>
              </g>
            );
          })}
        </svg>
      );
    });
`;

console.log('SVG code length:', svgCode.length);
