import React, { useState, useEffect, useMemo } from 'react';
import { View, Text } from 'react-native';
import {
  Canvas,
  Rect,
  Line,
  Path,
  Group,
  Skia,
  vec,
} from '@shopify/react-native-skia';

export type EngineNodeType = 'gbc' | 'block' | 'sump' | 'timing' | 'pulley';

export interface EngineOscilloscopeProps {
  selectedNode?: EngineNodeType | null;
  isDefect?: boolean;
  isRevving?: boolean;
  isListening?: boolean;
  width?: number;
  height?: number;
}

export interface GridLine {
  p1: { x: number; y: number };
  p2: { x: number; y: number };
}

export const NODE_LABELS: Record<EngineNodeType, string> = {
  gbc: '1. КЛАПАННАЯ КРЫШКА / ГБЦ',
  block: '2. БЛОК ЦИЛИНДРОВ / ЦПГ',
  sump: '3. ПОДДОН / ВКЛАДЫШИ КВ',
  timing: '4. ГРМ / ЦЕПЬ',
  pulley: '5. ШКИВ / ПОМПА',
};

export const NODE_DEFECT_SYMPTOMS: Record<EngineNodeType, { normal: string; defect: string }> = {
  gbc: {
    normal: 'Ровный мягкий шелест распредвалов и гидротолкателей',
    defect: 'Звонкий металлический цокот под клапанной крышкой (зазор клапанов / гидрокомпенсаторы)',
  },
  block: {
    normal: 'Ровный фон цилиндропоршневой группы без соударений',
    defect: 'Глухой частый стук поршневой группы в блоке (перекладка поршня / задиры)',
  },
  sump: {
    normal: 'Шелест масляного насоса, посторонних ударов нет',
    defect: 'Тяжелый глухой металлический стук в поддоне (износ или проворот шатунных вкладышей КВ)',
  },
  timing: {
    normal: 'Плавный и тихий ход цепного привода ГРМ',
    defect: 'Характерный металлический лязг и скрежет (растянута цепь / износ успокоителя)',
  },
  pulley: {
    normal: 'Бесшумное вращение шкивов навесного оборудования',
    defect: 'Высокий свист и вой подшипника (натяжной ролик / помпа охлаждения)',
  },
};

const DEFAULT_WIDTH = 340;
const DEFAULT_HEIGHT = 90;

export const EngineOscilloscope: React.FC<EngineOscilloscopeProps> = (
  props: EngineOscilloscopeProps
) => {
  const {
    selectedNode = null,
    isDefect = false,
    isRevving = false,
    isListening = selectedNode !== null,
    width = DEFAULT_WIDTH,
    height = DEFAULT_HEIGHT,
  } = props;

  const [phase, setPhase] = useState<number>(0);

  // Цикл анимации бегущей акустической волны
  useEffect(() => {
    let animFrame: number;
    const updateLoop = () => {
      setPhase((prev: number) => (prev + (isRevving ? 0.24 : 0.11)) % (Math.PI * 100));
      animFrame = requestAnimationFrame(updateLoop);
    };

    animFrame = requestAnimationFrame(updateLoop);
    return () => cancelAnimationFrame(animFrame);
  }, [isRevving]);

  // Фоновая сетка электронно-лучевого осциллографа
  const gridLines = useMemo<GridLine[]>(() => {
    const lines: GridLine[] = [];
    for (let x = 0; x < width; x += 28) {
      lines.push({ p1: { x, y: 0 }, p2: { x, y: height } });
    }
    for (let y = 0; y < height; y += 18) {
      lines.push({ p1: { x: 0, y }, p2: { x: width, y } });
    }
    return lines;
  }, [width, height]);

  // Построение Skia Path акустической волны
  const wavePath = useMemo(() => {
    const path = Skia.Path.Make();
    const centerY = height / 2;

    if (!isListening) {
      // Щуп в воздухе — ровная фоновая линия покоя
      path.moveTo(0, centerY);
      path.lineTo(width, centerY);
      return path;
    }

    const freq = isRevving ? 0.075 : 0.045;
    const baseAmp = isDefect ? (isRevving ? 30 : 22) : (isRevving ? 14 : 8);

    for (let x = 0; x < width; x += 2) {
      let spike = 0;
      if (isDefect) {
        // Аномальные пики соударения металлических деталей
        const spikeTrigger = Math.sin(x * 0.035 + phase * (isRevving ? 2.8 : 1.8));
        if (spikeTrigger > 0.72) {
          const modSin = Math.sin(x * 0.2 + phase * 4);
          spike = modSin * (isRevving ? 20 : 13);
        }
      } else {
        spike = Math.sin(x * 0.5) * 1.5;
      }

      const y = centerY + Math.sin(x * freq + phase) * baseAmp + spike;
      const clampedY = Math.max(4, Math.min(height - 4, y));

      if (x === 0) {
        path.moveTo(x, clampedY);
      } else {
        path.lineTo(x, clampedY);
      }
    }

    return path;
  }, [isListening, isDefect, isRevving, phase, width, height]);

  const activeNodeLabel = selectedNode ? NODE_LABELS[selectedNode] : null;
  const symptom = selectedNode
    ? (isDefect
        ? NODE_DEFECT_SYMPTOMS[selectedNode].defect
        : NODE_DEFECT_SYMPTOMS[selectedNode].normal)
    : null;

  return (
    <View className="rounded-xl border border-slate-700 bg-slate-950 p-3 space-y-2">
      {/* Шапка осциллографа */}
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center space-x-1.5">
          <Text className="text-sky-400 text-xs">〰️</Text>
          <Text className="text-slate-300 font-bold text-[11px]">
            Акустический осциллограф ДВС
          </Text>
        </View>

        {/* Индикатор шума в дБ */}
        <View
          className={`px-2 py-0.5 rounded border ${
            !isListening
              ? 'bg-slate-900 border-slate-800'
              : isDefect
              ? 'bg-rose-950 border-rose-500/50'
              : 'bg-emerald-950 border-emerald-500/50'
          }`}
        >
          <Text
            className={`font-mono font-bold text-[9px] ${
              !isListening
                ? 'text-slate-400'
                : isDefect
                ? 'text-rose-300'
                : 'text-emerald-300'
            }`}
          >
            {!isListening
              ? 'ОЖИДАНИЕ ЩУПА'
              : isDefect
              ? `ШУМ: ${isRevving ? '104' : '88'} дБ (АНОМАЛИЯ ⚠️)`
              : `ШУМ: ${isRevving ? '66' : '48'} дБ (НОРМА ✓)`}
          </Text>
        </View>
      </View>

      {/* Экран осциллографа на Skia */}
      <View
        className="relative rounded-xl overflow-hidden border border-emerald-500/30 bg-[#040d07] justify-center items-center"
        style={{ width: '100%', height }}
      >
        <Canvas style={{ width: '100%', height }}>
          {/* Сетка ЭЛТ-прибора */}
          <Group>
            <Rect x={0} y={0} width={width * 2} height={height} color="#040d07" />
            {gridLines.map((l: GridLine, idx: number) => (
              <Line
                key={`grid_${idx}`}
                p1={vec(l.p1.x, l.p1.y)}
                p2={vec(l.p2.x, l.p2.y)}
                color="#082814"
                strokeWidth={1}
              />
            ))}
          </Group>

          {/* Волна акустического сигнала */}
          <Path
            path={wavePath}
            color={!isListening ? '#1e3a29' : isDefect ? '#ff1744' : '#00ff66'}
            style="stroke"
            strokeWidth={!isListening ? 1.5 : isDefect ? 2.5 : 2.0}
            strokeCap="round"
            strokeJoin="round"
          />
        </Canvas>

        {/* Телеметрия осциллографа поверх экрана */}
        <View
          pointerEvents="none"
          className="absolute top-1.5 left-2 right-2 flex-row justify-between items-center"
        >
          <Text className="text-[9px] font-mono font-bold text-emerald-400/80 tracking-wider">
            CH-1 • 50mV/DIV • {isRevving ? '2500 RPM' : '820 RPM'}
          </Text>

          {activeNodeLabel && (
            <Text className="text-[8px] font-mono font-bold text-sky-400 bg-black/60 px-1.5 py-0.5 rounded">
              {activeNodeLabel}
            </Text>
          )}
        </View>
      </View>

      {/* Симптом и диагностическая сводка */}
      {symptom && (
        <View
          className={`p-2 rounded-lg border ${
            isDefect
              ? 'bg-rose-950/40 border-rose-800/60'
              : 'bg-emerald-950/40 border-emerald-800/60'
          }`}
        >
          <Text
            className={`text-[10px] font-medium leading-tight ${
              isDefect ? 'text-rose-300' : 'text-emerald-300'
            }`}
          >
            {isDefect ? '⚠️ ' : '✓ '}
            {symptom}
          </Text>
        </View>
      )}
    </View>
  );
};
