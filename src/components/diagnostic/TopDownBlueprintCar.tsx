import React, { memo } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import Svg, {
  Path,
  Rect,
  Line,
  G,
  Defs,
  LinearGradient,
  Stop,
  Circle,
} from 'react-native-svg';

export type CarZoneKey =
  | 'hood'
  | 'roof'
  | 'trunk'
  | 'fender_fl'
  | 'fender_fr'
  | 'fender_rl'
  | 'fender_rr'
  | 'door_fl'
  | 'door_fr'
  | 'door_rl'
  | 'door_rr'
  | 'pillar_l'
  | 'pillar_r';

export interface TopDownBlueprintCarProps {
  activeZone?: string | null;
  probedParts?: Record<string, string | number>;
  onSelectZone?: (zoneKey: CarZoneKey) => void;
  width?: number | string;
  height?: number | string;
  style?: StyleProp<ViewStyle>;
  interactive?: boolean;
}

export const TOP_DOWN_ZONE_NAMES: Record<CarZoneKey, string> = {
  hood: 'Капот',
  roof: 'Крыша',
  trunk: 'Крышка багажника',
  fender_fl: 'Переднее левое крыло',
  fender_fr: 'Переднее правое крыло',
  fender_rl: 'Заднее левое крыло',
  fender_rr: 'Заднее правое крыло',
  door_fl: 'Передняя левая дверь',
  door_fr: 'Передняя правая дверь',
  door_rl: 'Задняя левая дверь',
  door_rr: 'Задняя правая дверь',
  pillar_l: 'Левая стойка кузова (A-B-C)',
  pillar_r: 'Правая стойка кузова (A-B-C)',
};

export const TopDownBlueprintCar: React.FC<TopDownBlueprintCarProps> = memo(({
  activeZone = null,
  probedParts = {},
  onSelectZone,
  width = '100%',
  height = '100%',
  style,
  interactive = true,
}) => {
  // Цветовая индикация замера толщиномера
  const getZoneFill = (zoneKey: CarZoneKey): string => {
    const rawVal = probedParts[zoneKey];
    if (rawVal === undefined || rawVal === null) {
      // Базовый цвет детали (не замерена)
      return activeZone === zoneKey ? '#0f2942' : '#090f1d';
    }

    let num = typeof rawVal === 'number' ? rawVal : 0;
    if (typeof rawVal === 'string') {
      const match = rawVal.match(/(\d+)/);
      if (match) num = parseInt(match[1], 10);
      else if (rawVal.includes('factory')) return '#064e3b';
      else if (rawVal.includes('paint')) return '#78350f';
      else if (rawVal.includes('putty')) return '#881337';
      else if (rawVal.includes('cut')) return '#581c87';
    }

    if (num <= 0) return '#090f1d';
    if (num <= 160) return '#064e3b'; // Заводской окрас (зеленый)
    if (num <= 350) return '#78350f'; // Вторичный окрас (желтый/янтарный)
    if (num <= 900) return '#881337'; // Шпатлевка (красный)
    return '#581c87'; // Врезка / Распил (фиолетовый)
  };

  const getZoneStroke = (zoneKey: CarZoneKey): string => {
    if (activeZone === zoneKey) {
      return '#38bdf8'; // Неоновая активная подсветка
    }
    const rawVal = probedParts[zoneKey];
    if (rawVal !== undefined && rawVal !== null) {
      return '#334155';
    }
    return '#1e293b'; // Базовый контур детали
  };

  const getZoneStrokeWidth = (zoneKey: CarZoneKey): number => {
    return activeZone === zoneKey ? 2.5 : 1.2;
  };

  const handlePress = (zoneKey: CarZoneKey) => {
    if (interactive && onSelectZone) {
      onSelectZone(zoneKey);
    }
  };

  return (
    <View style={[styles.container, { width: width as any, height: height as any }, style]}>
      <Svg
        viewBox="0 0 320 620"
        width="100%"
        height="100%"
        fill="none"
      >
        <Defs>
          {/* Градиент лобового стекла */}
          <LinearGradient id="windshieldGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#0369a1" stopOpacity="0.4" />
            <Stop offset="0.45" stopColor="#0c4a6e" stopOpacity="0.75" />
            <Stop offset="1" stopColor="#082f49" stopOpacity="0.95" />
          </LinearGradient>

          {/* Градиент заднего стекла */}
          <LinearGradient id="rearGlassGrad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#082f49" stopOpacity="0.95" />
            <Stop offset="0.55" stopColor="#0c4a6e" stopOpacity="0.75" />
            <Stop offset="1" stopColor="#0369a1" stopOpacity="0.4" />
          </LinearGradient>

          {/* Градиент зеркал заднего вида */}
          <LinearGradient id="mirrorGrad" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#38bdf8" stopOpacity="0.8" />
            <Stop offset="1" stopColor="#0f172a" stopOpacity="0.9" />
          </LinearGradient>

          {/* Градиент ксеноновых линз фар */}
          <LinearGradient id="headlightLens" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#e0f2fe" />
            <Stop offset="0.5" stopColor="#38bdf8" />
            <Stop offset="1" stopColor="#0284c7" />
          </LinearGradient>
        </Defs>

        {/* ============================================================ */}
        {/* 1. ДЕКОРАТИВНЫЕ КОЛЕСА В АРКАХ С ПРОТЕКТОРОМ (4 ШТ)           */}
        {/* ============================================================ */}
        <G id="wheels_layer">
          {/* Переднее левое колесо */}
          <G transform="translate(32, 105)">
            <Rect x="0" y="0" width="22" height="74" rx="5" fill="#090d16" stroke="#1e293b" strokeWidth="1.5" />
            {[10, 22, 34, 46, 58, 68].map(y => (
              <Line key={y} x1="2" y1={y} x2="8" y2={y} stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
            ))}
            <Rect x="10" y="14" width="10" height="46" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1" />
          </G>

          {/* Переднее правое колесо */}
          <G transform="translate(266, 105)">
            <Rect x="0" y="0" width="22" height="74" rx="5" fill="#090d16" stroke="#1e293b" strokeWidth="1.5" />
            {[10, 22, 34, 46, 58, 68].map(y => (
              <Line key={y} x1="14" y1={y} x2="20" y2={y} stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
            ))}
            <Rect x="2" y="14" width="10" height="46" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1" />
          </G>

          {/* Заднее левое колесо */}
          <G transform="translate(32, 430)">
            <Rect x="0" y="0" width="22" height="74" rx="5" fill="#090d16" stroke="#1e293b" strokeWidth="1.5" />
            {[10, 22, 34, 46, 58, 68].map(y => (
              <Line key={y} x1="2" y1={y} x2="8" y2={y} stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
            ))}
            <Rect x="10" y="14" width="10" height="46" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1" />
          </G>

          {/* Заднее правое колесо */}
          <G transform="translate(266, 430)">
            <Rect x="0" y="0" width="22" height="74" rx="5" fill="#090d16" stroke="#1e293b" strokeWidth="1.5" />
            {[10, 22, 34, 46, 58, 68].map(y => (
              <Line key={y} x1="14" y1={y} x2="20" y2={y} stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />
            ))}
            <Rect x="2" y="14" width="10" height="46" rx="2" fill="#1e293b" stroke="#475569" strokeWidth="1" />
          </G>
        </G>

        {/* ============================================================ */}
        {/* 2. БОКОВЫЕ ЗЕРКАЛА ЗАДНЕГО ВИДА                              */}
        {/* ============================================================ */}
        <G id="mirrors_layer">
          {/* Левое зеркало */}
          <Path
            d="M 40 205 C 38 212 40 228 54 232 L 62 228 L 62 208 Z"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <Path
            d="M 42 208 C 40 213 42 225 52 230 L 58 227 L 58 210 Z"
            fill="url(#mirrorGrad)"
          />

          {/* Правое зеркало */}
          <Path
            d="M 280 205 C 282 212 280 228 266 232 L 258 228 L 258 208 Z"
            fill="#0f172a"
            stroke="#334155"
            strokeWidth="1.5"
          />
          <Path
            d="M 278 208 C 280 213 278 225 268 230 L 262 227 L 262 210 Z"
            fill="url(#mirrorGrad)"
          />
        </G>

        {/* ============================================================ */}
        {/* 3. КЛИКАБЕЛЬНЫЕ ЗОНЫ: ПЕРЕДНИЕ КРЫЛЬЯ И КАПОТ                 */}
        {/* ============================================================ */}
        {/* 1. Переднее левое крыло (fender_fl) */}
        <Path
          id="fender_fl"
          d="M 70 42 L 96 38 C 90 70 84 122 84 172 H 58 C 56 122 60 70 70 42 Z"
          fill={getZoneFill('fender_fl')}
          stroke={getZoneStroke('fender_fl')}
          strokeWidth={getZoneStrokeWidth('fender_fl')}
          strokeLinejoin="round"
          onPress={() => handlePress('fender_fl')}
        />

        {/* 2. Переднее правое крыло (fender_fr) */}
        <Path
          id="fender_fr"
          d="M 250 42 L 224 38 C 230 70 236 122 236 172 H 262 C 264 122 260 70 250 42 Z"
          fill={getZoneFill('fender_fr')}
          stroke={getZoneStroke('fender_fr')}
          strokeWidth={getZoneStrokeWidth('fender_fr')}
          strokeLinejoin="round"
          onPress={() => handlePress('fender_fr')}
        />

        {/* 3. Капот (hood) */}
        <Path
          id="hood"
          d="M 96 38 C 128 32 192 32 224 38 C 230 70 236 122 236 172 H 84 C 84 122 90 70 96 38 Z"
          fill={getZoneFill('hood')}
          stroke={getZoneStroke('hood')}
          strokeWidth={getZoneStrokeWidth('hood')}
          strokeLinejoin="round"
          onPress={() => handlePress('hood')}
        />
        {/* Рёбра жесткости капота (декоративные) */}
        <Path d="M 120 50 L 106 155 M 200 50 L 214 155" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" opacity={0.6} />

        {/* ============================================================ */}
        {/* 4. ПЕРЕДНЯЯ ОПТИКА (ФАРЫ)                                    */}
        {/* ============================================================ */}
        <G id="headlights_layer">
          {/* Левая фара */}
          <Path d="M 68 44 L 98 40 L 96 52 L 66 54 Z" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <Circle cx="82" cy="47" r="4" fill="url(#headlightLens)" stroke="#38bdf8" strokeWidth="0.8" />
          <Line x1="68" y1="46" x2="74" y2="45" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />

          {/* Правая фара */}
          <Path d="M 252 44 L 222 40 L 224 52 L 254 54 Z" fill="#0f172a" stroke="#334155" strokeWidth="1" />
          <Circle cx="238" cy="47" r="4" fill="url(#headlightLens)" stroke="#38bdf8" strokeWidth="0.8" />
          <Line x1="252" y1="46" x2="246" y2="45" stroke="#f97316" strokeWidth="2" strokeLinecap="round" />
        </G>

        {/* ============================================================ */}
        {/* 5. ЛОБОВОЕ СТЕКЛО (ДЕКОРАТИВНОЕ НЕКЛИКАБЕЛЬНОЕ)              */}
        {/* ============================================================ */}
        <G id="windshield_layer">
          <Path
            d="M 84 172 H 236 L 218 238 H 102 Z"
            fill="url(#windshieldGrad)"
            stroke="#1e293b"
            strokeWidth="1.5"
          />
          <Line x1="120" y1="230" x2="155" y2="198" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" opacity={0.4} />
          <Line x1="165" y1="230" x2="205" y2="198" stroke="#38bdf8" strokeWidth="1.5" strokeLinecap="round" opacity={0.4} />
          <Line x1="110" y1="234" x2="152" y2="230" stroke="#020617" strokeWidth="2" strokeLinecap="round" />
          <Line x1="164" y1="234" x2="210" y2="230" stroke="#020617" strokeWidth="2" strokeLinecap="round" />
        </G>

        {/* ============================================================ */}
        {/* 6. КЛИКАБЕЛЬНЫЕ ЗОНЫ: ДВЕРИ (4 ШТ)                           */}
        {/* ============================================================ */}
        {/* 4. Передняя левая дверь (door_fl) */}
        <Rect
          id="door_fl"
          x="58"
          y="176"
          width="26"
          height="115"
          rx="3"
          fill={getZoneFill('door_fl')}
          stroke={getZoneStroke('door_fl')}
          strokeWidth={getZoneStrokeWidth('door_fl')}
          onPress={() => handlePress('door_fl')}
        />
        <Rect x="76" y="185" width="4" height="16" rx="1.5" fill="#cbd5e1" stroke="#334155" strokeWidth="0.8" />

        {/* 5. Задняя левая дверь (door_rl) */}
        <Rect
          id="door_rl"
          x="58"
          y="295"
          width="26"
          height="115"
          rx="3"
          fill={getZoneFill('door_rl')}
          stroke={getZoneStroke('door_rl')}
          strokeWidth={getZoneStrokeWidth('door_rl')}
          onPress={() => handlePress('door_rl')}
        />
        <Rect x="76" y="304" width="4" height="16" rx="1.5" fill="#cbd5e1" stroke="#334155" strokeWidth="0.8" />

        {/* 6. Передняя правая дверь (door_fr) */}
        <Rect
          id="door_fr"
          x="236"
          y="176"
          width="26"
          height="115"
          rx="3"
          fill={getZoneFill('door_fr')}
          stroke={getZoneStroke('door_fr')}
          strokeWidth={getZoneStrokeWidth('door_fr')}
          onPress={() => handlePress('door_fr')}
        />
        <Rect x="240" y="185" width="4" height="16" rx="1.5" fill="#cbd5e1" stroke="#334155" strokeWidth="0.8" />

        {/* 7. Задняя правая дверь (door_rr) */}
        <Rect
          id="door_rr"
          x="236"
          y="295"
          width="26"
          height="115"
          rx="3"
          fill={getZoneFill('door_rr')}
          stroke={getZoneStroke('door_rr')}
          strokeWidth={getZoneStrokeWidth('door_rr')}
          onPress={() => handlePress('door_rr')}
        />
        <Rect x="240" y="304" width="4" height="16" rx="1.5" fill="#cbd5e1" stroke="#334155" strokeWidth="0.8" />

        {/* ============================================================ */}
        {/* 7. КЛИКАБЕЛЬНЫЕ ЗОНЫ: СТОЙКИ КРЫШИ A-B-C                     */}
        {/* ============================================================ */}
        {/* 8. Левая стойка кузова (pillar_l) */}
        <Path
          id="pillar_l"
          d="M 84 172 L 102 174 L 102 238 L 104 414 L 90 472 L 88 472 L 88 414 L 88 295 L 88 238 L 84 172 Z"
          fill={getZoneFill('pillar_l')}
          stroke={getZoneStroke('pillar_l')}
          strokeWidth={getZoneStrokeWidth('pillar_l')}
          strokeLinejoin="round"
          onPress={() => handlePress('pillar_l')}
        />

        {/* 9. Правая стойка кузова (pillar_r) */}
        <Path
          id="pillar_r"
          d="M 236 172 L 218 174 L 218 238 L 216 414 L 230 472 L 232 472 L 232 414 L 232 295 L 232 238 L 236 172 Z"
          fill={getZoneFill('pillar_r')}
          stroke={getZoneStroke('pillar_r')}
          strokeWidth={getZoneStrokeWidth('pillar_r')}
          strokeLinejoin="round"
          onPress={() => handlePress('pillar_r')}
        />

        {/* ============================================================ */}
        {/* 8. КЛИКАБЕЛЬНАЯ ЗОНА: КРЫША (ROOF)                           */}
        {/* ============================================================ */}
        {/* 10. Крыша (roof) */}
        <Rect
          id="roof"
          x="104"
          y="240"
          width="112"
          height="172"
          rx="4"
          fill={getZoneFill('roof')}
          stroke={getZoneStroke('roof')}
          strokeWidth={getZoneStrokeWidth('roof')}
          onPress={() => handlePress('roof')}
        />
        <Rect x="122" y="252" width="76" height="66" rx="4" fill="#040d1a" stroke="#1e293b" strokeWidth="1" opacity={0.6} />

        {/* ============================================================ */}
        {/* 9. ЗАДНЕЕ СТЕКЛО С НИТЯМИ ОБОГРЕВА                           */}
        {/* ============================================================ */}
        <G id="rear_glass_layer">
          <Path
            d="M 104 414 H 216 L 230 472 H 90 Z"
            fill="url(#rearGlassGrad)"
            stroke="#1e293b"
            strokeWidth="1.5"
          />
          {[426, 438, 450, 462].map(y => (
            <Line key={y} x1="102" y1={y} x2="218" y2={y} stroke="#38bdf8" strokeWidth="0.8" opacity={0.5} />
          ))}
        </G>

        {/* ============================================================ */}
        {/* 10. КЛИКАБЕЛЬНЫЕ ЗОНЫ: ЗАДНИЕ КРЫЛЬЯ И БАГАЖНИК               */}
        {/* ============================================================ */}
        {/* 11. Заднее левое крыло (fender_rl) */}
        <Path
          id="fender_rl"
          d="M 58 414 H 88 L 90 472 L 94 554 H 66 C 60 528 58 472 58 414 Z"
          fill={getZoneFill('fender_rl')}
          stroke={getZoneStroke('fender_rl')}
          strokeWidth={getZoneStrokeWidth('fender_rl')}
          strokeLinejoin="round"
          onPress={() => handlePress('fender_rl')}
        />

        {/* 12. Заднее правое крыло (fender_rr) */}
        <Path
          id="fender_rr"
          d="M 262 414 H 232 L 230 472 L 226 554 H 254 C 260 528 262 472 262 414 Z"
          fill={getZoneFill('fender_rr')}
          stroke={getZoneStroke('fender_rr')}
          strokeWidth={getZoneStrokeWidth('fender_rr')}
          strokeLinejoin="round"
          onPress={() => handlePress('fender_rr')}
        />

        {/* 13. Крышка багажника (trunk) */}
        <Path
          id="trunk"
          d="M 92 474 H 228 C 230 500 230 532 226 554 H 94 C 90 532 90 500 92 474 Z"
          fill={getZoneFill('trunk')}
          stroke={getZoneStroke('trunk')}
          strokeWidth={getZoneStrokeWidth('trunk')}
          strokeLinejoin="round"
          onPress={() => handlePress('trunk')}
        />
        <Line x1="112" y1="542" x2="208" y2="542" stroke="#334155" strokeWidth="1.5" strokeLinecap="round" />

        {/* ============================================================ */}
        {/* 11. ЗАДНИЕ СТОП-СИГНАЛЫ                                      */}
        {/* ============================================================ */}
        <G id="taillights_layer">
          <Path d="M 64 554 L 94 554 L 92 566 L 68 564 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
          <Line x1="72" y1="559" x2="88" y2="559" stroke="#fca5a5" strokeWidth="1.5" strokeLinecap="round" />

          <Path d="M 256 554 L 226 554 L 228 566 L 252 564 Z" fill="#ef4444" stroke="#991b1b" strokeWidth="1" />
          <Line x1="248" y1="559" x2="232" y2="559" stroke="#fca5a5" strokeWidth="1.5" strokeLinecap="round" />
        </G>
      </Svg>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default TopDownBlueprintCar;
