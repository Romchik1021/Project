import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { FreelanceOrder, FreelanceZoneInspection } from '../types/game';
import { useShallow } from 'zustand/react/shallow';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { useFreelanceStore, FreelanceState } from '../store/useFreelanceStore';
import { useBankStore } from '../store/useBankStore';
import { PaintGaugeModal } from '../components/diagnostic/PaintGaugeModal';
import { soundService } from '../services/sound';
import { tryAcquireActionLock } from '../utils/actionLock';

export interface FreelanceScreenProps {
  onBack: () => void;
}

export const FreelanceScreen: React.FC<FreelanceScreenProps> = ({ onBack }) => {
  const [selectedOrder, setSelectedOrder] = useState<FreelanceOrder | null>(null);
  const [activeZoneKey, setActiveZoneKey] = useState<string | null>(null);
  const [activeZoneName, setActiveZoneName] = useState<string>('');
  const [actualThickness, setActualThickness] = useState<number>(120);
  const [isGaugeModalVisible, setIsGaugeModalVisible] = useState<boolean>(false);

  // Состояния интерактивного сканирования ЭБУ и реестров
  const [isScanningEcu, setIsScanningEcu] = useState<boolean>(false);
  const [isCheckingLegal, setIsCheckingLegal] = useState<boolean>(false);
  const scanTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const legalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Очистка таймеров при размонтировании экрана
  useEffect(() => {
    return () => {
      if (scanTimerRef.current) {
        clearTimeout(scanTimerRef.current);
        scanTimerRef.current = null;
      }
      if (legalTimerRef.current) {
        clearTimeout(legalTimerRef.current);
        legalTimerRef.current = null;
      }
    };
  }, []);

  const {
    cash,
    equipment,
    currentCity,
    day,
    hour,
    minute,
    addCash,
    addXP,
    updateRep,
    incrementFreelanceCompleted,
    checkAchievements,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      cash: state.cash,
      equipment: state.equipment,
      currentCity: state.currentCity,
      day: state.day,
      hour: state.hour,
      minute: state.minute,
      addCash: state.addCash,
      addXP: state.addXP,
      updateRep: state.updateRep,
      incrementFreelanceCompleted: state.incrementFreelanceCompleted,
      checkAchievements: state.checkAchievements,
    }))
  );

  const {
    freelanceOrders,
    freelanceZoneMeasurements,
    freelanceEcuDone,
    freelanceLegalDone,
    recordZoneMeasurement,
    setEcuScanDone,
    setLegalCheckDone,
    setOrders,
  } = useFreelanceStore(
    useShallow((state: FreelanceState) => ({
      freelanceOrders: state.freelanceOrders,
      freelanceZoneMeasurements: state.freelanceZoneMeasurements,
      freelanceEcuDone: state.freelanceEcuDone,
      freelanceLegalDone: state.freelanceLegalDone,
      recordZoneMeasurement: state.recordZoneMeasurement,
      setEcuScanDone: state.setEcuScanDone,
      setLegalCheckDone: state.setLegalCheckDone,
      setOrders: state.setOrders,
    }))
  );

  const addRecord = useBankStore((state) => state.addRecord);

  // Проверка готовности отчета к отправке клиенту
  const isOrderReadyToSubmit = useMemo(() => {
    if (!selectedOrder) return false;

    const hasZones = selectedOrder.zones && selectedOrder.zones.length > 0;
    const hasEcu = selectedOrder.ecuData && selectedOrder.ecuData.length > 0;
    const hasLegal = selectedOrder.legalData && selectedOrder.legalData.length > 0;

    const zonesDone = !hasZones || Object.keys(freelanceZoneMeasurements).length >= (selectedOrder.zones?.length || 0);
    const ecuDone = !hasEcu || freelanceEcuDone;
    const legalDone = !hasLegal || freelanceLegalDone;

    return zonesDone && ecuDone && legalDone;
  }, [selectedOrder, freelanceZoneMeasurements, freelanceEcuDone, freelanceLegalDone]);

  // Выбор заказа
  const handleSelectOrder = (order: FreelanceOrder) => {
    soundService.playTap();

    // Проверка наличия оборудования
    if (order.type === 'paint' && (equipment.gaugeTier || 0) < 1) {
      Alert.alert('Нет прибора! 📏', 'Для выполнения этого заказа требуется Толщиномер ЛКП (Тир 1+). Приобретите его во вкладке «Оборудование»!');
      return;
    }

    if (order.type === 'scanner' && (equipment.obdTier || 0) < 1) {
      Alert.alert('Нет сканера! 🔌', 'Для диагностики ЭБУ требуется автосканер OBD-II (Тир 1+). Приобретите его в магазине!');
      return;
    }

    if (order.type === 'complex') {
      if ((equipment.gaugeTier || 0) < 1 || (equipment.obdTier || 0) < 1) {
        Alert.alert('Неполный комплект! 🧰', 'Для комплексного осмотра под ключ требуются И толщиномер, И автосканер OBD-II!');
        return;
      }
    }

    setSelectedOrder(order);
  };

  // Запуск замера ЛКП конкретной зоны
  const handleStartZoneProbe = (zone: FreelanceZoneInspection) => {
    soundService.playTap();
    setActiveZoneKey(zone.name);
    setActiveZoneName(zone.name);
    setActualThickness(zone.val || 120);
    setIsGaugeModalVisible(true);
  };

  // Симуляция компьютерной диагностики ЭБУ
  const handleRunEcuScan = () => {
    if (isScanningEcu || freelanceEcuDone) return;
    soundService.playTap();
    setIsScanningEcu(true);

    if (scanTimerRef.current) clearTimeout(scanTimerRef.current);
    scanTimerRef.current = setTimeout(() => {
      setIsScanningEcu(false);
      setEcuScanDone(true);
      soundService.playCash();
      Alert.alert('ЭБУ опрошен! 💻', 'Все электронные блоки автомобиля успешно прочитаны. Ошибки и параметры зафиксированы в протоколе!');
    }, 1200);
  };

  // Симуляция онлайн-проверки баз и залогов
  const handleRunLegalCheck = () => {
    if (isCheckingLegal || freelanceLegalDone) return;
    soundService.playTap();
    setIsCheckingLegal(true);

    if (legalTimerRef.current) clearTimeout(legalTimerRef.current);
    legalTimerRef.current = setTimeout(() => {
      setIsCheckingLegal(false);
      setLegalCheckDone(true);
      soundService.playCash();
      Alert.alert('Реестры проверены! 📑', 'Сведения по базам ГИБДД, ФССП, Нотариата и ЕАИСТО успешно подгружены в отчет!');
    }, 1000);
  };

  // Финальная отправка отчета клиенту
  const handleSubmitReport = () => {
    if (!tryAcquireActionLock(400, 'submit_freelance_report')) return;
    if (!selectedOrder) return;

    soundService.playCash();
    const reward = selectedOrder.price;
    const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

    addCash(reward);
    addXP(20);
    updateRep(0.05);
    incrementFreelanceCompleted();

    addRecord('income', `Гонорар за выездной осмотр: ${selectedOrder.car} (${selectedOrder.client})`, reward, 'freelance', day, time);

    // Обновляем статус заказа на completed
    const updated = freelanceOrders.map((o) =>
      o.id === selectedOrder.id ? { ...o, status: 'completed' } : o
    );
    setOrders(updated);

    checkAchievements('guild_master');

    Alert.alert(
      '🎉 Отчет отправлен!',
      `Клиент ${selectedOrder.client} принял отчет и перевел гонорар ${reward.toLocaleString()} ₽!\n\nПолучено: +20 XP, +0.05 к репутации гильдии.`
    );

    setSelectedOrder(null);
  };

  return (
    <View className="flex-1 bg-slate-950">
      {/* Шапка экрана */}
      <View className="bg-slate-900 border-b border-slate-800 px-4 pt-12 pb-3.5 shadow-lg flex-row items-center justify-between">
        <TouchableOpacity
          onPress={() => {
            if (selectedOrder) {
              setSelectedOrder(null);
            } else {
              onBack();
            }
          }}
          className="w-10 h-10 rounded-full bg-slate-800 items-center justify-center active:scale-95"
        >
          <Text className="text-white text-base font-bold">←</Text>
        </TouchableOpacity>

        <View className="items-center">
          <Text className="text-white font-black text-lg">
            {selectedOrder ? '📋 Протокол осмотра' : '🔍 Биржа Выездов'}
          </Text>
          <Text className="text-xs text-slate-400">
            {selectedOrder ? selectedOrder.car : `Заказы в г. ${currentCity}`}
          </Text>
        </View>

        <View className="px-3 py-1 bg-emerald-950/80 border border-emerald-500/40 rounded-full">
          <Text className="text-emerald-300 font-bold font-mono text-xs">
            {cash.toLocaleString()} ₽
          </Text>
        </View>
      </View>

      {!selectedOrder ? (
        /* Список активных заявок */
        <ScrollView className="flex-1 p-4 space-y-3.5" contentContainerStyle={{ paddingBottom: 50 }}>
          <View className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-3 flex-row items-center space-x-2.5">
            <Text className="text-xl">💼</Text>
            <Text className="text-slate-300 text-xs flex-1 leading-relaxed">
              Выполняйте выездные осмотры для частных клиентов в городе. Проверяйте ЛКП, считывайте ЭБУ и получайте чистый доход!
            </Text>
          </View>

          {freelanceOrders.length === 0 ? (
            <View className="py-20 items-center justify-center space-y-2">
              <Text className="text-4xl">📭</Text>
              <Text className="text-white font-bold text-base">Заявок пока нет</Text>
              <Text className="text-slate-400 text-xs">Новые клиенты появятся с наступлением следующего дня.</Text>
            </View>
          ) : (
            freelanceOrders.map((order) => {
              const isCompleted = order.status === 'completed';

              return (
                <TouchableOpacity
                  key={order.id}
                  disabled={isCompleted}
                  onPress={() => handleSelectOrder(order)}
                  className={`bg-slate-900 border rounded-3xl p-4 shadow-xl space-y-3 ${
                    isCompleted ? 'border-emerald-500/40 opacity-50' : 'border-slate-800 active:scale-[0.99]'
                  }`}
                >
                  <View className="flex-row justify-between items-start">
                    <View className="flex-row items-center space-x-3">
                      <View className="w-12 h-12 rounded-2xl bg-slate-950 items-center justify-center border border-slate-800">
                        <Text className="text-2xl">{order.icon}</Text>
                      </View>
                      <View>
                        <Text className="text-white font-black text-sm">{order.title}</Text>
                        <Text className="text-emerald-400 font-bold text-xs">{order.car}</Text>
                      </View>
                    </View>

                    <View className="items-end">
                      <Text className="text-emerald-400 font-mono font-black text-base">
                        +{order.price.toLocaleString()} ₽
                      </Text>
                      <Text className="text-[10px] text-slate-400">{order.phone}</Text>
                    </View>
                  </View>

                  <Text className="text-slate-300 text-xs leading-relaxed">{order.desc}</Text>

                  <View className="flex-row justify-between items-center pt-2 border-t border-slate-800">
                    <View className="flex-row items-center space-x-1.5">
                      <Text className="text-slate-500 text-xs">🧰</Text>
                      <Text className="text-slate-400 text-[11px] font-medium">{order.toolReq}</Text>
                    </View>

                    {isCompleted ? (
                      <View className="px-2.5 py-0.5 bg-emerald-950 border border-emerald-500/50 rounded-lg">
                        <Text className="text-emerald-400 font-bold text-[10px]">ВЫПОЛНЕНО ✓</Text>
                      </View>
                    ) : (
                      <View className="px-3 py-1 bg-indigo-600 rounded-xl">
                        <Text className="text-white font-bold text-[11px]">Начать осмотр →</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })
          )}
        </ScrollView>
      ) : (
        /* Интерактивный протокол выбранного заказа */
        <ScrollView className="flex-1 p-4 space-y-4" contentContainerStyle={{ paddingBottom: 50 }}>
          {/* Инфо о клиенте */}
          <View className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-2">
            <View className="flex-row justify-between items-center">
              <Text className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                Заказчик: <Text className="text-white">{selectedOrder.client}</Text>
              </Text>
              <Text className="text-emerald-400 font-mono font-bold text-xs">
                Гонорар: {selectedOrder.price.toLocaleString()} ₽
              </Text>
            </View>
            <Text className="text-sm font-black text-white">{selectedOrder.car}</Text>
            <Text className="text-xs text-slate-300">{selectedOrder.desc}</Text>
          </View>

          {/* 1. Блок замера ЛКП (если есть зоны) */}
          {selectedOrder.zones && selectedOrder.zones.length > 0 && (
            <View className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-white font-black text-sm">📏 Замер толщины ЛКП</Text>
                <Text className="text-slate-400 text-xs font-mono">
                  Готово: {Object.keys(freelanceZoneMeasurements).length} / {selectedOrder.zones.length}
                </Text>
              </View>

              <View className="space-y-2">
                {selectedOrder.zones.map((zone) => {
                  const measured = freelanceZoneMeasurements[zone.name];
                  const isDone = measured !== undefined;

                  return (
                    <View
                      key={zone.name}
                      className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex-row justify-between items-center"
                    >
                      <View>
                        <Text className="text-white font-bold text-xs">{zone.name}</Text>
                        <Text className="text-[10px] text-slate-400">
                          {isDone ? `Зафиксировано: ${measured} мкм` : 'Требуется замер'}
                        </Text>
                      </View>

                      {isDone ? (
                        <View className="px-2 py-1 bg-emerald-950 border border-emerald-500/50 rounded-lg">
                          <Text className="text-emerald-400 font-bold font-mono text-xs">{measured} мкм ✓</Text>
                        </View>
                      ) : (
                        <TouchableOpacity
                          onPress={() => handleStartZoneProbe(zone)}
                          className="px-3 py-1.5 bg-sky-600 rounded-xl active:scale-95"
                        >
                          <Text className="text-white font-bold text-xs">Замерить</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* 2. Блок компьютерной диагностики ЭБУ (если есть ecuData) */}
          {selectedOrder.ecuData && selectedOrder.ecuData.length > 0 && (
            <View className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-white font-black text-sm">💻 Диагностика ЭБУ</Text>
                <Text className={`text-xs font-bold ${freelanceEcuDone ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {freelanceEcuDone ? 'Опрошено ✓' : 'Не выполнено'}
                </Text>
              </View>

              {!freelanceEcuDone ? (
                <TouchableOpacity
                  disabled={isScanningEcu}
                  onPress={handleRunEcuScan}
                  className="w-full py-3 bg-indigo-600 rounded-2xl items-center justify-center active:scale-95"
                >
                  {isScanningEcu ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text className="text-white font-black text-xs">
                      🔌 Подключить автосканер и считать блоки
                    </Text>
                  )}
                </TouchableOpacity>
              ) : (
                <View className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
                  {selectedOrder.ecuData.map((item, idx) => (
                    <View key={idx} className="flex-row justify-between items-center py-1 border-b border-slate-900">
                      <View>
                        <Text className="text-slate-200 text-xs font-bold">{item.unit}</Text>
                        <Text className="text-[10px] text-slate-400">{item.desc}</Text>
                      </View>
                      <Text className={`text-xs font-mono font-bold ${item.status === 'ok' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {item.code}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* 3. Блок проверки реестров и залогов (если есть legalData) */}
          {selectedOrder.legalData && selectedOrder.legalData.length > 0 && (
            <View className="bg-slate-900 border border-slate-800 rounded-3xl p-4 space-y-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-white font-black text-sm">📑 Юридическая проверка</Text>
                <Text className={`text-xs font-bold ${freelanceLegalDone ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {freelanceLegalDone ? 'Проверено ✓' : 'Не выполнено'}
                </Text>
              </View>

              {!freelanceLegalDone ? (
                <TouchableOpacity
                  disabled={isCheckingLegal}
                  onPress={handleRunLegalCheck}
                  className="w-full py-3 bg-sky-600 rounded-2xl items-center justify-center active:scale-95"
                >
                  {isCheckingLegal ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text className="text-white font-black text-xs">
                      🔍 Запросить реестры ГИБДД, ФССП и Нотариата
                    </Text>
                  )}
                </TouchableOpacity>
              ) : (
                <View className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2">
                  {selectedOrder.legalData.map((item, idx) => (
                    <View key={idx} className="flex-row justify-between items-center py-1 border-b border-slate-900">
                      <Text className="text-slate-200 text-xs font-bold">{item.title}</Text>
                      <Text className={`text-xs font-bold ${item.status === 'ok' ? 'text-emerald-400' : 'text-rose-400'}`}>
                        {item.val}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {/* Кнопка сдачи отчета */}
          <TouchableOpacity
            disabled={!isOrderReadyToSubmit}
            onPress={handleSubmitReport}
            className={`w-full py-3.5 rounded-2xl items-center justify-center shadow-lg active:scale-95 ${
              isOrderReadyToSubmit ? 'bg-emerald-600' : 'bg-slate-800 opacity-40'
            }`}
          >
            <Text className="text-white font-black text-sm">
              {isOrderReadyToSubmit
                ? `Отправить отчет и забрать ${selectedOrder.price.toLocaleString()} ₽`
                : 'Выполните все пункты протокола'}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* Модалка толщиномера для замера зоны */}
      {isGaugeModalVisible && (
        <PaintGaugeModal
          visible={isGaugeModalVisible}
          zoneKey={activeZoneKey || 'hood'}
          zoneName={activeZoneName || 'Капот'}
          actualThickness={actualThickness}
          isKorshun={equipment.gaugeTier >= 2}
          onComplete={(res) => {
            if (activeZoneKey) {
              recordZoneMeasurement(activeZoneKey, res.measuredVal);
            }
            setIsGaugeModalVisible(false);
          }}
          onClose={() => setIsGaugeModalVisible(false)}
        />
      )}
    </View>
  );
};
