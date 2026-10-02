import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  Alert,
} from 'react-native';
import { Car } from '../types/game';
import { useShallow } from 'zustand/react/shallow';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { useGarageStore, GarageState } from '../store/useGarageStore';
import { getMarkupAnalysis } from '../utils/engine';
import { tryAcquireActionLock } from '../utils/actionLock';
import { soundService } from '../services/sound';
import { useScandalStore } from '../store/useScandalStore';
import { DealShareModal } from './DealShareModal';

export type BuyerType = 'busy' | 'pro' | 'bargain' | 'clean' | 'young' | 'family' | 'girl' | 'reseller' | string;

export interface BuyerProfile {
  name: string;
  type: BuyerType;
  offer: number;
  patience: number;
  motive: string;
  preference: string;
  risk: string;
  greeting: string;
}

export interface IncomingCallData {
  car: Car;
  buyer: BuyerProfile;
  currentOffer: number;
  offersDeposit: boolean;
  depositAmount: number;
  logs: string[];
}

export interface BuyerCallModalProps {
  visible: boolean;
  callData: IncomingCallData | null;
  onDismiss: () => void;
  onSold: (car: Car, profit: number) => void;
  onDepositAccepted: (car: Car, amount: number) => void;
}

export const BuyerCallModal: React.FC<BuyerCallModalProps> = (props: BuyerCallModalProps) => {
  const {
    visible,
    callData,
    onDismiss,
    onSold,
    onDepositAccepted,
  } = props;

  const {
    cash,
    rep,
    day,
    level,
    perks,
    addCash,
    addXP,
    updateRep,
    incrementSoldCount,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      cash: state.cash,
      rep: state.rep,
      day: state.day,
      level: state.level,
      perks: state.perks,
      addCash: state.addCash,
      addXP: state.addXP,
      updateRep: state.updateRep,
      incrementSoldCount: state.incrementSoldCount,
    }))
  );

  const player = useMemo(
    () => ({ cash, rep, day, level, perks }),
    [cash, rep, day, level, perks]
  );

  const { removeCarFromGarage, updateGarageCar } = useGarageStore(
    useShallow((state: GarageState) => ({
      removeCarFromGarage: state.removeCarFromGarage,
      updateGarageCar: state.updateGarageCar,
    }))
  );

  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const logScrollRef = useRef<ScrollView>(null);

  const [currentOffer, setCurrentOffer] = useState<number>(callData?.currentOffer || 0);
  const [patience, setPatience] = useState<number>(callData?.buyer.patience || 4);
  const [logs, setLogs] = useState<string[]>([]);
  const [isEnded, setIsEnded] = useState<boolean>(false);

  useEffect(() => {
    logScrollRef.current?.scrollToEnd({ animated: true });
  }, [logs]);
  const [soldDealData, setSoldDealData] = useState<{
    car: Car;
    buyPrice: number;
    sellPrice: number;
    profit: number;
  } | null>(null);
  const hangupTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Очистка таймеров при размонтировании
  useEffect(() => {
    return () => {
      if (hangupTimerRef.current) {
        clearTimeout(hangupTimerRef.current);
        hangupTimerRef.current = null;
      }
    };
  }, []);

  // Синхронизация при поступлении нового звонка
  useEffect(() => {
    if (callData) {
      setIsAnswered(false);
      setIsEnded(false);
      setCurrentOffer(callData.currentOffer);
      setPatience(callData.buyer.patience);
      setLogs([
        callData.buyer.greeting,
        ...(callData.offersDeposit
          ? ['💬 «Кстати, тачка очень нравится! Готов перевести 10 000 ₽ задатка прямо сейчас на П-Банк, если придержишь до завтра!»']
          : []),
      ]);
    }
  }, [callData]);

  // Таймер автосброса звонка (28 секунд)
  useEffect(() => {
    if (!visible || isAnswered || !callData) return;

    const timer = setTimeout(() => {
      onDismiss();
    }, 28000);

    return () => clearTimeout(timer);
  }, [visible, isAnswered, callData, onDismiss]);

  if (!visible || !callData) return null;

  const { car, buyer, offersDeposit, depositAmount = 10000 } = callData;
  const askingPrice = car.customSellingPrice || car.currentValue || 100000;
  const baseCost = (car.buyPrice || Math.round(askingPrice * 0.85)) + (car.repairSpent || 0);
  const carAnalysis = getMarkupAnalysis(car, askingPrice, baseCost, player.level);
  const maxOfferCap = carAnalysis.maxAllowedRub || Math.round(askingPrice * 1.25);

  // Принятие задатка (10 000 ₽)
  const handleAcceptDeposit = () => {
    if (!tryAcquireActionLock(400, 'accept_deposit')) return;
    if (isEnded) return;

    soundService.playCash();
    addCash(depositAmount);
    updateRep(0.05);

    updateGarageCar(car.id, {
      isListed: false,
      reservedDeposit: depositAmount,
      reservedBuyer: buyer.name,
      reservedBuyerType: buyer.type,
      reservedOffer: currentOffer,
      reservedDay: player.day,
    });

    onDepositAccepted?.(car, depositAmount);
    onDismiss();
  };

  // Переговорные тактики
  const handleDialogAction = (actionType: string) => {
    if (isEnded) return;

    let newOffer = currentOffer;
    let newPatience = patience - 1;
    let reply = '';

    if (actionType === 'hold_price') {
      const hasStripped = (car as any).strippedMods && (car as any).strippedMods.length > 0;
      if (hasStripped && (buyer.type === 'young' || buyer.type === 'clean' || buyer.type === 'pro')) {
        newPatience = Math.max(0, newPatience - 1);
        if (buyer.type === 'young') {
          reply = '«Ты надо мной угораешь? Сам саб с дисками скрутил, а теперь цену держишь?! Больше не дам ни рубля!»';
        } else if (buyer.type === 'clean') {
          reply = '«Держать цену за разукомплектованный автомобиль? Это просто несерьёзно, у меня пропадает интерес.»';
        } else {
          reply = '«Факты налицо: сняли ништяки — получайте обоснованный дисконт, торговаться вверх здесь бессмысленно.»';
        }
      } else {
        const hasMods = car.mods?.hasSub || car.mods?.hasWheels || car.mods?.hasCoolPlate;
        if (buyer.type === 'young') {
          if (hasMods) {
            newOffer = Math.round(newOffer * 1.06);
            reply = `«Офигеть, тут и звук, и литьё реальное! Скорость ${car.speed || 160} км/ч валит! Поднимаю до ${newOffer.toLocaleString()} ₽!»`;
            newPatience += 1;
          } else {
            reply = '«Да я глянул, тут обычные штампы и музыка штатная... Не накидывай!»';
            newPatience -= 1;
          }
        } else if (hasMods) {
          newOffer = Math.round(newOffer * 1.03);
          reply = `«Убедили, допы действительно ценные. Подниму ставку до ${newOffer.toLocaleString()} ₽!»`;
        } else {
          reply = '«Слишком упрямитесь, комплектация самая рядовая...»';
          newPatience -= 1;
        }
      }
    } else if (actionType === 'bluff_client') {
      if (buyer.type === 'bargain' || buyer.type === 'reseller' || buyer.type === 'busy') {
        if (Math.random() < 0.65) {
          newOffer = Math.round(newOffer * 1.05);
          reply = `«Эй, подожди другого, я уже выезжаю! Накину сверху до ${newOffer.toLocaleString()} ₽, только никому не отдавай!»`;
          newPatience += 1;
        } else {
          reply = '«Знаем мы эти перекупские байки про "другой уже едет". Не надо мне цену набивать!»';
          newPatience -= 2;
        }
      } else {
        reply = '«Ну раз есть покупатель — отдавайте ему, я навязываться не стану.»';
        newPatience -= 1;
      }
    } else if (actionType === 'praise_original') {
      if (car.isOriginalServiced) {
        newOffer = Math.round(newOffer * 1.05);
        reply = `«Чеки и оригинальные запчасти — это редкость в наши дни! За такой уход готов дать ${newOffer.toLocaleString()} ₽!»`;
        newPatience += 1;
      } else if (!car.obdErrors || car.obdErrors.length === 0) {
        newOffer = Math.round(newOffer * 1.02);
        reply = `«По технике вроде чисто, убедили немного прибавить: ${newOffer.toLocaleString()} ₽.»`;
      } else {
        reply = '«В объявлении всё красиво, а на деле ещё посмотрим ваши чеки...»';
        newPatience -= 1;
      }
    } else if (actionType === 'small_discount') {
      const discount = Math.round(askingPrice * 0.04);
      newOffer = Math.max(1000, askingPrice - discount);
      reply = `«Спасибо за адекватность! Скидка в ${discount.toLocaleString()} ₽ принимается. Забираю за ${newOffer.toLocaleString()} ₽.»`;
      newPatience += 1;
    } else if (actionType === 'show_history') {
      if (car.isOriginalServiced || (car.repairSpent || 0) > 0) {
        newOffer = Math.min(maxOfferCap, Math.round(newOffer * 1.03));
        newPatience += 1;
        reply = `«Покажу клиенту историю: вижу обслуживание. Это добавляет доверия, готов поднять до ${newOffer.toLocaleString()} ₽.»`;
      } else {
        newPatience -= 1;
        reply = '«Истории обслуживания нет? Тогда закладываю диагностику и риск в цену.»';
      }
    } else if (actionType === 'offer_test_drive') {
      if (buyer.type === 'young' || buyer.type === 'clean' || buyer.type === 'family') {
        newOffer = Math.min(maxOfferCap, Math.round(newOffer * 1.02));
        newPatience += 1;
        reply = `«Прокатился — ${car.speed || 160} км/ч для неё достаточно, посторонних звуков не услышал. Готов дать ${newOffer.toLocaleString()} ₽.»`;
      } else {
        newPatience -= 1;
        reply = '«Тест-драйв потом. Сначала назовите окончательную цену и оформим без лишних процедур.»';
      }
    } else if (actionType === 'rush_close') {
      if (buyer.type === 'busy' || buyer.type === 'reseller' || buyer.type === 'bargain') {
        newOffer = Math.min(maxOfferCap, Math.round(newOffer * 1.04));
        newPatience += 1;
        reply = `«Оформляем сегодня, без повторного звонка. Поднимаю ставку до ${newOffer.toLocaleString()} ₽, если фиксируем сейчас.»`;
      } else {
        newPatience -= 1;
        reply = '«Давить не нужно. Я хочу спокойно проверить автомобиль и документы.»';
      }
    }

    newOffer = Math.min(newOffer, maxOfferCap);

    if (newPatience <= 0) {
      setIsEnded(true);
      setPatience(0);
      setLogs((prev: string[]) => [...prev, reply, '❌ Покупатель потерял терпение и повесил трубку!']);
      if (hangupTimerRef.current) clearTimeout(hangupTimerRef.current);
      hangupTimerRef.current = setTimeout(() => onDismiss(), 2200);
      return;
    }

    setCurrentOffer(newOffer);
    setPatience(newPatience);
    setLogs((prev: string[]) => [...prev, reply]);
  };

  // Финальная продажа авто покупателю
  const handleFinalSell = () => {
    if (!tryAcquireActionLock(400, 'sell_car_final')) return;
    if (isEnded) return;

    // Проверка на обманки (заклеенный чек, сброс ELM, запрет)
    const isDeceptive = car.mods?.checkTaped || car.mods?.elmCleared || car.hidden?.hasLegalBan;
    if (isDeceptive) {
      let isUncovered = false;
      let checkName = '';

      if (buyer.type === 'pro') {
        isUncovered = true; // 100%
        checkName = 'Автоподборщик вскрыл обманку приборки / памяти ЭБУ!';
      } else if (buyer.type === 'reseller' && Math.random() < 0.90) { // 90%
        isUncovered = true;
        checkName = 'Опытный перекуп спалил сброс ошибок/изоленту: "Коллегу вздумал надуть?!"';
      } else if (buyer.type === 'clean' && Math.random() < 0.60) {
        isUncovered = true;
        checkName = 'Ценитель подключил сканер и нашёл замаскированную неисправность: "Я искал честную машину!"';
      }

      if (isUncovered) {
        soundService.playBuzzer?.();
        const basePen = buyer.type === 'pro' ? 0.8 : (buyer.type === 'reseller' ? 0.6 : 0.45);
        const penalty = Math.max(0.1, basePen - ((player.perks as any)?.shield || 0) * 0.12);
        updateRep(-penalty);
        Alert.alert('❌ ОБМАН ВСКРЫТ!', `${checkName}\nСделка сорвана! Репутация: -${penalty.toFixed(1)}`);
        onDismiss();
        return;
      }
    }

    soundService.playCash();

    // Проверка на отложенный скандал для простодушных покупателей
    const problemType = car.hidden?.hasLegalBan
      ? 'legal_ban'
      : (car.hidden?.vinCut || car.hidden?.towerVinAltered || car.hidden?.isCut)
      ? 'vin_cut'
      : car.mods?.checkTaped
      ? 'check_taped'
      : car.mods?.elmCleared
      ? 'elm_cleared'
      : null;

    if (problemType && (buyer.type === 'simple' || buyer.type === 'girl' || buyer.type === 'young' || buyer.type === 'family')) {
      useScandalStore.getState().addScandal({
        id: `scandal_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        carName: car.fullName,
        buyerName: buyer.name,
        buyerType: buyer.type,
        problem: problemType,
        dueDay: player.day + (Math.random() < 0.5 ? 1 : 2),
      });
    }

    const finalAmount = car.reservedDeposit ? Math.max(0, currentOffer - car.reservedDeposit) : currentOffer;
    let profit = currentOffer - baseCost;
    if (car.easterEgg?.bonusPrice) {
      profit += car.easterEgg.bonusPrice;
    }

    const marginPct = baseCost > 0 ? Math.round(((currentOffer - baseCost) / baseCost) * 100) : 0;
    if (marginPct >= 15) {
      usePlayerStore.getState().completeStarterQuestStep(3);
    }

    addCash(finalAmount + (car.easterEgg?.bonusPrice || 0));
    addXP(25);
    incrementSoldCount();
    removeCarFromGarage(car.id);

    setSoldDealData({
      car,
      buyPrice: baseCost,
      sellPrice: currentOffer,
      profit
    });
  };

  return (
    <>
      <Modal transparent animationType="slide" visible={visible} onRequestClose={onDismiss}>
      <View className="flex-1 bg-slate-950/80 items-center justify-center p-4">
        {!isAnswered ? (
          /* Экран входящего звонка */
          <View className="w-full max-w-sm bg-slate-900 border border-emerald-500/50 rounded-3xl p-6 shadow-2xl space-y-4 text-center items-center">
            <View className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400 items-center justify-center mb-1">
              <Text className="text-2xl">📞</Text>
            </View>

            <View className="items-center space-y-1">
              <Text className="text-xs text-emerald-400 font-bold uppercase tracking-wider">
                Входящий звонок по объявлению
              </Text>
              <Text className="text-lg font-black text-white">{buyer.name}</Text>
              <Text className="text-xs text-slate-400">
                Интересуется: <Text className="text-amber-300 font-bold">{car.fullName}</Text>
              </Text>
            </View>

            {/* Карточка цен */}
            <View className="w-full bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-800 space-y-1">
              <View className="flex-row justify-between">
                <Text className="text-slate-400 text-xs">Моя цена:</Text>
                <Text className="text-amber-400 font-bold font-mono text-xs">
                  {askingPrice.toLocaleString()} ₽
                </Text>
              </View>
              <View className="flex-row justify-between">
                <Text className="text-slate-300 font-medium text-xs">Стартовое предложение:</Text>
                <Text className="text-emerald-400 font-bold font-mono text-xs">
                  ~{currentOffer.toLocaleString()} ₽
                </Text>
              </View>
            </View>

            {/* Состояние и подготовка авто */}
            <View className="w-full bg-slate-950/70 p-3 rounded-2xl border border-slate-800 text-[10px] space-y-1">
              <Text className="text-slate-400 font-bold uppercase text-[9px] mb-0.5">
                Комплектация и сервис:
              </Text>
              <View className="flex-row justify-between text-slate-300 text-[10px]">
                <Text className="text-slate-400">Сервис:</Text>
                <Text className="font-bold text-white">
                  {car.isOriginalServiced
                    ? '✓ Оригинал с чеками'
                    : (car.repairSpent || 0) > 0
                    ? `✓ Ремонт (${car.repairSpent?.toLocaleString()} ₽)`
                    : 'Без вложений'}
                </Text>
              </View>
              <View className="flex-row justify-between text-[10px]">
                <Text className="text-slate-400">Допы:</Text>
                <Text className="text-slate-200 truncate">
                  {[car.mods?.hasSub ? 'Сабвуфер' : null, car.mods?.hasWheels ? 'Литьё' : null]
                    .filter(Boolean)
                    .join(', ') || 'Штатные'}
                </Text>
              </View>
            </View>

            {/* Кнопки ответа и сброса */}
            <View className="w-full flex-row space-x-3 pt-2">
              <TouchableOpacity
                onPress={onDismiss}
                className="flex-1 py-3 bg-rose-600 rounded-2xl items-center justify-center active:scale-95"
              >
                <Text className="text-white font-bold text-xs">📵 Сбросить</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => setIsAnswered(true)}
                className="flex-1 py-3 bg-emerald-600 rounded-2xl items-center justify-center active:scale-95"
              >
                <Text className="text-white font-bold text-xs">📞 Ответить</Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          /* Экран торга с покупателем */
          <View className="w-full max-w-sm bg-slate-900 border border-slate-700/80 rounded-3xl p-5 shadow-2xl space-y-3">
            {/* Шапка диалога */}
            <View className="flex-row justify-between items-start pb-2 border-b border-slate-800">
              <View>
                <Text className="text-sm font-black text-white">{buyer.name}</Text>
                <Text className="text-[10px] text-slate-400 mt-0.5">{car.fullName}</Text>
              </View>
              <View className="items-end">
                <Text className="text-[10px] text-slate-400">Терпение:</Text>
                <Text className="text-amber-400 font-bold text-xs tracking-wider">
                  {'★'.repeat(Math.max(0, patience))}
                </Text>
              </View>
            </View>

            {/* Мотив и предпочтения */}
            <View className="flex-row space-x-2">
              <View className="flex-1 bg-indigo-950/40 border border-indigo-500/30 rounded-xl p-2">
                <Text className="text-indigo-300 font-bold text-[9px] uppercase">Зачем звонит</Text>
                <Text className="text-slate-300 text-[10px] mt-0.5">{buyer.motive}</Text>
              </View>
              <View className="flex-1 bg-sky-950/40 border border-sky-500/30 rounded-xl p-2">
                <Text className="text-sky-300 font-bold text-[9px] uppercase">Что важно</Text>
                <Text className="text-slate-300 text-[10px] mt-0.5">{buyer.preference}</Text>
              </View>
            </View>

            {/* Лог разговора */}
            <ScrollView
              ref={logScrollRef}
              onContentSizeChange={() => logScrollRef.current?.scrollToEnd({ animated: true })}
              className="bg-slate-950 p-3 rounded-2xl border border-slate-800 flex-1 min-h-[140px] max-h-[42vh] space-y-1.5"
            >
              {logs.map((msg: string, idx: number) => (
                <Text key={idx} className="text-xs text-slate-200 leading-relaxed font-medium mb-1.5">
                  {msg}
                </Text>
              ))}
            </ScrollView>

            {/* Закрепленные снизу элементы управления и предложения */}
            <View className="flex-shrink-0 space-y-2 pt-1">
              {/* Табло предложения */}
              <View className="bg-slate-950 px-3.5 py-2 rounded-2xl border border-emerald-500/40 flex-row justify-between items-center">
                <Text className="text-slate-300 font-medium text-xs">Предложение покупателя:</Text>
                <Text className="text-emerald-400 font-mono font-black text-base">
                  {currentOffer.toLocaleString()} ₽
                </Text>
              </View>

              {/* Предложение задатка */}
              {offersDeposit && !isEnded && (
                <View className="bg-emerald-950/80 border border-emerald-500/50 p-2.5 rounded-xl space-y-1.5">
                  <View className="flex-row justify-between items-center">
                    <Text className="text-emerald-300 font-bold text-xs">
                      🤝 Предложение задатка {depositAmount.toLocaleString()} ₽
                    </Text>
                    <Text className="text-[10px] font-mono text-emerald-400">Бронь до завтра</Text>
                  </View>
                  <TouchableOpacity
                    onPress={handleAcceptDeposit}
                    className="w-full py-2 bg-emerald-600 rounded-lg items-center justify-center active:scale-95"
                  >
                    <Text className="text-white font-black text-xs">
                      🔒 Взять задаток {depositAmount.toLocaleString()} ₽ и забронировать
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Кнопки переговорных действий */}
              {!isEnded && (
                <View className="flex-row flex-wrap justify-between gap-1.5">
                  <TouchableOpacity
                    onPress={() => handleDialogAction('hold_price')}
                    className="w-[48%] py-2 bg-slate-800 rounded-xl items-center"
                  >
                    <Text className="text-white font-bold text-[10px]">💬 Держать цену</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleDialogAction('bluff_client')}
                    className="w-[48%] py-2 bg-slate-800 rounded-xl items-center"
                  >
                    <Text className="text-amber-300 font-bold text-[10px]">⚡ Сослаться на спрос</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleDialogAction('praise_original')}
                    className="w-[48%] py-2 bg-slate-800 rounded-xl items-center"
                  >
                    <Text className="text-sky-300 font-bold text-[10px]">⭐ Плюсы оригинала</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleDialogAction('small_discount')}
                    className="w-[48%] py-2 bg-slate-800 rounded-xl items-center"
                  >
                    <Text className="text-emerald-300 font-bold text-[10px]">🤝 Дать 4% скидку</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleDialogAction('offer_test_drive')}
                    className="w-full py-2 bg-slate-800 rounded-xl items-center"
                  >
                    <Text className="text-sky-300 font-bold text-[10px]">🚗 Предложить тест-драйв</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Финальные кнопки */}
              <View className="flex-row space-x-2.5 pt-1">
                <TouchableOpacity
                  onPress={onDismiss}
                  className="flex-1 py-3 bg-slate-800 rounded-2xl items-center justify-center active:scale-95"
                >
                  <Text className="text-slate-300 font-bold text-xs">Отклонить</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={isEnded}
                  onPress={handleFinalSell}
                  className={`flex-1 py-3 rounded-2xl items-center justify-center shadow ${
                    isEnded ? 'bg-slate-800 opacity-40' : 'bg-emerald-600 active:scale-95'
                  }`}
                >
                  <Text className="text-white font-black text-xs">
                    Продать ({Math.round(currentOffer / 1000)}k ₽)
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    </Modal>

    {soldDealData && (
      <DealShareModal
        visible={!!soldDealData}
        car={soldDealData.car}
        buyPrice={soldDealData.buyPrice}
        sellPrice={soldDealData.sellPrice}
        profit={soldDealData.profit}
        onClose={() => {
          const data = soldDealData;
          setSoldDealData(null);
          onSold?.(data.car, data.profit);
          onDismiss();
        }}
      />
    )}
  </>
  );
};
