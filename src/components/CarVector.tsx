import React, { memo } from 'react';
import { View, StyleProp, ViewStyle } from 'react-native';
import Svg, {
  Path,
  Defs,
  LinearGradient,
  Stop,
  Ellipse,
  G,
  Circle
} from 'react-native-svg';
import { CarBodySvg } from '../types/game';

export interface CarVectorProps {
  svg?: CarBodySvg | string;
  color?: string;
  width?: number | string;
  height?: number | string;
  style?: StyleProp<ViewStyle>;
  className?: string;
}

export const CarVector = memo(function CarVector({
  svg = 'sedan',
  color = '#2563eb',
  width = '100%',
  height = '100%',
  style,
  className
}: CarVectorProps) {
  const gradientId = `car-body-${color.replace('#', '')}`;
  const isSuv = svg === 'suv';
  const isSport = svg === 'sport';
  const isHatch = svg === 'hatch';

  const bodyPath = isSuv
    ? 'M 30 123 L 38 84 Q 48 68 78 66 L 205 64 Q 238 67 259 91 L 288 99 Q 298 108 298 124 L 278 128 Q 273 105 249 105 Q 225 105 217 128 L 111 128 Q 105 105 81 105 Q 57 105 50 128 Z'
    : isSport
      ? 'M 24 123 L 39 101 Q 55 94 85 92 L 119 59 Q 137 47 176 46 L 213 47 Q 242 49 261 83 L 293 94 Q 301 103 301 123 L 278 127 Q 273 105 247 105 Q 221 105 214 127 L 110 127 Q 104 105 78 105 Q 52 105 45 127 Z'
      : isHatch
        ? 'M 37 123 L 42 93 L 69 87 L 106 56 Q 119 49 151 49 L 210 51 Q 235 54 254 84 L 282 94 L 286 123 L 263 127 Q 258 105 234 105 Q 210 105 204 127 L 112 127 Q 106 105 82 105 Q 58 105 52 127 Z'
        : 'M 30 123 L 40 96 Q 54 88 82 87 L 113 58 Q 130 48 163 48 L 210 49 Q 238 52 254 83 L 286 94 Q 296 102 298 123 L 277 127 Q 271 105 247 105 Q 223 105 216 127 L 111 127 Q 105 105 81 105 Q 57 105 50 127 Z';

  const windowPath = isSuv
    ? 'M 84 68 L 119 43 L 203 43 L 235 67 L 224 88 L 84 88 Z'
    : isSport
      ? 'M 91 88 L 124 59 Q 139 52 166 52 L 181 52 L 181 88 Z M 188 52 L 211 53 Q 234 56 249 82 L 253 88 L 188 88 Z'
      : 'M 88 87 L 119 61 Q 131 55 153 54 L 153 87 Z M 161 54 L 204 55 Q 229 58 244 84 L 246 87 L 161 87 Z';

  const wheelX = isSuv ? [80, 250] : [80, 247];

  return (
    <View style={[{ width: width as any, height: height as any }, style]}>
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 320 160"
        fill="none"
      >
        <Defs>
          <LinearGradient id={gradientId} x1="0" y1="0" x2="0.9" y2="1">
            <Stop offset="0" stopColor="#ffffff" stopOpacity="0.38" />
            <Stop offset="0.22" stopColor={color} />
            <Stop offset="1" stopColor="#050b18" />
          </LinearGradient>
          <LinearGradient id={`${gradientId}-glass`} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#dbeafe" stopOpacity="0.9" />
            <Stop offset="0.48" stopColor="#64748b" stopOpacity="0.72" />
            <Stop offset="1" stopColor="#0f172a" stopOpacity="0.96" />
          </LinearGradient>
        </Defs>

        {/* Тень под автомобилем */}
        <Ellipse
          cx="160"
          cy="140"
          rx={isSuv ? 132 : 126}
          ry="11"
          fill="#000000"
          opacity="0.35"
        />

        <G>
          {/* Контур кузова */}
          <Path
            d={bodyPath}
            fill={`url(#${gradientId})`}
            stroke="#020617"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Остекление */}
          <Path
            d={windowPath}
            fill={`url(#${gradientId}-glass)`}
            stroke="#0f172a"
            strokeWidth="2"
            strokeLinejoin="round"
          />

          {/* Стойки крыши */}
          <Path
            d={
              isSuv
                ? 'M 119 43 L 119 88 M 203 43 L 203 88'
                : 'M 153 54 L 153 87 M 161 54 L 161 87'
            }
            stroke="#0f172a"
            strokeWidth="2"
            opacity="0.9"
          />

          {/* Блики и рельефные грани */}
          <Path
            d="M 62 96 Q 151 82 257 96"
            stroke="#ffffff"
            strokeWidth="2"
            opacity="0.28"
            strokeLinecap="round"
          />
          <Path
            d="M 48 113 Q 157 127 278 113"
            stroke="#020617"
            strokeWidth="3"
            opacity="0.45"
          />
          <Path
            d="M 103 92 L 103 119 M 212 91 L 212 119"
            stroke="#020617"
            strokeWidth="1.4"
            opacity="0.58"
          />
          <Path
            d="M 128 101 L 143 101 M 221 101 L 236 101"
            stroke="#e2e8f0"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.7"
          />

          {/* Оптика: передние фары и задние фонари */}
          <Path
            d="M 38 105 L 53 101 M 270 100 L 288 105"
            stroke="#0f172a"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <Path
            d="M 39 104 L 49 101"
            stroke="#fef08a"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <Path
            d="M 278 101 L 288 105"
            stroke="#f87171"
            strokeWidth="4"
            strokeLinecap="round"
          />

          {/* Пороги и нижняя юбка */}
          <Path
            d="M 133 119 Q 160 111 187 119"
            stroke="#020617"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <Path
            d="M 145 119 L 153 119 M 166 119 L 174 119"
            stroke="#94a3b8"
            strokeWidth="2"
            strokeLinecap="round"
          />

          {/* Колёса с дисками */}
          {wheelX.map(x => (
            <G key={x}>
              <Circle cx={x} cy={125} r={22} fill="#020617" stroke="#111827" strokeWidth="2" />
              <Circle cx={x} cy={125} r={14} fill="#475569" stroke="#cbd5e1" strokeWidth="2" />
              <Circle cx={x} cy={125} r={5} fill="#0f172a" />
              <Path
                d={`M ${x - 10} 125 H ${x + 10} M ${x} 115 V 135`}
                stroke="#cbd5e1"
                strokeWidth="1.5"
                opacity="0.75"
              />
            </G>
          ))}
        </G>
      </Svg>
    </View>
  );
});
