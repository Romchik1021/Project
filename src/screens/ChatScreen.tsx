import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Car, CarChatMessage } from '../types/game';
import { useShallow } from 'zustand/react/shallow';
import { usePlayerStore, PlayerState } from '../store/usePlayerStore';
import { useMarketStore, MarketState } from '../store/useMarketStore';
import { useGarageStore, GarageState } from '../store/useGarageStore';
import { tryAcquireActionLock } from '../utils/actionLock';
import { formatDefectName, getMaxMarkupForTier } from '../utils/engine';
import { TravelBuff } from './TransportScreen';

export interface ChatScreenProps {
  car: Car;
  travelBuff?: TravelBuff | null;
  onClose: () => void;
  onBuySuccess?: (car: Car) => void;
}

export const ChatScreen: React.FC<ChatScreenProps> = (props: ChatScreenProps) => {
  const {
    car: initialCar,
    travelBuff,
    onClose,
    onBuySuccess,
  } = props;

  const {
    cash,
    hour,
    minute,
    day,
    perks,
    level,
    garageCapacity,
    boughtCities,
    spendCash,
    addXP,
    checkAchievements,
    updateRep,
  } = usePlayerStore(
    useShallow((state: PlayerState) => ({
      cash: state.cash,
      hour: state.hour,
      minute: state.minute,
      day: state.day,
      perks: state.perks,
      level: state.level,
      garageCapacity: state.garageCapacity,
      boughtCities: state.boughtCities,
      spendCash: state.spendCash,
      addXP: state.addXP,
      checkAchievements: state.checkAchievements,
      updateRep: state.updateRep,
    }))
  );

  const player = useMemo(
    () => ({
      cash,
      hour,
      minute,
      day,
      perks,
      level,
      garageCapacity,
      boughtCities,
    }),
    [cash, hour, minute, day, perks, level, garageCapacity, boughtCities]
  );

  const { marketCars, updateCar, removeCar } = useMarketStore(
    useShallow((state: MarketState) => ({
      marketCars: state.marketCars,
      updateCar: state.updateCar,
      removeCar: state.removeCar,
    }))
  );

  const { garage, addCarToGarage } = useGarageStore(
    useShallow((state: GarageState) => ({
      garage: state.garage,
      addCarToGarage: state.addCarToGarage,
    }))
  );

  // Синхронизируем локальное авто с актуальным в сторе
  const currentCar = useMemo(() => {
    return marketCars.find((c: Car) => c.id === initialCar.id) || initialCar;
  }, [marketCars, initialCar]);

  const [inputText, setInputText] = useState('');
  const [isSellerTyping, setIsSellerTyping] = useState(false);
  const [sellerPresence, setSellerPresence] = useState<'в сети' | 'печатает... 💬' | 'Заблокирован 🚫'>(
    currentCar.isBlocked ? 'Заблокирован 🚫' : 'в сети'
  );

  const scrollViewRef = useRef<any>(null);
  const sellerReplyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (sellerReplyTimerRef.current) {
        clearTimeout(sellerReplyTimerRef.current);
        sellerReplyTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [currentCar.chatMessages, isSellerTyping]);

  // Список найденных дефектов, которые можно выкатить в торг
  const availableDefectArgs = useMemo(() => {
    const list: Array<{ key: string; label: string }> = [];
    const known = currentCar.knownDefects || [];
    const used = currentCar.usedDefectArgs || [];

    known.forEach(d => {
      list.push({ key: d, label: formatDefectName(d) });
    });

    // Дефекты из скрытых проверок
    if (currentCar.hidden?.hasLegalBan) list.push({ key: 'legal', label: 'Запрет регдействий приставов' });
    if (currentCar.hidden?.hasPledge) list.push({ key: 'pledge', label: 'Залог в банке / кредит' });
    if (currentCar.hidden?.hasAntifraudVin) list.push({ key: 'antifraud_vin', label: 'Вварена планка VIN' });
    if (currentCar.hidden?.hasVinMismatch) list.push({ key: 'vin_mismatch', label: 'Несовпадение VIN / врезка стакана' });
    if (currentCar.hidden?.hasFakeSeller) list.push({ key: 'fake_seller', label: 'Продавец не собственник' });
    if (currentCar.hidden?.isDuplicateTitle) list.push({ key: 'duplicate_title', label: 'Дубликат ПТС' });
    if (currentCar.hidden?.hasTwistedOdo) list.push({ key: 'twisted_odo', label: 'Скрученный пробег' });
    if (currentCar.hidden?.hasFoamSill) list.push({ key: 'hidden_foam', label: 'Монтажная пена в порогах' });
    if (currentCar.hidden?.hasErasedErrors) list.push({ key: 'erased_errors', label: 'Сброшенные ошибки Check' });
    if (currentCar.hidden?.hasMaskedSRS) list.push({ key: 'masked_srs', label: 'Обманка подушек SRS' });
    if (currentCar.hidden?.engineFault && currentCar.hidden.engineFault !== 'normal') {
      list.push({ key: 'engine_audio', label: 'Стук в двигателе (акустика)' });
    }
    if (currentCar.hidden?.cylinderScoring?.some(Boolean)) {
      list.push({ key: 'cylinder_scoring', label: 'Задиры в цилиндрах' });
    }

    // Убираем дубли
    const uniqueMap = new Map<string, { key: string; label: string; isUsed: boolean }>();
    list.forEach(item => {
      if (!uniqueMap.has(item.key)) {
        uniqueMap.set(item.key, { ...item, isUsed: used.includes(item.key) });
      }
    });

    return Array.from(uniqueMap.values());
  }, [currentCar]);

  // Главная функция отправки сообщения и расчета уступок продавца
  const handleSendMessage = useCallback(
    (textToSend: string, defectArgKey: string | null = null) => {
      const text = textToSend.trim();
      if (!text || currentCar.isBlocked) return;

      const timeStr = `${player.hour}:${String(player.minute).padStart(2, '0')}`;
      const newMsgs: CarChatMessage[] = [
        ...(currentCar.chatMessages || []),
        { sender: 'player', text, time: timeStr },
      ];

      const updatedUsedArgs = defectArgKey
        ? [...(currentCar.usedDefectArgs || []), defectArgKey]
        : currentCar.usedDefectArgs || [];

      updateCar(currentCar.id, {
        chatMessages: newMsgs,
        usedDefectArgs: updatedUsedArgs,
      });

      setInputText('');
      setIsSellerTyping(true);
      setSellerPresence('печатает... 💬');

      // Имитация размышления продавца (800 мс)
      if (sellerReplyTimerRef.current) clearTimeout(sellerReplyTimerRef.current);
      sellerReplyTimerRef.current = setTimeout(() => {
        setIsSellerTyping(false);

        let newPatience = currentCar.patience !== undefined
          ? currentCar.patience
          : (currentCar.seller?.maxPatience || 4);

        if (travelBuff?.type === 'fresh_look' && (!currentCar.chatMessages || currentCar.chatMessages.length <= 1)) {
          newPatience += 1;
        }

        let reply = '';
        let updatedAgreedPrice = currentCar.agreedPrice || currentCar.askingPrice;
        const govPrice = currentCar.govPrice || currentCar.marketValue || 500000;
        const govFloor = Math.round(govPrice * 0.4); // Не ниже 40% гос. оценки

        let currentFloor = Math.max(
          govFloor,
          Math.min(currentCar.currentFloor || currentCar.minFloorPrice || updatedAgreedPrice, updatedAgreedPrice)
        );

        const negotiationRoll = Math.random();
        const concessionFactor = 0.88 + negotiationRoll * 0.24;
        const sellerStubbornness = currentCar.seller?.stubbornness ?? 50;
        const sellerConcessionFactor = concessionFactor * (1.12 - sellerStubbornness * 0.0015);

        const lowerText = text.toLowerCase();
        const isDealAgree =
          lowerText.includes('по рукам') ||
          lowerText.includes('оформляем') ||
          lowerText.includes('договорились') ||
          lowerText.includes('согласен') ||
          lowerText.includes('забираю');

        const discountMatch = text.match(/(?:скинь|скинуть|скидка|уступи|сбрось|минус|-)\s*(\d[\d\s]*\d|\d+)/i);
        const parsedDiscount = discountMatch ? parseInt(discountMatch[1].replace(/\s+/g, ''), 10) : null;

        const offerMatch = text.match(/(?:заберу за|дам|предлагаю|цена|за)\s*(\d[\d\s]*\d|\d+)/i);
        const parsedOffer = offerMatch ? parseInt(offerMatch[1].replace(/\s+/g, ''), 10) : null;

        const generalNumMatch = text.match(/(\d[\d\s]{2,}\d|\d{4,})/);
        const parsedGeneralNum = generalNumMatch ? parseInt(generalNumMatch[0].replace(/\s+/g, ''), 10) : null;

        const pctMatch = text.match(/(\d+)%/);
        const parsedPct = pctMatch ? parseInt(pctMatch[1], 10) : null;

        if (isDealAgree) {
          reply = `Договорились! Финальная цена: ${updatedAgreedPrice.toLocaleString()} ₽. Оформляем ДКП! Жмите кнопку «Купить» вверху.`;
        } else if (defectArgKey) {
          const isLegal = [
            'legal', 'pledge', 'antifraud_vin', 'vin_mismatch', 'fake_seller', 'duplicate_title',
          ].includes(defectArgKey);

          const isTech = [
            'smoke', 'obd', 'erased_errors', 'masked_srs', 'engine_swap', 'cylinder_scoring', 'engine_audio',
          ].includes(defectArgKey);

          const isOdo = defectArgKey === 'twisted_odo';
          const isFoam = defectArgKey === 'hidden_foam';

          if (isLegal) {
            const legalDiscountPct = 0.09 + (player.perks.bargain * 0.02) + ((player.perks.lawyer || 0) * 0.015);
            const discountAmount = Math.round(currentCar.askingPrice * legalDiscountPct * sellerConcessionFactor);
            const flexibleFloor = Math.max(govFloor, Math.round(currentFloor * 0.88));

            if (updatedAgreedPrice - discountAmount >= flexibleFloor) {
              updatedAgreedPrice -= discountAmount;
              currentFloor = Math.min(currentFloor, updatedAgreedPrice);
              if (defectArgKey === 'antifraud_vin' || defectArgKey === 'vin_mismatch') {
                reply = `Ладно, со стаканом и планкой VIN ты меня прижал... Скину ${discountAmount.toLocaleString()} ₽ за риск, только забирай без шума! Цена: ${updatedAgreedPrice.toLocaleString()} ₽.`;
              } else if (defectArgKey === 'fake_seller') {
                reply = `Да, я перекуп, машина на друга оформлена, ДКП на руках! Ладно, скину ${discountAmount.toLocaleString()} ₽, оформим без проблем. Цена: ${updatedAgreedPrice.toLocaleString()} ₽.`;
              } else if (defectArgKey === 'duplicate_title') {
                reply = `ПТС потерялся при переезде, вот и дубликат! Скину ${discountAmount.toLocaleString()} ₽ за бумажку. Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
              } else if (defectArgKey === 'pledge') {
                reply = `По залогу в банке всё решим при закрытии сделки, кредит гашу. Скину ${discountAmount.toLocaleString()} ₽ в зачёт! Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
              } else {
                reply = `Да там копеечные штрафы у приставов висят, на днях оплачу! Скину ${discountAmount.toLocaleString()} ₽ на закрытие долгов. Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
              }
            } else if (updatedAgreedPrice > flexibleFloor) {
              updatedAgreedPrice = flexibleFloor;
              currentFloor = flexibleFloor;
              reply = `По юридической части скинул максимально до ${flexibleFloor.toLocaleString()} ₽, дальше уже совсем в минус!`;
            } else {
              newPatience -= 1;
              const displayFloor = Math.min(currentFloor, updatedAgreedPrice);
              updatedAgreedPrice = displayFloor;
              reply = `Я и так максимально уступил по базам и документам! Меньше ${displayFloor.toLocaleString()} ₽ не отдам.`;
            }
          } else if (isTech) {
            const techDiscountPct = 0.085 + (player.perks.bargain * 0.02);
            const discountAmount = Math.round(currentCar.askingPrice * techDiscountPct * sellerConcessionFactor);
            const flexibleFloor = Math.max(govFloor, Math.round(currentFloor * 0.90));

            if (updatedAgreedPrice - discountAmount >= flexibleFloor) {
              updatedAgreedPrice -= discountAmount;
              currentFloor = Math.min(currentFloor, updatedAgreedPrice);
              if (defectArgKey === 'cylinder_scoring') {
                reply = `Эндоскопом всё-таки залез... Ладно, скину ${discountAmount.toLocaleString()} ₽ на гильзовку блока! Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
              } else if (defectArgKey === 'engine_audio') {
                reply = `Слухач нашёлся! Постукивает, да, скину ${discountAmount.toLocaleString()} ₽ на замену вкладышей и натяжителя. Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
              } else if (defectArgKey === 'masked_srs') {
                reply = `По подушкам безопасности согласен, косяк серьёзный. Скину ${discountAmount.toLocaleString()} ₽ на новые модули SRS! Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
              } else if (defectArgKey === 'erased_errors') {
                reply = `Эх, думал сканером сбросил чек и пронесёт... Ладно, скину ${discountAmount.toLocaleString()} ₽ на глубокую диагностику. Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
              } else {
                reply = `С технической частью (мотор/коробка/ЭБУ) действительно попадос. Скидываю ${discountAmount.toLocaleString()} ₽ на ремонт агрегатов! Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
              }
            } else if (updatedAgreedPrice > flexibleFloor) {
              updatedAgreedPrice = flexibleFloor;
              currentFloor = flexibleFloor;
              reply = `Понимаю, что ремонт агрегатов влетит в копеечку. Скину максимально до ${flexibleFloor.toLocaleString()} ₽!`;
            } else {
              newPatience -= 1;
              const displayFloor = Math.min(currentFloor, updatedAgreedPrice);
              updatedAgreedPrice = displayFloor;
              reply = `Я и так максимально уступил с учётом состояния мотора и коробки! Ниже ${displayFloor.toLocaleString()} ₽ не подвинусь.`;
            }
          } else if (isOdo) {
            const odoDiscountPct = 0.075 + (player.perks.bargain * 0.015);
            const discountAmount = Math.round(currentCar.askingPrice * odoDiscountPct * sellerConcessionFactor);
            const flexibleFloor = Math.max(govFloor, Math.round(currentFloor * 0.90));

            if (updatedAgreedPrice - discountAmount >= flexibleFloor) {
              updatedAgreedPrice -= discountAmount;
              currentFloor = Math.min(currentFloor, updatedAgreedPrice);
              reply = `Неужели в блоках реальный пробег сохранился? Ладно, поймал... Скину ${discountAmount.toLocaleString()} ₽ за скрутку! Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
            } else {
              newPatience -= 1;
              const displayFloor = Math.min(currentFloor, updatedAgreedPrice);
              updatedAgreedPrice = displayFloor;
              reply = `Даже с таким пробегом мотор шепчет! Ниже ${displayFloor.toLocaleString()} ₽ не отдам.`;
            }
          } else if (isFoam) {
            const foamDiscountPct = 0.07 + (player.perks.bargain * 0.015);
            const discountAmount = Math.round(currentCar.askingPrice * foamDiscountPct * sellerConcessionFactor);
            const flexibleFloor = Math.max(govFloor, Math.round(currentFloor * 0.90));

            if (updatedAgreedPrice - discountAmount >= flexibleFloor) {
              updatedAgreedPrice -= discountAmount;
              currentFloor = Math.min(currentFloor, updatedAgreedPrice);
              reply = `Раскусил всё-таки пену в порогах под антигравием... Скину ${discountAmount.toLocaleString()} ₽ на переварку железа! Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
            } else {
              newPatience -= 1;
              const displayFloor = Math.min(currentFloor, updatedAgreedPrice);
              updatedAgreedPrice = displayFloor;
              reply = `По кузову ниже ${displayFloor.toLocaleString()} ₽ не уступлю!`;
            }
          } else {
            // Кузовной дефект ЛКП
            newPatience -= 1;
            const discountAmount = Math.round(currentCar.askingPrice * (0.04 + player.perks.bargain * 0.015) * sellerConcessionFactor);
            if (updatedAgreedPrice - discountAmount >= currentFloor) {
              updatedAgreedPrice -= discountAmount;
              currentFloor = Math.min(currentFloor, updatedAgreedPrice);
              reply = `По кузову косяк вижу, согласен. Скину ${discountAmount.toLocaleString()} ₽ на малярку. Забирай за ${updatedAgreedPrice.toLocaleString()} ₽.`;
            } else {
              const displayFloor = Math.min(currentFloor, updatedAgreedPrice);
              updatedAgreedPrice = displayFloor;
              reply = `Машина не из салона, по кузову косяки уже учтены в цене! Мой край: ${displayFloor.toLocaleString()} ₽.`;
            }
          }
        } else if (parsedPct && parsedPct > 0) {
          const discountAmount = Math.round(updatedAgreedPrice * (parsedPct / 100));
          if (updatedAgreedPrice - discountAmount >= currentFloor) {
            updatedAgreedPrice -= discountAmount;
            currentFloor = Math.min(currentFloor, updatedAgreedPrice);
            reply = `Ладно, ${parsedPct}% за быстрый расчет уступлю. По рукам: ${updatedAgreedPrice.toLocaleString()} ₽!`;
          } else if (updatedAgreedPrice > currentFloor) {
            updatedAgreedPrice = currentFloor;
            reply = `Столько скинуть не могу, но уступлю до края: ${currentFloor.toLocaleString()} ₽!`;
          } else {
            newPatience -= 1;
            const displayFloor = Math.min(currentFloor, updatedAgreedPrice);
            updatedAgreedPrice = displayFloor;
            reply = `Куда ещё ${parsedPct}%? Цена уже на самом минимуме (${displayFloor.toLocaleString()} ₽)!`;
          }
        } else if (parsedDiscount && parsedDiscount >= 1000) {
          if (parsedDiscount > currentCar.askingPrice * 0.35) {
            newPatience -= 2;
            const displayFloor = Math.min(currentFloor, updatedAgreedPrice);
            updatedAgreedPrice = displayFloor;
            reply = `Скинуть сразу ${parsedDiscount.toLocaleString()} ₽?! Ты в своём уме? Столько не уступлю! Мой край: ${displayFloor.toLocaleString()} ₽.`;
          } else if (updatedAgreedPrice - parsedDiscount >= currentFloor) {
            updatedAgreedPrice -= parsedDiscount;
            currentFloor = Math.min(currentFloor, updatedAgreedPrice);
            reply = `Ладно, скину ${parsedDiscount.toLocaleString()} ₽ на дорогу и оформление. Забирай за ${updatedAgreedPrice.toLocaleString()} ₽!`;
          } else if (updatedAgreedPrice > currentFloor) {
            updatedAgreedPrice = currentFloor;
            reply = `Столько скинуть не могу, но уступлю до края: ${currentFloor.toLocaleString()} ₽!`;
          } else {
            newPatience -= 1;
            const displayFloor = Math.min(currentFloor, updatedAgreedPrice);
            updatedAgreedPrice = displayFloor;
            reply = `Куда ещё скидывать? Цена уже на самом минимуме (${displayFloor.toLocaleString()} ₽)! Ниже 40% от гос. оценки не отдам.`;
          }
        } else if ((parsedOffer || parsedGeneralNum) && (parsedOffer || parsedGeneralNum)! > 10000) {
          const offeredPrice = (parsedOffer || parsedGeneralNum)!;
          if (offeredPrice < govFloor) {
            newPatience -= 2;
            const displayFloor = Math.min(currentFloor, updatedAgreedPrice);
            updatedAgreedPrice = displayFloor;
            reply = `За ${offeredPrice.toLocaleString()} ₽ даже не подходи! Это ниже 40% гос. оценки (${govFloor.toLocaleString()} ₽), сделка по закону не пройдёт! Мой край: ${displayFloor.toLocaleString()} ₽.`;
          } else if (offeredPrice >= updatedAgreedPrice) {
            reply = `Договорились! Отдам за ${updatedAgreedPrice.toLocaleString()} ₽. Оформляем ДКП!`;
          } else if (offeredPrice >= currentFloor) {
            updatedAgreedPrice = offeredPrice;
            currentFloor = Math.min(currentFloor, offeredPrice);
            reply = `Твоя взяла. По рукам, отдам за ${offeredPrice.toLocaleString()} ₽ за быстрый расчет!`;
          } else {
            newPatience -= 1;
            const displayFloor = Math.min(currentFloor, updatedAgreedPrice);
            updatedAgreedPrice = displayFloor;
            reply = `За ${offeredPrice.toLocaleString()} ₽ не отдам, слишком мало. Мой край: ${displayFloor.toLocaleString()} ₽.`;
          }
        } else if (lowerText.includes('привет') || lowerText.includes('здравствуй')) {
          reply = `Привет! Автомобиль отличный, гос. оценка ${govPrice.toLocaleString()} ₽. Торг только обоснованный!`;
        } else {
          newPatience -= 1;
          reply = `Окончательная цена: ${updatedAgreedPrice.toLocaleString()} ₽. Оформляем?`;
        }

        let isBlockedNow = false;
        if (newPatience <= 0 && !isDealAgree) {
          isBlockedNow = true;
          reply = `Всё, разговор окончен! В ЧС! 🚫`;
          setSellerPresence('Заблокирован 🚫');
          checkAchievements('door_slam');
        } else {
          setSellerPresence('в сети');
        }

        const discountPct = Math.round(((currentCar.askingPrice - updatedAgreedPrice) / currentCar.askingPrice) * 100);
        if (discountPct >= 15) {
          checkAchievements('shark_bargain', discountPct);
        }

        const updatedMsgs: CarChatMessage[] = [
          ...newMsgs,
          { sender: 'seller', text: reply, time: `${player.hour}:${String(player.minute).padStart(2, '0')}` },
        ];

        updateCar(currentCar.id, {
          chatMessages: updatedMsgs,
          agreedPrice: updatedAgreedPrice,
          currentFloor,
          patience: newPatience,
          isBlocked: isBlockedNow,
        });
      }, 800);
    },
    [currentCar, player, updateCar, checkAchievements, travelBuff]
  );

  // Оформление покупки авто
  const handleBuyCar = useCallback(() => {
    if (!tryAcquireActionLock(400, 'buy_car')) return;
    if (currentCar.isBlocked) {
      Alert.alert('Ошибка', 'Продавец заблокировал диалог!');
      return;
    }

    const finalPrice = currentCar.agreedPrice || currentCar.askingPrice;

    if (garage.length >= player.garageCapacity) {
      Alert.alert('Гараж полон!', `Лимит: ${player.garageCapacity} авто. Расширьте гараж в профиле.`);
      return;
    }

    if (player.cash < finalPrice) {
      Alert.alert('Недостаточно денег!', `Нужно ${finalPrice.toLocaleString()} ₽.`);
      return;
    }

    const success = spendCash(finalPrice);
    if (!success) return;

    addXP(15);
    const defaultCustomPrice = Math.round(
      finalPrice * (1 + getMaxMarkupForTier(currentCar.tier, player.level) / 100)
    );

    const boughtCar = {
      ...currentCar,
      buyPrice: finalPrice,
      currentValue: currentCar.marketValue,
      customSellingPrice: defaultCustomPrice,
      currentCity: currentCar.city,
      isListed: false,
      listedAt: null,
      repairSpent: 0,
    };

    addCarToGarage(boughtCar);
    removeCar(currentCar.id);
    onBuySuccess?.(boughtCar);
    onClose();
  }, [
    currentCar,
    garage,
    player,
    spendCash,
    addXP,
    addCarToGarage,
    removeCar,
    onBuySuccess,
    onClose,
  ]);

  const freshLookBonus = (travelBuff?.type === 'fresh_look' && (!currentCar.chatMessages || currentCar.chatMessages.length <= 1)) ? 1 : 0;
  const maxPatience = (currentCar.seller?.maxPatience || 4) + freshLookBonus;
  const currentPatience = currentCar.patience !== undefined ? currentCar.patience : maxPatience;
  const agreedPrice = currentCar.agreedPrice || currentCar.askingPrice;
  const discountAmount = currentCar.askingPrice - agreedPrice;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      className="flex-1 bg-slate-950"
    >
      {/* Шапка чата с продавцом */}
      <View className="bg-slate-900 border-b border-slate-800 px-4 py-3 flex-row items-center justify-between shadow-md">
        <View className="flex-row items-center space-x-3">
          <TouchableOpacity onPress={onClose} className="mr-2">
            <Text className="text-sky-400 text-lg font-bold">←</Text>
          </TouchableOpacity>

          <View className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 items-center justify-center">
            <Text className="text-base">👤</Text>
          </View>

          <View>
            <Text className="text-white font-bold text-sm">
              {currentCar.seller?.name || 'Продавец'}
            </Text>
            <Text
              className={`text-[10px] ${
                currentCar.isBlocked
                  ? 'text-rose-400 font-bold'
                  : isSellerTyping
                  ? 'text-amber-400 animate-pulse'
                  : 'text-emerald-400'
              }`}
            >
              {sellerPresence}
            </Text>
          </View>
        </View>

        {/* Терпение продавца */}
        <View className="items-end">
          <Text className="text-[10px] text-slate-400">Терпение:</Text>
          <Text className="text-amber-400 font-bold text-xs tracking-wider">
            {'★'.repeat(Math.max(0, currentPatience))}
            {'☆'.repeat(Math.max(0, maxPatience - Math.max(0, currentPatience)))}
          </Text>
        </View>
      </View>

      {/* Панель текущей цены и кнопка покупки */}
      <View className="bg-slate-900/90 border-b border-slate-800 px-4 py-2.5 flex-row justify-between items-center">
        <View>
          <Text className="text-[10px] text-slate-400">
            {currentCar.fullName}
          </Text>
          <View className="flex-row items-baseline space-x-2">
            <Text className="text-emerald-400 font-black font-mono text-base">
              {agreedPrice.toLocaleString()} ₽
            </Text>
            {discountAmount > 0 && (
              <Text className="text-[11px] font-mono text-slate-500 line-through">
                {currentCar.askingPrice.toLocaleString()} ₽
              </Text>
            )}
          </View>
        </View>

        <TouchableOpacity
          onPress={handleBuyCar}
          disabled={currentCar.isBlocked}
          className={`py-2 px-4 rounded-xl items-center justify-center shadow ${
            currentCar.isBlocked
              ? 'bg-slate-800 opacity-50'
              : 'bg-emerald-600 active:scale-95'
          }`}
        >
          <Text className="text-white font-black text-xs">
            {currentCar.isBlocked ? '🚫 В ЧС' : 'Оформить ДКП'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Лента сообщений чата */}
      <ScrollView
        ref={scrollViewRef}
        className="flex-1 p-4 space-y-3"
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {/* Приветствие / инфо о лоте */}
        <View className="p-3 bg-slate-900/60 rounded-2xl border border-slate-800/80 items-center space-y-1 mb-2">
          <Text className="text-[11px] text-slate-400 text-center">
            Начало диалога по лоту #{currentCar.id.slice(0, 6)}
          </Text>
          <Text className="text-xs font-bold text-white text-center">
            {currentCar.fullName} ({currentCar.year} г., {currentCar.mileage.toLocaleString()} км)
          </Text>
          <Text className="text-[10px] text-sky-400 font-mono">
            Гос. оценка: {(currentCar.govPrice || currentCar.marketValue).toLocaleString()} ₽
          </Text>
        </View>

        {(currentCar.chatMessages || []).map((msg: CarChatMessage, idx: number) => {
          const isPlayer = msg.sender === 'player' || msg.sender === 'user';
          return (
            <View
              key={idx}
              className={`flex-row ${isPlayer ? 'justify-end' : 'justify-start'}`}
            >
              <View
                className={`max-w-[82%] p-3 rounded-2xl shadow-sm ${
                  isPlayer
                    ? 'bg-sky-600 rounded-tr-none'
                    : 'bg-slate-800 rounded-tl-none border border-slate-700/70'
                }`}
              >
                <Text className="text-xs text-white leading-relaxed font-medium">
                  {msg.text}
                </Text>
                {msg.time && (
                  <Text className="text-[8px] text-white/60 text-right mt-1 font-mono">
                    {msg.time}
                  </Text>
                )}
              </View>
            </View>
          );
        })}

        {isSellerTyping && (
          <View className="flex-row justify-start">
            <View className="bg-slate-800 p-2.5 rounded-2xl rounded-tl-none border border-slate-700">
              <Text className="text-xs text-slate-400 animate-pulse">
                Печатает ответ...
              </Text>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Панель аргументов по дефектам */}
      {availableDefectArgs.length > 0 && !currentCar.isBlocked && (
        <View className="bg-slate-900 border-t border-slate-800/80 px-3 py-2">
          <Text className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Найденные козыри для торга:
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} className="space-x-2">
            {availableDefectArgs.map((item: { key: string; label: string; isUsed: boolean }) => (
              <TouchableOpacity
                key={item.key}
                disabled={item.isUsed || isSellerTyping}
                onPress={() => handleSendMessage(`Нашёл косяк: ${item.label}! Скидывай цену.`, item.key)}
                className={`px-3 py-1.5 rounded-xl border mr-2 ${
                  item.isUsed
                    ? 'bg-slate-950 border-slate-800 opacity-40'
                    : 'bg-rose-950/80 border-rose-500/60 active:scale-95'
                }`}
              >
                <Text
                  className={`text-[10px] font-bold ${
                    item.isUsed ? 'text-slate-500' : 'text-rose-300'
                  }`}
                >
                  {item.isUsed ? '✓ ' : '🎯 '}
                  {item.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* Быстрые фразы торга */}
      {!currentCar.isBlocked && (
        <View className="bg-slate-900 px-3 py-1.5 flex-row space-x-2 border-t border-slate-800/40">
          <TouchableOpacity
            onPress={() => handleSendMessage('Скинь 5% на быстрый расчет!')}
            disabled={isSellerTyping}
            className="px-2.5 py-1 bg-slate-800 rounded-lg border border-slate-700 active:scale-95 mr-1"
          >
            <Text className="text-[10px] font-bold text-sky-300">-5%</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleSendMessage('Скинь 50000 ₽ на дорогу и оформление')}
            disabled={isSellerTyping}
            className="px-2.5 py-1 bg-slate-800 rounded-lg border border-slate-700 active:scale-95 mr-1"
          >
            <Text className="text-[10px] font-bold text-sky-300">-50 000 ₽</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => handleSendMessage('По рукам! Оформляем сделку.')}
            disabled={isSellerTyping}
            className="px-2.5 py-1 bg-emerald-900/60 rounded-lg border border-emerald-500/50 active:scale-95"
          >
            <Text className="text-[10px] font-bold text-emerald-300">По рукам! 🤝</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Поле ввода сообщения */}
      <View className="bg-slate-900 border-t border-slate-800 p-3 flex-row items-center space-x-2">
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          editable={!currentCar.isBlocked && !isSellerTyping}
          placeholder={
            currentCar.isBlocked
              ? 'Продавец внёс вас в чёрный список'
              : 'Предложите цену или напишите сообщение...'
          }
          placeholderTextColor="#64748b"
          className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white"
          onSubmitEditing={() => handleSendMessage(inputText)}
        />
        <TouchableOpacity
          onPress={() => handleSendMessage(inputText)}
          disabled={!inputText.trim() || currentCar.isBlocked || isSellerTyping}
          className={`w-10 h-10 rounded-xl items-center justify-center ${
            !inputText.trim() || currentCar.isBlocked || isSellerTyping
              ? 'bg-slate-800 opacity-40'
              : 'bg-sky-500 active:scale-95'
          }`}
        >
          <Text className="text-slate-950 font-bold text-base">➤</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};
