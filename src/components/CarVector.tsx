import React, { memo, useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleProp,
  ViewStyle,
  Animated,
  Easing,
} from 'react-native';
import Svg, {
  Path,
  Defs,
  LinearGradient,
  Stop,
  Ellipse,
  G,
  Circle,
  Rect,
  Line,
} from 'react-native-svg';
import { CarBodySvg, Car } from '../types/game';

export interface CarVectorProps {
  car?: Partial<Car> | any;
  svg?: CarBodySvg | string;
  color?: string;
  width?: number | string;
  height?: number | string;
  style?: StyleProp<ViewStyle>;
  className?: string;
  opticsMode?: 'realistic' | 'monochrome';
  beamOn?: boolean;
  isDriving?: boolean;
  showDirectionHint?: boolean;
  showControls?: boolean;
}

const AnimatedG = Animated.createAnimatedComponent(G);

export const CarVector = memo(function CarVector({
  car,
  svg = 'sedan',
  color = '#2563eb',
  width = '100%',
  height = '100%',
  style,
  className,
  opticsMode: propOpticsMode,
  beamOn: propBeamOn,
  isDriving: propIsDriving,
  showDirectionHint = true,
  showControls = false,
}: CarVectorProps) {
  const [opticsModeState, setOpticsModeState] = useState<'realistic' | 'monochrome'>('realistic');
  const [beamState, setBeamState] = useState(false);
  const [drivingState, setDrivingState] = useState(false);

  const isRealistic = propOpticsMode !== undefined ? propOpticsMode === 'realistic' : opticsModeState === 'realistic';
  const isBeamActive = propBeamOn !== undefined ? propBeamOn : beamState;
  const isDrivingActive = propIsDriving !== undefined ? propIsDriving : drivingState;

  // Анимация тест-драйва: вращение колес против часовой стрелки (качение вперед налево) и смещение дороги вправо
  const driveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let animLoop: Animated.CompositeAnimation | null = null;
    if (isDrivingActive) {
      driveAnim.setValue(0);
      animLoop = Animated.loop(
        Animated.timing(driveAnim, {
          toValue: 1,
          duration: 700,
          easing: Easing.linear,
          useNativeDriver: false,
        })
      );
      animLoop.start();
    } else {
      driveAnim.stopAnimation();
      driveAnim.setValue(0);
    }
    return () => {
      if (animLoop) animLoop.stop();
    };
  }, [isDrivingActive, driveAnim]);

  // Извлечение атрибутов машины
  const item = car || {};
  const carColor = item.color || color || '#2563eb';
  const rawSvg = item.svg || svg || item.bodySvg || 'sedan';
  const bodyName = item.body || item.bodyType || '';
  const category = item.category || 'budget';
  const year = item.year || (item.years ? item.years[0] : 2014);

  // Определение одной из 8 моделей кузова
  const modelInfo = useMemo(() => {
    const s = String(rawSvg || '').toLowerCase();
    const b = String(bodyName || '').toLowerCase();
    const c = String(category || '').toLowerCase();

    if (s === '07' || s === 'suv' || b.includes('внедорожник') || b.includes('пикап') || b.includes('фургон')) {
      return { key: 'suv', label: 'Внедорожник 4x4', modelNum: '07' };
    }
    if (s === '08' || s === 'supercar' || s === 'hypercar' || c === 'luxury' || b.includes('гиперкар') || b.includes('суперкар')) {
      return { key: 'supercar', label: 'Гиперкар', modelNum: '08' };
    }
    if (s === '06' || s === 'muscle' || b.includes('маслкар') || b.includes('v8')) {
      return { key: 'muscle', label: 'Маслкар', modelNum: '06' };
    }
    if (s === '04' || s === 'wagon' || b.includes('универсал')) {
      return { key: 'wagon', label: 'Универсал', modelNum: '04' };
    }
    if (s === '05' || s === 'classic' || c === 'classic' || b.includes('ретро') || b.includes('классик') || b.includes('2101') || b.includes('2107')) {
      return { key: 'classic', label: 'Классика', modelNum: '05' };
    }
    if (s === '03' || s === 'hatch' || s === 'hatchback' || b.includes('хэтч') || b.includes('минивэн')) {
      return { key: 'hatch', label: 'Хэтчбек', modelNum: '03' };
    }
    if (s === '02' || s === 'sport' || s === 'coupe' || c === 'sport' || b.includes('купе') || b.includes('родстер')) {
      return { key: 'sport', label: 'Спорткупе', modelNum: '02' };
    }
    return { key: 'sedan', label: 'Седан', modelNum: '01' };
  }, [rawSvg, bodyName, category]);

  const modelKey = modelInfo.key;

  const isModern = modelKey === 'supercar' || modelKey === 'sport' || year > 2018 || category === 'luxury';
  const headlightColor = isRealistic ? (isModern ? '#38bdf8' : '#fef08a') : '#cbd5e1';
  const tailColor = isRealistic ? '#ef4444' : '#64748b';
  const tailGlow = isRealistic ? '#dc2626' : '#475569';

  const uid = useMemo(() => Math.floor(Math.random() * 100000), []);
  const gradientId = `car-body-${carColor.replace('#', '')}-${uid}`;
  const glassId = `${gradientId}-glass`;
  const beamId = `${gradientId}-beam`;

  // ─────────────────────────────────────────────────────────────
  // ГЕОМЕТРИЯ 8 МОДЕЛЕЙ (СТРОГО НАЛЕВО: ПЕРЕД x=20..50, ЗАД x=310..340)
  // ─────────────────────────────────────────────────────────────
  let bodyPath = '';
  let glassPath = '';
  let pillarsPath = '';

  switch (modelKey) {
    case 'sport': // Модель 02: Спорткупе / JDM
      bodyPath = 'M 28 135 L 30 116 Q 34 96 58 92 L 132 66 Q 152 48 184 40 L 222 40 Q 262 45 292 78 L 328 76 Q 334 76 334 84 L 332 116 L 330 135 L 305 135 Q 300 110 275 110 Q 250 110 245 135 L 115 135 Q 110 110 85 110 Q 60 110 55 135 Z';
      glassPath = 'M 136 68 L 180 44 L 226 44 Q 258 50 278 74 L 136 74 Z';
      pillarsPath = 'M 182 44 L 182 74 M 226 44 L 250 74';
      break;

    case 'hatch': // Модель 03: Хэтчбек
      bodyPath = 'M 36 135 L 34 112 Q 38 98 56 95 L 122 72 Q 138 52 168 46 L 246 46 Q 266 48 284 62 L 316 78 Q 324 86 324 116 L 322 135 L 305 135 Q 300 110 275 110 Q 250 110 245 135 L 115 135 Q 110 110 85 110 Q 60 110 55 135 Z';
      glassPath = 'M 124 73 L 166 49 L 244 49 L 274 65 L 302 78 L 124 78 Z';
      pillarsPath = 'M 190 49 L 190 78 M 246 49 L 246 78';
      break;

    case 'wagon': // Модель 04: Универсал
      bodyPath = 'M 34 135 L 32 110 Q 36 96 54 94 L 126 70 Q 142 56 166 46 L 272 46 Q 296 50 316 72 L 328 92 Q 332 102 332 120 L 330 135 L 305 135 Q 300 110 275 110 Q 250 110 245 135 L 115 135 Q 110 110 85 110 Q 60 110 55 135 Z';
      glassPath = 'M 128 72 L 166 49 L 268 49 L 304 72 L 314 88 L 128 88 Z';
      pillarsPath = 'M 186 49 L 186 88 M 246 49 L 246 88';
      break;

    case 'classic': // Модель 05: Классика / Ретро
      bodyPath = 'M 36 135 L 36 102 Q 38 94 48 94 L 120 94 L 138 52 L 236 52 L 262 94 L 324 94 Q 330 94 330 106 L 330 135 L 305 135 Q 300 110 275 110 Q 250 110 245 135 L 115 135 Q 110 110 85 110 Q 60 110 55 135 Z';
      glassPath = 'M 142 90 L 152 56 L 232 56 L 254 90 Z';
      pillarsPath = 'M 160 56 L 160 90 M 198 56 L 198 90';
      break;

    case 'muscle': // Модель 06: Маслкар
      bodyPath = 'M 28 135 L 28 108 Q 30 94 46 92 L 68 88 L 74 92 L 126 70 Q 144 54 172 44 L 226 44 Q 260 48 288 78 L 326 84 Q 334 88 334 116 L 332 135 L 305 135 Q 300 110 275 110 Q 250 110 245 135 L 115 135 Q 110 110 85 110 Q 60 110 55 135 Z';
      glassPath = 'M 130 72 L 170 47 L 222 47 Q 254 52 278 76 L 130 76 Z';
      pillarsPath = 'M 180 47 L 180 76 M 224 47 L 246 76';
      break;

    case 'suv': // Модель 07: Внедорожник 4x4 (с запаской СПРАВА!)
      bodyPath = 'M 34 135 L 34 104 Q 38 88 56 86 L 122 74 Q 134 50 156 42 L 264 42 Q 284 46 304 68 L 318 82 Q 322 92 322 120 L 320 135 L 305 135 Q 300 108 275 108 Q 250 108 245 135 L 115 135 Q 110 108 85 108 Q 60 108 55 135 Z';
      glassPath = 'M 126 74 L 158 46 L 260 46 L 292 68 L 308 82 L 126 82 Z';
      pillarsPath = 'M 180 46 L 180 82 M 240 46 L 240 82';
      break;

    case 'supercar': // Модель 08: Гиперкар
      bodyPath = 'M 22 135 L 24 122 Q 28 104 54 98 L 136 68 Q 158 48 190 38 L 228 38 Q 266 42 296 74 L 334 78 Q 338 84 338 116 L 334 135 L 305 135 Q 300 110 275 110 Q 250 110 245 135 L 115 135 Q 110 110 85 110 Q 60 110 55 135 Z';
      glassPath = 'M 140 70 L 186 42 L 226 42 Q 256 46 278 72 L 140 72 Z';
      pillarsPath = 'M 194 42 L 194 72';
      break;

    case 'sedan': // Модель 01: Седан
    default:
      bodyPath = 'M 34 135 L 32 110 Q 34 96 52 94 L 126 70 Q 142 56 166 45 L 230 45 Q 256 50 274 76 L 318 82 Q 332 86 332 114 L 330 135 L 305 135 Q 300 110 275 110 Q 250 110 245 135 L 115 135 Q 110 110 85 110 Q 60 110 55 135 Z';
      glassPath = 'M 128 72 L 165 48 L 228 48 Q 252 54 268 76 L 128 76 Z';
      pillarsPath = 'M 195 48 L 195 76';
      break;
  }

  // Вращение колеса против часовой стрелки (качение вперед налево)
  const wheelSpin = driveAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '-360deg'],
  });

  return (
    <View style={[{ width: width as any, height: height as any }, style]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="-40 0 410 180"
        fill="none"
      >
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#ffffff" stopOpacity="0.48" />
            <Stop offset="0.2" stopColor={carColor} />
            <Stop offset="0.8" stopColor={carColor} stopOpacity="0.9" />
            <Stop offset="1" stopColor="#020617" />
          </LinearGradient>

          <LinearGradient id={glassId} x1="0" y1="0" x2="0.8" y2="1">
            <Stop offset="0" stopColor="#e0f2fe" stopOpacity="0.9" />
            <Stop offset="0.45" stopColor="#38bdf8" stopOpacity="0.65" />
            <Stop offset="1" stopColor="#0f172a" stopOpacity="0.96" />
          </LinearGradient>

          {/* Луч фар: проецируется влево */}
          <LinearGradient id={beamId} x1="1" y1="0.5" x2="0" y2="0.5">
            <Stop offset="0" stopColor={headlightColor} stopOpacity="0.55" />
            <Stop offset="0.4" stopColor={headlightColor} stopOpacity="0.22" />
            <Stop offset="1" stopColor={headlightColor} stopOpacity="0" />
          </LinearGradient>

          <LinearGradient id="chrome-grad-rn" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#ffffff" />
            <Stop offset="0.5" stopColor="#94a3b8" />
            <Stop offset="1" stopColor="#334155" />
          </LinearGradient>
        </Defs>

        {/* СВЕТОВОЙ ЛУЧ ФАР (ПРОЕЦИРУЕТСЯ ВЛЕВО ПЕРЕД КАПОТОМ) */}
        {isBeamActive && (
          <G>
            <Path d="M 38 98 L -40 65 L -40 145 L 38 106 Z" fill={`url(#${beamId})`} />
            <Ellipse cx="-10" cy="144" rx={30} ry={8} fill={headlightColor} opacity={0.25} />
          </G>
        )}

        {/* Дорожное полотно при тест-драйве */}
        {isDrivingActive && (
          <G>
            <Line x1="-40" y1="152" x2="370" y2="152" stroke="#334155" strokeWidth={2} />
            {[-30, 20, 70, 120, 170, 220, 270, 320].map((x) => (
              <Line key={x} x1={x} y1="152" x2={x + 25} y2="152" stroke="#f59e0b" strokeWidth={2.5} strokeDasharray="10 10" />
            ))}
          </G>
        )}

        {/* Тень под автомобилем */}
        <Ellipse cx="180" cy="144" rx={modelKey === 'suv' ? 142 : 136} ry={10} fill="#000000" opacity={0.25} />

        {/* ОСНОВНОЙ КУЗОВ */}
        <G>
          <Path
            d={bodyPath}
            fill={`url(#${gradientId})`}
            stroke="#020617"
            strokeWidth={2.2}
            strokeLinejoin="round"
          />

          {/* Остекление */}
          <Path
            d={glassPath}
            fill={`url(#${glassId})`}
            stroke="#0f172a"
            strokeWidth={2}
          />

          {/* Стойки кузова */}
          <Path
            d={pillarsPath}
            stroke="#0f172a"
            strokeWidth={2.2}
            strokeLinecap="round"
          />

          {/* Блики и рельефная грань кузова */}
          <Path
            d="M 52 96 Q 180 84 310 96"
            stroke="#ffffff"
            strokeWidth={1.8}
            opacity={0.35}
            strokeLinecap="round"
          />
          <Path
            d="M 44 116 Q 180 128 316 116"
            stroke="#020617"
            strokeWidth={2.5}
            opacity={0.4}
          />
          <Path
            d="M 120 92 L 120 126 M 224 92 L 224 126"
            stroke="#020617"
            strokeWidth={1.4}
            opacity={0.5}
          />

          {/* Дверные ручки */}
          <Path
            d="M 140 100 L 158 100 M 236 100 L 254 100"
            stroke="#e2e8f0"
            strokeWidth={2.2}
            strokeLinecap="round"
            opacity={0.85}
          />

          {/* ───────────────────────────────────────────────────────────── */}
          {/* ОСОБЕННОСТИ КУЗОВОВ */}
          {/* ───────────────────────────────────────────────────────────── */}

          {/* ВНЕДОРОЖНИК 4x4 (Модель 07): ЗАПАСНОЕ КОЛЕСО НА ЗАДНЕЙ ДВЕРИ СПРАВА */}
          {modelKey === 'suv' && (
            <G>
              {/* Багажник на крыше */}
              <Path d="M 160 36 L 270 36" stroke="#0f172a" strokeWidth={3} strokeLinecap="round" />
              <Line x1="175" y1="36" x2="175" y2="42" stroke="#0f172a" strokeWidth={2} />
              <Line x1="215" y1="36" x2="215" y2="42" stroke="#0f172a" strokeWidth={2} />
              <Line x1="255" y1="36" x2="255" y2="42" stroke="#0f172a" strokeWidth={2} />

              {/* Порог 4x4 */}
              <Path d="M 115 137 L 245 137" stroke="#0f172a" strokeWidth={3.5} strokeLinecap="round" />

              {/* ЗАПАСНОЕ КОЛЕСО НА ЗАДНЕЙ РАСПАШНОЙ ДВЕРИ СПРАВА */}
              <Path d="M 314 92 L 322 92 M 314 100 L 322 100" stroke="#0f172a" strokeWidth={3} />
              <Circle cx="324" cy="96" r={18} fill="#090d16" stroke="#1e293b" strokeWidth={2.5} />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                <Line
                  key={deg}
                  x1={324 + 15 * Math.cos((deg * Math.PI) / 180)}
                  y1={96 + 15 * Math.sin((deg * Math.PI) / 180)}
                  x2={324 + 18 * Math.cos((deg * Math.PI) / 180)}
                  y2={96 + 18 * Math.sin((deg * Math.PI) / 180)}
                  stroke="#334155"
                  strokeWidth={2}
                />
              ))}
              <Circle cx="324" cy="96" r={11} fill="#1e293b" stroke="url(#chrome-grad-rn)" strokeWidth={1.8} />
              <Circle cx="324" cy="96" r={4.5} fill="#020617" />
              <Circle cx="324" cy="96" r={1.5} fill="#e2e8f0" />
            </G>
          )}

          {/* СПОРТКУПЕ / JDM (Модель 02): Сплиттер + Дактэйл-спойлер + JDM глушитель */}
          {modelKey === 'sport' && (
            <G>
              <Path d="M 22 135 L 46 135" stroke="#0f172a" strokeWidth={4} strokeLinecap="round" />
              <Rect x="34" y="118" width={16} height={8} rx={2} fill="#0f172a" stroke="#334155" strokeWidth={1} />
              <Path d="M 322 76 Q 334 70 338 72 L 334 78 Z" fill="#020617" />
              <Rect x="326" y="128" width={12} height={6} rx={2} fill="url(#chrome-grad-rn)" stroke="#0f172a" strokeWidth={1} />
              <Circle cx="338" cy="131" r={2.2} fill="#020617" />
            </G>
          )}

          {/* ГИПЕРКАР (Модель 08): Карбоновое крыло + боковой диффузор */}
          {modelKey === 'supercar' && (
            <G>
              <Path d="M 314 62 L 344 62" stroke="#0f172a" strokeWidth={3} strokeLinecap="round" />
              <Line x1="322" y1="62" x2="324" y2="76" stroke="#0f172a" strokeWidth={2} />
              <Line x1="336" y1="62" x2="336" y2="76" stroke="#0f172a" strokeWidth={2} />
              <Path d="M 240 82 L 254 82 L 244 104 L 234 104 Z" fill="#020617" opacity={0.75} />
              <Circle cx="336" cy="106" r={3} fill="#38bdf8" stroke="#0f172a" strokeWidth={1.2} />
            </G>
          )}

          {/* МАСЛКАР (Модель 06): Ноздря на капоте слева */}
          {modelKey === 'muscle' && (
            <G>
              <Path d="M 68 88 L 86 86 L 86 91 L 70 92 Z" fill="#020617" stroke="#334155" strokeWidth={1} />
              <Rect x="69" y="87" width={4} height={4} fill="#020617" />
            </G>
          )}

          {/* КЛАССИКА (Модель 05): Хром бамперы */}
          {modelKey === 'classic' && (
            <G>
              <Rect x="26" y="114" width={10} height={4} rx={1.5} fill="url(#chrome-grad-rn)" stroke="#020617" strokeWidth={0.8} />
              <Rect x="32" y="112" width={3} height={8} rx={1} fill="#020617" />
              <Rect x="36" y="98" width={8} height={12} fill="#0f172a" stroke="url(#chrome-grad-rn)" strokeWidth={1} />
              <Rect x="328" y="114" width={10} height={4} rx={1.5} fill="url(#chrome-grad-rn)" stroke="#020617" strokeWidth={0.8} />
              <Rect x="331" y="112" width={3} height={8} rx={1} fill="#020617" />
            </G>
          )}

          {/* УНИВЕРСАЛ (Модель 04): Рейлинги на крыше */}
          {modelKey === 'wagon' && (
            <G>
              <Path d="M 170 42 L 274 42" stroke="url(#chrome-grad-rn)" strokeWidth={2.5} strokeLinecap="round" />
              <Line x1="175" y1="42" x2="175" y2="46" stroke="#0f172a" strokeWidth={2} />
              <Line x1="268" y1="42" x2="268" y2="46" stroke="#0f172a" strokeWidth={2} />
            </G>
          )}

          {/* ХЭТЧБЕК (Модель 03): Спойлер на крыше */}
          {modelKey === 'hatch' && (
            <Path d="M 276 44 L 298 44 Q 302 44 302 48 L 290 48 Z" fill="#020617" />
          )}

          {/* ───────────────────────────────────────────────────────────── */}
          {/* СВЕТОВАЯ ОПТИКА: ФАРЫ СЛЕВА, СТОП-СИГНАЛЫ СПРАВА (#ef4444) */}
          {/* ───────────────────────────────────────────────────────────── */}

          {/* ПЕРЕДНИЕ ФАРЫ (СЛЕВА x=34..52) */}
          <G transform="translate(34, 94)">
            <Path d="M 0 6 L 16 0 L 16 12 L 2 14 Z" fill={isRealistic ? '#1e293b' : '#334155'} stroke="#020617" strokeWidth={1.2} />
            <Circle cx={8} cy={6} r={4.2} fill={headlightColor} stroke="#0f172a" strokeWidth={1} />
            <Path d="M 2 12 L 14 10" stroke={isRealistic ? '#f59e0b' : '#94a3b8'} strokeWidth={1.8} strokeLinecap="round" />
            {isRealistic && <Circle cx={8} cy={6} r={7} fill={headlightColor} opacity={0.35} />}
          </G>

          {/* ЗАДНИЕ СТОП-СИГНАЛЫ (СПРАВА x=318..334, #ef4444) */}
          <G transform="translate(318, 92)">
            <Path d="M 0 2 L 12 4 L 10 16 L 0 14 Z" fill="#450a0a" stroke="#020617" strokeWidth={1.2} />
            <Rect x={2} y={4} width={8} height={8} rx={1.5} fill={tailColor} stroke="#991b1b" strokeWidth={1} />
            <Rect x={2} y={12} width={7} height={2.5} rx={0.5} fill={isRealistic ? '#fecaca' : '#94a3b8'} />
            {isRealistic && <Ellipse cx={6} cy={8} rx={9} ry={7} fill={tailGlow} opacity={0.45} />}
          </G>

          {/* ВЫХЛОПНАЯ ТРУБА (СПРАВА ВНИЗУ) */}
          {modelKey !== 'sport' && modelKey !== 'supercar' && (
            <G transform="translate(328, 130)">
              <Rect x={0} y={0} width={8} height={4.5} rx={1.5} fill="url(#chrome-grad-rn)" stroke="#020617" strokeWidth={0.8} />
              <Circle cx={8} cy={2.2} r={1.5} fill="#020617" />
            </G>
          )}

          {/* Госномер (сзади справа) */}
          <G transform="translate(304, 116)">
            <Rect x={0} y={0} width={22} height={7} fill="#ffffff" stroke="#000" strokeWidth={1} rx={1} />
            <Path d="M -2 1 Q 11 -3 24 5 Q 11 10 -2 7 Z" fill="#020617" opacity={0.9} />
          </G>

          {/* ───────────────────────────────────────────────────────────── */}
          {/* КОЛЁСА (ПЕРЕДНЕЕ СЛЕВА cx=85, ЗАДНЕЕ СПРАВА cx=275) */}
          {/* ───────────────────────────────────────────────────────────── */}
          {[85, 275].map((x) => (
            <G key={x} transform={`translate(${x}, 135)`}>
              <Circle cx={0} cy={0} r={23} fill="#090d16" stroke="#1e293b" strokeWidth={2.5} />
              <Circle cx={0} cy={0} r={22} fill="none" stroke="#334155" strokeWidth={0.8} strokeDasharray="3 2" />
              <Circle cx={0} cy={0} r={14} fill="#64748b" stroke="#cbd5e1" strokeWidth={1} />
              <Rect x={-9} y={-9} width={6} height={6} fill="#ef4444" rx={1} />

              {/* Диск колеса с анимацией вращения против часовой стрелки */}
              <AnimatedG
                style={
                  isDrivingActive
                    ? {
                        transform: [{ rotate: wheelSpin }],
                      }
                    : undefined
                }
              >
                <Circle cx={0} cy={0} r={14} fill="#475569" stroke="url(#chrome-grad-rn)" strokeWidth={1.8} />
                <Circle cx={0} cy={0} r={4.5} fill="#020617" />
                {[0, 60, 120, 180, 240, 300].map((deg) => (
                  <Circle
                    key={deg}
                    cx={9 * Math.cos((deg * Math.PI) / 180)}
                    cy={9 * Math.sin((deg * Math.PI) / 180)}
                    r={1.8}
                    fill="#020617"
                  />
                ))}
              </AnimatedG>
            </G>
          ))}
        </G>
      </Svg>

      {/* Панель интерактивных тумблеров оптики и тест-драйва */}
      {showControls && (
        <View className="absolute bottom-1 inset-x-2 z-20 flex-row items-center justify-between pointer-events-auto">
          <View className="flex-row items-center space-x-1">
            {/* Тумблер оптики */}
            <TouchableOpacity
              onPress={() => setOpticsModeState(prev => prev === 'realistic' ? 'monochrome' : 'realistic')}
              className={`px-2 py-0.5 rounded border flex-row items-center space-x-1 ${
                isRealistic
                  ? 'bg-amber-500/20 border-amber-500/50'
                  : 'bg-slate-800 border-slate-700'
              }`}
            >
              <Text className="text-[9px]">{isRealistic ? '💡' : '⚪'}</Text>
              <Text className={`text-[8px] font-black ${isRealistic ? 'text-amber-300' : 'text-slate-400'}`}>
                {isRealistic ? 'Оптика: Цветная' : 'Оптика: Монохром'}
              </Text>
            </TouchableOpacity>

            {/* Тумблер луча фар */}
            <TouchableOpacity
              onPress={() => setBeamState(prev => !prev)}
              className={`px-2 py-0.5 rounded border flex-row items-center space-x-1 ${
                isBeamActive
                  ? 'bg-sky-500/25 border-sky-400/60'
                  : 'bg-slate-800 border-slate-700'
              }`}
            >
              <Text className="text-[9px]">🔦</Text>
              <Text className={`text-[8px] font-black ${isBeamActive ? 'text-sky-300' : 'text-slate-400'}`}>
                {isBeamActive ? 'Луч фар: Вкл' : 'Луч фар: Выкл'}
              </Text>
            </TouchableOpacity>
          </View>

          {/* Тумблер тест-драйва */}
          <TouchableOpacity
            onPress={() => setDrivingState(prev => !prev)}
            className={`px-2 py-0.5 rounded border flex-row items-center space-x-1 ${
              isDrivingActive
                ? 'bg-emerald-500/25 border-emerald-400/60'
                : 'bg-slate-800 border-slate-700'
            }`}
          >
            <Text className="text-[9px]">🚗</Text>
            <Text className={`text-[8px] font-black ${isDrivingActive ? 'text-emerald-300' : 'text-slate-400'}`}>
              {isDrivingActive ? 'Тест: Вращение' : 'Тест-драйв'}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
});
