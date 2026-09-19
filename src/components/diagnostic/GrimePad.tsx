import React, { useState, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  PanResponder,
  GestureResponderEvent,
  PanResponderGestureState,
  StyleSheet,
} from 'react-native';
import {
  Canvas,
  Rect,
  Circle,
  Path,
  Group,
  Skia,
  SkPath,
} from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';

export interface GrimePadProps {
  engineNumber: string;
  isAltered?: boolean; // Имеются ли следы кустарного вмешательства/спила
  onCleaned?: () => void;
  width?: number;
  height?: number;
}

const DEFAULT_WIDTH = 320;
const DEFAULT_HEIGHT = 70;

export const GrimePad: React.FC<GrimePadProps> = ({
  engineNumber,
  isAltered = false,
  onCleaned,
  width = DEFAULT_WIDTH,
  height = DEFAULT_HEIGHT,
}) => {
  const [cleanedAll, setCleanedAll] = useState<boolean>(false);
  const [scrubPoints, setScrubPoints] = useState<Array<{ x: number; y: number }>>([]);
  const hasTriggeredCleanRef = useRef<boolean>(false);
  const touchCountRef = useRef<number>(0);

  // Генерируем фиксированные пятна застарелого нагара
  const grimeSpots = useMemo(() => {
    const spots: Array<{ cx: number; cy: number; r: number }> = [];
    for (let i = 0; i < 35; i++) {
      spots.push({
        cx: ((i * 73 + 19) % width),
        cy: ((i * 47 + 11) % height),
        r: 6 + ((i * 13) % 18),
      });
    }
    return spots;
  }, [width, height]);

  // Skia Path для слоя стирания через blendMode="clear"
  const clearPath = useMemo(() => {
    const path = Skia.Path.Make();
    scrubPoints.forEach(pt => {
      path.addCircle(pt.x, pt.y, 22);
    });
    return path;
  }, [scrubPoints]);

  const handleTouchPoint = useCallback((x: number, y: number) => {
    if (cleanedAll) return;

    touchCountRef.current += 1;
    if (touchCountRef.current % 4 === 0) {
      try {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      } catch {}
    }

    setScrubPoints(prev => {
      // Ограничиваем количество точек для оптимизации
      const next = [...prev, { x, y }];
      if (next.length > 25 && !hasTriggeredCleanRef.current) {
        hasTriggeredCleanRef.current = true;
        onCleaned?.();
      }
      return next;
    });
  }, [cleanedAll, onCleaned]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: (evt: GestureResponderEvent) => {
          const { locationX, locationY } = evt.nativeEvent;
          handleTouchPoint(locationX, locationY);
        },
        onPanResponderMove: (evt: GestureResponderEvent) => {
          const { locationX, locationY } = evt.nativeEvent;
          handleTouchPoint(locationX, locationY);
        },
        onPanResponderRelease: () => {},
      }),
    [handleTouchPoint]
  );

  const handleCleanAll = useCallback(() => {
    setCleanedAll(true);
    hasTriggeredCleanRef.current = true;
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
    onCleaned?.();
  }, [onCleaned]);

  return (
    <View className="relative rounded-2xl border border-slate-700 bg-slate-950 p-3 overflow-hidden shadow-inner space-y-2">
      {/* Заголовок площадки */}
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center space-x-1.5">
          <Text className="text-amber-400 text-xs">⚙️</Text>
          <Text className="text-slate-300 font-bold text-[11px]">
            Номерная площадка блока ДВС
          </Text>
        </View>

        <TouchableOpacity onPress={handleCleanAll} activeOpacity={0.7}>
          <Text className="text-[10px] text-sky-400 font-bold underline">
            Протереть ветошью
          </Text>
        </TouchableOpacity>
      </View>

      {/* Контейнер площадки: снизу выбитый номер, сверху холст Skia со стиранием */}
      <View
        className="relative rounded-xl bg-slate-800 border border-slate-600 overflow-hidden items-center justify-center"
        style={{ width: '100%', height }}
      >
        {/* Фоновый металлический блок со штампованным номером агрегата */}
        <View className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-700 to-slate-900 items-center justify-center px-4">
          <View className="items-center">
            <Text
              className={`font-mono text-sm font-black tracking-widest ${
                isAltered ? 'text-rose-400 underline decoration-wavy' : 'text-slate-100'
              }`}
              style={{
                textShadowColor: 'rgba(0, 0, 0, 0.95)',
                textShadowOffset: { width: 1, height: 1 },
                textShadowRadius: 3,
              }}
            >
              № ДВС: {engineNumber}
            </Text>

            {isAltered && (
              <Text className="text-[8px] font-mono text-rose-400 mt-0.5">
                [ СЛЕДЫ КУСТАРНОГО СПИЛА МЕТАЛЛА ]
              </Text>
            )}
          </View>
        </View>

        {/* Слой масляного нагара на Skia Canvas с эффектом Clear */}
        {!cleanedAll && (
          <View
            {...panResponder.panHandlers}
            className="absolute inset-0 cursor-crosshair"
          >
            <Canvas style={{ width: '100%', height }}>
              {/* Слой грязи: group layer с BlendMode.Clear для стирания пальцем */}
              <Group layer>
                {/* Плотная основа отработанного масла и копоти */}
                <Rect x={0} y={0} width={DEFAULT_WIDTH * 2} height={height} color="#171f2c" />

                {/* Пятна застарелого нагара */}
                {grimeSpots.map((spot, idx) => (
                  <Circle
                    key={`grime_${idx}`}
                    cx={spot.cx}
                    cy={spot.cy}
                    r={spot.r}
                    color="rgba(10, 14, 20, 0.82)"
                  />
                ))}

                {/* Очищенные области, стираемые жестом через BlendMode.Clear */}
                <Path path={clearPath} blendMode="clear" />
              </Group>
            </Canvas>
          </View>
        )}
      </View>

      {/* Подсказка игроку */}
      <Text className="text-[9px] text-slate-400 text-center">
        Потрите пальцем по площадке, чтобы стереть масляный нагар с маркировки
      </Text>
    </View>
  );
};
