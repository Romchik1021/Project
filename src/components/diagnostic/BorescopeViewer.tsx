import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Slider,
  ScrollView,
} from 'react-native';
import {
  Canvas,
  Rect,
  Circle,
  Line,
  Group,
  LinearGradient,
  RadialGradient,
  vec,
  Skia,
  Path,
} from '@shopify/react-native-skia';
import * as Haptics from 'expo-haptics';

export type BorescopeViewMode = 'wall' | 'piston' | 'valves';

export interface BorescopePhoto {
  id: string;
  cylinder: number;
  view: BorescopeViewMode;
  angleDeg: number;
  hasScoring: boolean;
  defectType?: string | null;
  timestamp: string;
}

export interface BorescopeViewerProps {
  cylinder?: number; // Номер цилиндра (1..4/6/8)
  hasScoring?: boolean; // Есть ли задир в этом цилиндре
  valveDefect?: 'burnt_valve' | 'carbon_deposit' | null; // Неисправность клапанов
  carbon?: number; // Уровень нагара (1..5)
  unlocked?: boolean; // Разблокирован ли эндоскоп (уровень 3 + прибор)
  photos?: BorescopePhoto[];
  onCapture?: (isDefect: boolean, photo: BorescopePhoto, defectType?: string | null) => void;
  onPhotosChange?: (photos: BorescopePhoto[]) => void;
}

const CANVAS_SIZE = 300;
const CENTER = CANVAS_SIZE / 2;

export const BorescopeViewer: React.FC<BorescopeViewerProps> = ({
  cylinder = 1,
  hasScoring = false,
  valveDefect = null,
  carbon = 2,
  unlocked = true,
  photos = [],
  onCapture,
  onPhotosChange,
}) => {
  const [view, setView] = useState<BorescopeViewMode>('wall');
  const [rotation, setRotation] = useState<number>(0); // Угол камеры в радианах
  const [autoRotate, setAutoRotate] = useState<boolean>(false);
  const [brightness, setBrightness] = useState<number>(85); // Яркость LED (10-100%)

  const autoRotateRef = useRef<boolean>(autoRotate);
  autoRotateRef.current = autoRotate;

  // Автоповорот 360°
  useEffect(() => {
    if (!autoRotate || !unlocked) return;

    let animFrame: number;
    const loop = () => {
      setRotation(prev => (prev + 0.025) % (Math.PI * 2));
      animFrame = requestAnimationFrame(loop);
    };

    animFrame = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animFrame);
  }, [autoRotate, unlocked]);

  // Угол расположения задира в цилиндре (псевдодетерминированный для каждого цилиндра)
  const scoringAngle = useMemo(() => {
    return ((cylinder * 95 + 40) % 360) * (Math.PI / 180);
  }, [cylinder]);

  // Разница текущего угла камеры и угла дефекта (-PI..PI)
  const angleDiff = useMemo(() => {
    return Math.atan2(
      Math.sin(rotation - scoringAngle),
      Math.cos(rotation - scoringAngle)
    );
  }, [rotation, scoringAngle]);

  // Угол расположения дефекта клапана
  const valveDefectAngle = useMemo(() => {
    return ((cylinder * 85 + 45) % 360) * (Math.PI / 180);
  }, [cylinder]);

  const valveAngleDiff = useMemo(() => {
    return Math.atan2(
      Math.sin(rotation - valveDefectAngle),
      Math.cos(rotation - valveDefectAngle)
    );
  }, [rotation, valveDefectAngle]);

  const focusDist = Math.abs(angleDiff);
  const isScoringDetected = hasScoring && view === 'wall' && focusDist < 0.28;
  const isValveDefectDetected = Boolean(valveDefect) && view === 'valves' && Math.abs(valveAngleDiff) < 0.32;
  const isDefectDetected = isScoringDetected || isValveDefectDetected;
  const currentDefectType = isValveDefectDetected ? valveDefect : isScoringDetected ? 'cylinder_scoring' : null;

  const rotationDeg = Math.round((((rotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) * (180 / Math.PI));
  const light = brightness / 100;

  // Вибрация при фиксации дефекта
  const wasDetectedRef = useRef<boolean>(false);
  useEffect(() => {
    if (isDefectDetected && !wasDetectedRef.current) {
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      } catch {}
      wasDetectedRef.current = true;
    } else if (!isDefectDetected) {
      wasDetectedRef.current = false;
    }
  }, [isDefectDetected]);

  // Расчет сетки хона (заводской хон гильзы со смещением от угла)
  const honingLines = useMemo(() => {
    const lines: Array<{ x1: number; y1: number; x2: number; y2: number }> = [];
    const scrollX = ((rotation * 120) % 34) - 34;
    for (let x = scrollX - CANVAS_SIZE; x < CANVAS_SIZE * 2; x += 18) {
      lines.push({ x1: x, y1: 0, x2: x + CANVAS_SIZE, y2: CANVAS_SIZE });
      lines.push({ x1: x, y1: CANVAS_SIZE, x2: x + CANVAS_SIZE, y2: 0 });
    }
    return lines;
  }, [rotation]);

  // Расчет задиров при приближении к углу дефекта
  const scoringMarks = useMemo(() => {
    if (!hasScoring || view !== 'wall') return null;

    const scoringX = CENTER - angleDiff * 280;
    if (scoringX < -70 || scoringX > CANVAS_SIZE + 70) return null;

    const intensity = Math.max(0.25, 1 - focusDist * 2);
    const marks: Array<{
      x: number;
      xEnd: number;
      shadowX: number;
      shadowXEnd: number;
      highlightX: number;
      color: string;
      shadowColor: string;
      highlightColor: string;
    }> = [];

    for (let mark = -3; mark <= 3; mark += 1) {
      const x = scoringX + mark * 12 + Math.sin(mark * 1.8) * 3;
      const xEnd = x + (mark % 2 === 0 ? 2 : -1);

      marks.push({
        x,
        xEnd,
        shadowX: x - 1.5,
        shadowXEnd: x - 1,
        highlightX: x + 1,
        color: focusDist < 0.28
          ? `rgba(244, 63, 94, ${0.95 * light * intensity})`
          : `rgba(239, 68, 68, ${0.7 * light * intensity})`,
        shadowColor: `rgba(10, 8, 8, ${0.92 * light})`,
        highlightColor: `rgba(255, 255, 255, ${0.45 * light * intensity})`,
      });
    }

    return { scoringX, marks };
  }, [hasScoring, view, angleDiff, focusDist, light]);

  // Точки нагара на поршне
  const carbonSpots = useMemo(() => {
    const spots: Array<{ cx: number; cy: number; r: number }> = [];
    const total = carbon * 12;
    for (let i = 0; i < total; i++) {
      const angle = i * 2.4;
      const dist = 18 + ((i * 29) % 100);
      spots.push({
        cx: CENTER + Math.cos(angle) * dist,
        cy: CENTER + Math.sin(angle) * dist,
        r: 5 + (i % 11),
      });
    }
    return spots;
  }, [carbon]);

  // Обработчик съемки фото
  const handleCapture = useCallback(() => {
    if (!unlocked || photos.length >= 12) return;

    const newPhoto: BorescopePhoto = {
      id: `photo_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      cylinder,
      view,
      angleDeg: rotationDeg,
      hasScoring: isDefectDetected,
      defectType: currentDefectType,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}

    const updated = [...photos, newPhoto];
    onPhotosChange?.(updated);
    onCapture?.(isDefectDetected, newPhoto, currentDefectType);
  }, [
    unlocked,
    photos,
    cylinder,
    view,
    rotationDeg,
    isDefectDetected,
    currentDefectType,
    onPhotosChange,
    onCapture,
  ]);

  return (
    <View className="space-y-3 bg-slate-900 border border-slate-800 p-3.5 rounded-2xl">
      {/* Шапка прибора */}
      <View className="flex-row justify-between items-center">
        <View className="flex-row items-center space-x-1.5">
          <Text className="text-cyan-400 font-bold text-xs uppercase tracking-wider">
            🔬 ЭНДОСКОПИЯ ЦПГ
          </Text>
          <Text className="text-[10px] font-mono bg-cyan-950 text-cyan-300 px-1.5 py-0.5 rounded border border-cyan-800">
            ЦИЛ. #{cylinder}
          </Text>
        </View>

        <Text className="text-[10px] font-mono text-slate-400">
          Снимки: <Text className="font-bold text-white">{photos.length}/12</Text>
        </Text>
      </View>

      {/* Переключатель ракурсов камеры */}
      <View className="flex-row space-x-2 bg-slate-950 p-1 rounded-xl border border-slate-800">
        <TouchableOpacity
          onPress={() => setView('wall')}
          className={`flex-1 py-1.5 rounded-lg items-center ${
            view === 'wall' ? 'bg-cyan-600' : 'bg-transparent'
          }`}
        >
          <Text
            className={`text-[10px] font-bold ${
              view === 'wall' ? 'text-white' : 'text-slate-400'
            }`}
          >
            Стенка 90°
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setView('piston')}
          className={`flex-1 py-1.5 rounded-lg items-center ${
            view === 'piston' ? 'bg-cyan-600' : 'bg-transparent'
          }`}
        >
          <Text
            className={`text-[10px] font-bold ${
              view === 'piston' ? 'text-white' : 'text-slate-400'
            }`}
          >
            Поршень
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setView('valves')}
          className={`flex-1 py-1.5 rounded-lg items-center ${
            view === 'valves' ? 'bg-cyan-600' : 'bg-transparent'
          }`}
        >
          <Text
            className={`text-[10px] font-bold ${
              view === 'valves' ? 'text-white' : 'text-slate-400'
            }`}
          >
            Клапаны
          </Text>
        </TouchableOpacity>
      </View>

      {/* Круглый глазок эндоскопа с отрисовкой на Skia Canvas */}
      <View className="relative w-full max-w-[300px] aspect-square mx-auto rounded-full bg-black border-4 border-slate-800 p-2 overflow-hidden shadow-2xl items-center justify-center">
        {!unlocked ? (
          <View className="w-full h-full bg-slate-950 rounded-full items-center justify-center p-4">
            <Text className="text-sm font-black text-rose-400 text-center">
              ЭНДОСКОП ЗАБЛОКИРОВАН
            </Text>
            <Text className="text-[10px] font-mono text-slate-400 mt-1 text-center">
              ТРЕБУЕТСЯ УРОВЕНЬ 3 + ПРИБОР
            </Text>
          </View>
        ) : (
          <>
            <Canvas style={{ width: CANVAS_SIZE, height: CANVAS_SIZE, borderRadius: CANVAS_SIZE / 2 }}>
              {/* РАКУРС 1: Стенка цилиндра (хон и задиры) */}
              {view === 'wall' && (
                <Group>
                  {/* Фоновый металлический градиент цилиндра */}
                  <Rect x={0} y={0} width={CANVAS_SIZE} height={CANVAS_SIZE}>
                    <LinearGradient
                      start={vec(0, 0)}
                      end={vec(CANVAS_SIZE, 0)}
                      colors={['#05080d', '#465a70', '#05080d']}
                    />
                  </Rect>

                  {/* Заводская сетка хонингования */}
                  {honingLines.map((l, idx) => (
                    <Line
                      key={`hone_${idx}`}
                      p1={vec(l.x1, l.y1)}
                      p2={vec(l.x2, l.y2)}
                      color={`rgba(190, 215, 230, ${0.24 * light})`}
                      strokeWidth={1.2}
                    />
                  ))}

                  {/* Отрисовка задиров при совпадении угла */}
                  {scoringMarks && (
                    <Group>
                      {scoringMarks.marks.map((m, idx) => (
                        <Group key={`sc_${idx}`}>
                          {/* Теневая кромка */}
                          <Line
                            p1={vec(m.shadowX, 10)}
                            p2={vec(m.shadowXEnd, CANVAS_SIZE - 10)}
                            color={m.shadowColor}
                            strokeWidth={4.5}
                          />
                          {/* Металлический надрыв / аварийный красный */}
                          <Line
                            p1={vec(m.x, 10)}
                            p2={vec(m.xEnd, CANVAS_SIZE - 10)}
                            color={m.color}
                            strokeWidth={2.5}
                          />
                          {/* Блик содранного металла */}
                          <Line
                            p1={vec(m.highlightX, 15)}
                            p2={vec(m.highlightX, CANVAS_SIZE - 15)}
                            color={m.highlightColor}
                            strokeWidth={1.2}
                          />
                        </Group>
                      ))}

                      {/* Прямоугольник фиксации критического дефекта */}
                      {focusDist < 0.28 && (
                        <Rect
                          x={scoringMarks.scoringX - 35}
                          y={CENTER - 65}
                          width={70}
                          height={130}
                          color="rgba(244, 63, 94, 0.85)"
                          style="stroke"
                          strokeWidth={1.5}
                        />
                      )}
                    </Group>
                  )}
                </Group>
              )}

              {/* РАКУРС 2: Поршень с нагаром и выборками под клапаны */}
              {view === 'piston' && (
                <Group
                  origin={vec(CENTER, CENTER)}
                  transform={[{ rotate: rotation }]}
                >
                  {/* Тело поршня */}
                  <Circle cx={CENTER} cy={CENTER} r={145}>
                    <RadialGradient
                      c={vec(CENTER, CENTER)}
                      r={145}
                      colors={['#64748b', '#1e293b', '#030712']}
                    />
                  </Circle>

                  {/* Выемки под клапаны */}
                  <Circle cx={CENTER - 52} cy={CENTER - 35} r={30} color="#0b111c" />
                  <Circle cx={CENTER + 52} cy={CENTER - 35} r={30} color="#0b111c" />

                  {/* Нагар на донышке поршня */}
                  {carbonSpots.map((spot, idx) => (
                    <Circle
                      key={`carb_${idx}`}
                      cx={spot.cx}
                      cy={spot.cy}
                      r={spot.r}
                      color={carbon >= 3 ? 'rgba(10, 8, 6, 0.9)' : 'rgba(45, 38, 30, 0.65)'}
                    />
                  ))}
                </Group>
              )}

              {/* РАКУРС 3: Клапаны (впускной и выпускной) */}
              {view === 'valves' && (
                <Group
                  origin={vec(CENTER, CENTER)}
                  transform={[{ rotate: rotation }]}
                >
                  <Rect x={0} y={0} width={CANVAS_SIZE} height={CANVAS_SIZE} color="#0b111c" />

                  {/* Впускной клапан (больший) */}
                  <Circle cx={CENTER - 65} cy={CENTER} r={55} color="#475569" />
                  <Circle
                    cx={CENTER - 65}
                    cy={CENTER}
                    r={55}
                    color="#94a3b8"
                    style="stroke"
                    strokeWidth={4}
                  />

                  {/* Выпускной клапан (меньший) */}
                  <Circle cx={CENTER + 65} cy={CENTER} r={48} color="#1f2937" />
                  <Circle
                    cx={CENTER + 65}
                    cy={CENTER}
                    r={48}
                    color="#94a3b8"
                    style="stroke"
                    strokeWidth={4}
                  />

                  {/* Визуализация дефекта клапана */}
                  {valveDefect === 'burnt_valve' && (
                    <Group>
                      {/* Прогар кромки тарелки клапана */}
                      <Circle cx={CENTER + 65 + 32} cy={CENTER - 18} r={16} color="#0a0808" />
                      <Circle
                        cx={CENTER + 65 + 32}
                        cy={CENTER - 18}
                        r={18}
                        color="rgba(239, 68, 68, 0.85)"
                        style="stroke"
                        strokeWidth={2.5}
                      />
                    </Group>
                  )}

                  {valveDefect === 'carbon_deposit' && (
                    <Group>
                      {/* Масляный нагар на клапане */}
                      {[0, 1, 2, 3, 4, 5, 6, 7].map(i => (
                        <Circle
                          key={`vd_${i}`}
                          cx={CENTER + 65 + Math.cos(i * 1.8) * (12 + (i % 3) * 8)}
                          cy={CENTER + Math.sin(i * 1.8) * (12 + (i % 3) * 8)}
                          r={4 + (i % 4)}
                          color="rgba(15, 12, 10, 0.92)"
                        />
                      ))}
                    </Group>
                  )}

                  {/* Электрод свечи зажигания */}
                  <Rect
                    x={CENTER - 6}
                    y={CENTER - 85}
                    width={12}
                    height={28}
                    color="#e2e8f0"
                  />
                </Group>
              )}

              {/* Виньетка объектива (затемнение по краям линзы) */}
              <Rect x={0} y={0} width={CANVAS_SIZE} height={CANVAS_SIZE}>
                <RadialGradient
                  c={vec(CENTER, CENTER)}
                  r={CANVAS_SIZE / 2}
                  colors={[
                    `rgba(255,255,255,${0.15 * light})`,
                    'rgba(0,0,0,0)',
                    `rgba(0,0,0,${1 - 0.45 * light})`,
                  ]}
                />
              </Rect>
            </Canvas>

            {/* HUD прицел и телеметрия камеры */}
            <View
              pointerEvents="none"
              className="absolute inset-0 rounded-full items-center justify-center"
            >
              <View
                className={`w-16 h-16 rounded-full border items-center justify-center ${
                  isDefectDetected
                    ? 'border-rose-500 scale-110 shadow-lg shadow-rose-500/50'
                    : 'border-cyan-400/30'
                }`}
              >
                <View
                  className={`w-2 h-2 rounded-full ${
                    isDefectDetected ? 'bg-rose-500' : 'bg-cyan-400/70'
                  }`}
                />
              </View>

              <Text className="absolute top-6 text-[9px] font-mono text-cyan-300 bg-black/60 px-2 py-0.5 rounded">
                CAM 1080p • #{cylinder}
              </Text>

              <Text className="absolute bottom-5 text-[9px] font-mono text-emerald-300 bg-black/75 px-3 py-1 rounded-full">
                РАКУРС: {view === 'wall' ? 'СТЕНКА 90°' : view === 'piston' ? 'ПОРШЕНЬ' : 'КЛАПАНЫ'} • LED {brightness}%
              </Text>
            </View>
          </>
        )}
      </View>

      {/* Сигнал тревоги: найден задир гильзы */}
      {isScoringDetected && (
        <View className="bg-rose-950/90 border border-rose-500/80 px-3 py-2 rounded-xl flex-row items-center justify-center space-x-2 shadow-lg">
          <Text className="text-rose-400 text-sm">⚠️</Text>
          <Text className="text-rose-200 font-bold text-xs ml-1">
            ОБНАРУЖЕН ЗАДИР ГИЛЬЗЫ (Цил. #{cylinder})!
          </Text>
        </View>
      )}

      {/* Сигнал тревоги: дефект клапана */}
      {isValveDefectDetected && (
        <View className="bg-rose-950/90 border border-rose-500/80 px-3 py-2 rounded-xl flex-row items-center justify-center space-x-2 shadow-lg">
          <Text className="text-rose-400 text-sm">⚠️</Text>
          <Text className="text-rose-200 font-bold text-xs ml-1">
            {valveDefect === 'burnt_valve' ? 'ОБНАРУЖЕН ПРОГАР КЛАПАНА' : 'ОБНАРУЖЕН НАГАР И МАСЛО НА КЛАПАНЕ'} (Цил. #{cylinder})!
          </Text>
        </View>
      )}

      {/* Управление поворотом и фотофиксацией */}
      <View className="flex-row space-x-2">
        <TouchableOpacity
          onPress={() => setAutoRotate(!autoRotate)}
          disabled={!unlocked}
          className={`flex-1 py-2.5 rounded-xl border items-center justify-center ${
            autoRotate
              ? 'bg-cyan-700 border-cyan-400'
              : 'bg-slate-800 border-slate-700'
          } ${!unlocked ? 'opacity-40' : ''}`}
        >
          <Text className="text-xs font-bold text-white">
            {autoRotate ? '⏸ Остановить 360°' : '🔄 360° обзор'}
          </Text>
        </TouchableOpacity>

        {isDefectDetected ? (
          <TouchableOpacity
            onPress={handleCapture}
            disabled={!unlocked || photos.length >= 12}
            className={`flex-1 py-2.5 px-2 rounded-xl border border-rose-500 bg-rose-900 items-center justify-center shadow-lg shadow-rose-950/50 ${
              !unlocked || photos.length >= 12 ? 'opacity-40' : ''
            }`}
          >
            <Text className="text-xs font-black text-rose-200">
              📸 Фото в протокол!
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            onPress={handleCapture}
            disabled={!unlocked || photos.length >= 12}
            className={`flex-1 py-2.5 rounded-xl border border-emerald-500/50 bg-emerald-950 items-center justify-center ${
              !unlocked || photos.length >= 12 ? 'opacity-40' : ''
            }`}
          >
            <Text className="text-xs font-bold text-emerald-300">
              📷 Фото {photos.length}/12
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Ползунки угла обзора и яркости подсветки */}
      <View className="space-y-2 pt-1">
        <View className="flex-row justify-between items-center">
          <Text className="text-[10px] text-slate-400">
            Угол обзора 360°: <Text className="text-cyan-400 font-mono font-bold">{rotationDeg}°</Text>
          </Text>
          <View className="flex-row space-x-1">
            {[0, 90, 180, 270].map(deg => (
              <TouchableOpacity
                key={deg}
                onPress={() => setRotation((deg * Math.PI) / 180)}
                disabled={!unlocked}
                className="px-2 py-0.5 bg-slate-800 rounded border border-slate-700"
              >
                <Text className="text-[9px] font-mono text-slate-300">{deg}°</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View className="flex-row justify-between items-center">
          <Text className="text-[10px] text-slate-400">
            Яркость LED: <Text className="text-emerald-400 font-mono font-bold">{brightness}%</Text>
          </Text>
          <View className="flex-row space-x-1">
            {[25, 50, 75, 100].map(val => (
              <TouchableOpacity
                key={val}
                onPress={() => setBrightness(val)}
                disabled={!unlocked}
                className={`px-2 py-0.5 rounded border ${
                  brightness === val
                    ? 'bg-emerald-900 border-emerald-500'
                    : 'bg-slate-800 border-slate-700'
                }`}
              >
                <Text
                  className={`text-[9px] font-mono ${
                    brightness === val ? 'text-emerald-300 font-bold' : 'text-slate-400'
                  }`}
                >
                  {val}%
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>

      {/* Галерея сделанных снимков для протокола (до 12 фото) */}
      {photos.length > 0 && (
        <View className="pt-2 border-t border-slate-800 space-y-1.5">
          <Text className="text-[10px] font-bold text-slate-400">
            ФОТОФИКСАЦИЯ ДЕФЕКТОВ ({photos.length}/12):
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row space-x-2">
            {photos.map((p, idx) => (
              <View
                key={p.id}
                className={`p-1.5 rounded-lg border items-center min-w-[58px] mr-2 ${
                  p.hasScoring
                    ? 'bg-rose-950/80 border-rose-500/60'
                    : 'bg-slate-950 border-slate-800'
                }`}
              >
                <Text className="text-xs">
                  {p.hasScoring ? (p.defectType === 'burnt_valve' ? '🔥' : p.defectType === 'carbon_deposit' ? '🛢️' : '🚨') : p.view === 'wall' ? '🧱' : p.view === 'piston' ? '🔘' : '⚙️'}
                </Text>
                <Text
                  className={`text-[8px] font-mono mt-0.5 ${
                    p.hasScoring ? 'text-rose-300 font-bold' : 'text-slate-300'
                  }`}
                >
                  #{p.cylinder} • {p.angleDeg}°
                </Text>
                <Text className="text-[7px] text-slate-500">{p.timestamp}</Text>
              </View>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
};
