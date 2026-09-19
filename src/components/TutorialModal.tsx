import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
  TextInput,
} from 'react-native';
import { soundService } from '../services/sound';

export interface TutorialModalProps {
  visible: boolean;
  onComplete: (playerName: string, startingCity: string, bonusType: string) => void;
  onSkip?: () => void;
}

export const TutorialModal: React.FC<TutorialModalProps> = (props: TutorialModalProps) => {
  const { visible, onComplete, onSkip } = props;

  const [act, setAct] = useState<number>(1);

  // Акт 1 состояния
  const [act1Step, setAct1Step] = useState<number>(0);
  const [gaugeValue, setGaugeValue] = useState<number>(120);
  const [gaugeMeasured, setGaugeMeasured] = useState<boolean>(false);
  const [dipstickStep, setDipstickStep] = useState<'initial' | 'pulled' | 'wiped' | 'analyzed'>('initial');
  const [stethoRevved, setStethoRevved] = useState<boolean>(false);
  const [engineNumCleaned, setEngineNumCleaned] = useState<boolean>(false);

  // Акт 2 состояния (Торг)
  const [currentCarPrice, setCurrentCarPrice] = useState<number>(85000);
  const [patience, setPatience] = useState<number>(4);
  const [chatStep, setChatStep] = useState<number>(0);
  const [mikhalychWarning, setMikhalychWarning] = useState<string | null>(null);
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'seller' | 'player' | 'system'; text: string }>>([
    { sender: 'seller', text: '«Привет. Vzlet Classic 07 отдаю за 85 000 ₽ без торга. Дед только по выходным на дачу ездил!»' },
  ]);

  // Акт 3 состояния (Гараж)
  const [subStripped, setSubStripped] = useState<boolean>(false);
  const [repairChoice, setRepairChoice] = useState<'none' | 'tape' | 'sensor'>('none');
  const [sellingPrice, setSellingPrice] = useState<number>(82000);

  // Акт 4 состояния (Звонок)
  const [buyerStep, setBuyerStep] = useState<number>(0);
  const [buyerOffer, setBuyerOffer] = useState<number>(74000);
  const [showAchievement, setShowAchievement] = useState<boolean>(false);

  // Акт 5 состояния (Посвящение)
  const [playerName, setPlayerName] = useState<string>('');
  const [startingCity, setStartingCity] = useState<string>('Новосибирск');
  const [selectedBonus, setSelectedBonus] = useState<string>('capital');

  if (!visible) return null;

  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View className="flex-1 bg-slate-950/90 items-center justify-center p-3">
        <View className="w-full max-w-md bg-slate-900 border border-amber-500/60 rounded-3xl p-5 shadow-2xl space-y-3.5 max-h-[92%]">
          {/* Шапка пролога */}
          <View className="flex-row justify-between items-center pb-2 border-b border-slate-800">
            <View className="flex-row items-center space-x-2">
              <View className="w-8 h-8 rounded-full bg-amber-500/20 border border-amber-400 items-center justify-center">
                <Text className="text-base">🧔‍♂️</Text>
              </View>
              <View>
                <Text className="text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                  Михалыч • Наставник
                </Text>
                <Text className="text-xs font-black text-white">
                  {act === 1
                    ? `АКТ 1: Осмотр лота (${act1Step + 1}/6)`
                    : act === 2
                    ? 'АКТ 2: Торг в чате с Василием'
                    : act === 3
                    ? 'АКТ 3: Гараж и предпродажка'
                    : act === 4
                    ? 'АКТ 4: Звонок покупателя'
                    : 'АКТ 5: Посвящение в гильдию'}
                </Text>
              </View>
            </View>

            {onSkip && act < 5 && (
              <TouchableOpacity
                onPress={onSkip}
                className="px-2.5 py-1 bg-slate-800 rounded-lg active:scale-95"
              >
                <Text className="text-[10px] font-bold text-slate-400">Пропустить ✕</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Реплика наставника Михалыча */}
          <View className="bg-slate-950 p-3 rounded-2xl border border-amber-500/30 flex-row space-x-2.5 items-start">
            <Text className="text-xl">💬</Text>
            <Text className="text-xs text-slate-200 leading-relaxed flex-1 font-medium ml-1">
              {act === 1 && act1Step === 0 && '«Здорово, салага! Висит лот: Vzlet Classic 07 за 85 000 ₽. Дед клянётся, что в церковь ездил. Запомни: все врут. Приборы — нет. Изучи чек-лист и пошли щупать железо!»'}
              {act === 1 && act1Step === 1 && '«Смотри на шагрень левого заднего крыла — явно красили валиком! Прижми толщиномер к металлу и зафиксируй толщину слоя шпаклевки!»'}
              {act === 1 && act1Step === 2 && '«А теперь под капот! Вытащи масляный щуп, сотри старую грязь ветошью и оцени цвет. Если масло с пеной — мотору хана!»'}
              {act === 1 && act1Step === 3 && '«Приложи стетоскоп к клапанной крышке. На холостых шепчет? А теперь нажми педаль газа и послушай под нагрузкой!»'}
              {act === 1 && act1Step === 4 && '«Осталось сверить номер двигателя. Протри масляный нагар на чугунном блоке цилиндров и глянь совпадение с ПТС!»'}
              {act === 1 && act1Step === 5 && '«Красава! 3 железных козыря в блокноте, криминала по номеру нет. Погнали раздевать деда на бабки!»'}
              {act === 2 && '«Дед упёртый советский собственник. Если начнёшь наглеть без повода — хлопнет дверью и кинет в ЧС! Дави строго найденными козырями!»'}
              {act === 3 && '«Ласточка у нас в гараже за 60 000 ₽! Начинается магия перекупа: сними дорогой сабвуфер, устрани чек и выставь верную цену!»'}
              {act === 4 && '«Звонит Сергей Михалыч — ищет машину дочке для учёбы. Не суетись, покажи свежее обслуживание и намекни на толпу перекупов!»'}
              {act === 5 && '«Хватка у тебя железная, парень! Из тебя выйдет настоящая акула авторынка. Оформим документы перекупа в гильдии!»'}
            </Text>
          </View>

          {/* Интерактивное тело актов */}
          <ScrollView className="space-y-3" showsVerticalScrollIndicator={false}>
            {/* АКТ 1: ОСМОТР */}
            {act === 1 && (
              <View className="space-y-3">
                {/* Шаг 0: Чек-лист первичного осмотра */}
                {act1Step === 0 && (
                  <View className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 items-center">
                    <Text className="text-4xl">🚗</Text>
                    <Text className="text-sm font-black text-white">Vzlet Classic 07 (2006 г.)</Text>
                    <Text className="text-xs text-amber-400 font-mono font-bold">Цена деда в объявлении: 85 000 ₽</Text>

                    <View className="w-full bg-slate-900/80 p-3 rounded-xl border border-slate-800 space-y-1.5">
                      <Text className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Чек-лист задач осмотра:</Text>
                      <Text className="text-xs text-slate-300">1. Замер ЛКП заднего крыла толщиномером</Text>
                      <Text className="text-xs text-slate-300">2. Осмотр масляного щупа на эмульсию ГБЦ</Text>
                      <Text className="text-xs text-slate-300">3. Прослушка стетоскопом под перегазовкой</Text>
                      <Text className="text-xs text-slate-300">4. Зачистка и сверка номера ДВС</Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => {
                        soundService.playTap();
                        setAct1Step(1);
                      }}
                      className="w-full py-3 bg-sky-500 rounded-xl items-center active:scale-95 mt-1"
                    >
                      <Text className="text-slate-950 font-black text-xs">Включить толщиномер →</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {/* Шаг 1: Замер толщиномером */}
                {act1Step === 1 && (
                  <View className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                    <Text className="text-xs font-bold text-sky-400">1. Замер заднего левого крыла:</Text>
                    <View className="p-4 bg-slate-900 border border-slate-700 rounded-xl items-center space-y-1">
                      <Text className="text-2xl font-mono font-black text-amber-400">
                        {gaugeMeasured ? '780 мкм' : `${gaugeValue} мкм`}
                      </Text>
                      <Text className="text-[10px] text-slate-400">
                        {gaugeMeasured ? '⚠️ КРИТИЧЕСКИЙ СЛОЙ ШПАКЛЕВКИ (Врезка / ДТП)' : 'Заводская норма: 90-140 мкм'}
                      </Text>
                    </View>

                    {!gaugeMeasured ? (
                      <TouchableOpacity
                        onPress={() => {
                          soundService.playGauge(true);
                          setGaugeValue(780);
                          setGaugeMeasured(true);
                        }}
                        className="w-full py-3 bg-sky-500 rounded-xl items-center active:scale-95"
                      >
                        <Text className="text-slate-950 font-black text-xs">Приложить датчик к крылу</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        onPress={() => {
                          soundService.playSuccess();
                          setAct1Step(2);
                        }}
                        className="w-full py-3 bg-emerald-600 rounded-xl items-center active:scale-95"
                      >
                        <Text className="text-white font-black text-xs">Зафиксировать козырь №1 (Шпакля 780 мкм) →</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Шаг 2: Масляный щуп (3 кнопки) */}
                {act1Step === 2 && (
                  <View className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                    <Text className="text-xs font-bold text-amber-400">2. Проверка уровня и состояния масла:</Text>
                    <View className="p-3 bg-slate-900 rounded-xl border border-slate-700 items-center">
                      <Text className="text-xs text-center text-slate-200">
                        {dipstickStep === 'initial' && 'Щуп вставлен в блок цилиндров.'}
                        {dipstickStep === 'pulled' && 'Щуп извлечен: покрыт слоем чёрной отработки.'}
                        {dipstickStep === 'wiped' && 'Щуп протёрт и вставлен обратно для контрольного замера.'}
                        {dipstickStep === 'analyzed' && '⚠️ Белесая пена и эмульсия на кончике! Пробита прокладка ГБЦ, антифриз пошел в масло!'}
                      </Text>
                    </View>

                    <View className="space-y-2">
                      {dipstickStep === 'initial' && (
                        <TouchableOpacity
                          onPress={() => {
                            soundService.playTap();
                            setDipstickStep('pulled');
                          }}
                          className="w-full py-2.5 bg-amber-500 rounded-xl items-center active:scale-95"
                        >
                          <Text className="text-slate-950 font-bold text-xs">1. Вынуть масляный щуп</Text>
                        </TouchableOpacity>
                      )}

                      {dipstickStep === 'pulled' && (
                        <TouchableOpacity
                          onPress={() => {
                            soundService.playTap();
                            setDipstickStep('wiped');
                          }}
                          className="w-full py-2.5 bg-amber-500 rounded-xl items-center active:scale-95"
                        >
                          <Text className="text-slate-950 font-bold text-xs">2. Стереть масло сухой ветошью</Text>
                        </TouchableOpacity>
                      )}

                      {dipstickStep === 'wiped' && (
                        <TouchableOpacity
                          onPress={() => {
                            soundService.playBuzzer();
                            setDipstickStep('analyzed');
                          }}
                          className="w-full py-2.5 bg-amber-500 rounded-xl items-center active:scale-95"
                        >
                          <Text className="text-slate-950 font-bold text-xs">3. Оценить капли масла</Text>
                        </TouchableOpacity>
                      )}

                      {dipstickStep === 'analyzed' && (
                        <TouchableOpacity
                          onPress={() => {
                            soundService.playSuccess();
                            setAct1Step(3);
                          }}
                          className="w-full py-3 bg-emerald-600 rounded-xl items-center active:scale-95"
                        >
                          <Text className="text-white font-black text-xs">Зафиксировать козырь №2 (Эмульсия ГБЦ) →</Text>
                        </TouchableOpacity>
                      )}
                    </View>
                  </View>
                )}

                {/* Шаг 3: Стетоскоп ДВС */}
                {act1Step === 3 && (
                  <View className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                    <Text className="text-xs font-bold text-purple-400">3. Акустическая прослушка стетоскопом:</Text>
                    <View className="p-3 bg-slate-900 rounded-xl border border-slate-700 items-center">
                      <Text className="text-xs text-center text-slate-200">
                        {stethoRevved
                          ? '⚠️ 2800 ОБ/МИН: Отчетливый металлический цокот клапанов под нагрузкой!'
                          : '850 ОБ/МИН: Холостой ход, ровный фон.'}
                      </Text>
                    </View>

                    {!stethoRevved ? (
                      <TouchableOpacity
                        onPress={() => {
                          soundService.playRevSound(true);
                          setStethoRevved(true);
                        }}
                        className="w-full py-3 bg-rose-600 rounded-xl items-center active:scale-95"
                      >
                        <Text className="text-white font-black text-xs">Педаль газа! (Перегазовка до 2800 об)</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        onPress={() => {
                          soundService.playSuccess();
                          setAct1Step(4);
                        }}
                        className="w-full py-3 bg-emerald-600 rounded-xl items-center active:scale-95"
                      >
                        <Text className="text-white font-black text-xs">Зафиксировать козырь №3 (Цокот клапанов) →</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Шаг 4: Сверка номера ДВС */}
                {act1Step === 4 && (
                  <View className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
                    <Text className="text-xs font-bold text-sky-400">4. Номерная площадка блока ДВС:</Text>
                    <View className="p-3 bg-slate-900 rounded-xl border border-slate-700 items-center">
                      <Text className="font-mono text-xs text-emerald-400">
                        {engineNumCleaned ? '✓ № 21067-1948201 (Совпадает с ПТС, спила нет)' : 'Площадка покрыта масляным нагаром'}
                      </Text>
                    </View>

                    {!engineNumCleaned ? (
                      <TouchableOpacity
                        onPress={() => {
                          soundService.playTap();
                          setEngineNumCleaned(true);
                        }}
                        className="w-full py-3 bg-sky-500 rounded-xl items-center active:scale-95"
                      >
                        <Text className="text-slate-950 font-black text-xs">Стереть нагар ветошью</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity
                        onPress={() => {
                          soundService.playSuccess();
                          setAct1Step(5);
                        }}
                        className="w-full py-3 bg-emerald-600 rounded-xl items-center active:scale-95"
                      >
                        <Text className="text-white font-black text-xs">Сверить итоги осмотра →</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                )}

                {/* Шаг 5: Итоги осмотра в блокноте */}
                {act1Step === 5 && (
                  <View className="bg-slate-950 p-4 rounded-2xl border border-emerald-500/40 space-y-3">
                    <Text className="text-xs font-bold text-emerald-400 uppercase tracking-wider">
                      📋 Блокнот перекупа (3 козыря):
                    </Text>
                    <View className="space-y-1.5 text-xs text-slate-300">
                      <Text className="text-xs text-slate-200">1. Крыло слева: шпакля 780 мкм (скидка -10 000 ₽)</Text>
                      <Text className="text-xs text-slate-200">2. Щуп: эмульсия антифриза в ГБЦ (скидка -15 000 ₽)</Text>
                      <Text className="text-xs text-slate-200">3. Акустика: стук клапанов под нагрузкой</Text>
                      <Text className="text-xs text-emerald-400 font-bold mt-1">
                        Итоговая цель торга: сбить с 85 000 ₽ до 60 000 ₽!
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => {
                        soundService.playCash();
                        setAct(2);
                      }}
                      className="w-full py-3 bg-emerald-600 rounded-xl items-center active:scale-95 mt-2"
                    >
                      <Text className="text-white font-black text-xs">ПЕРЕЙТИ К ТОРГУ С ДЕДОМ →</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            {/* АКТ 2: ТОРГ В ЧАТЕ */}
            {act === 2 && (
              <View className="space-y-3">
                <View className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex-row justify-between items-center">
                  <View>
                    <Text className="text-[10px] text-slate-400">Текущая цена деда:</Text>
                    <Text className="text-emerald-400 font-mono font-black text-sm">
                      {currentCarPrice.toLocaleString()} ₽
                    </Text>
                  </View>
                  <View className="items-end">
                    <Text className="text-[10px] text-slate-400">Терпение:</Text>
                    <Text className="text-amber-400 font-bold text-xs tracking-wider">
                      {'★'.repeat(Math.max(0, patience))}
                    </Text>
                  </View>
                </View>

                {mikhalychWarning && (
                  <View className="p-2.5 bg-rose-950/90 border border-rose-600 rounded-xl">
                    <Text className="text-xs text-rose-200 font-medium">
                      ⚠️ {mikhalychWarning}
                    </Text>
                  </View>
                )}

                {/* Лента сообщений чата */}
                <View className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2 max-h-40">
                  {chatMessages.map((msg: { sender: string; text: string }, idx: number) => (
                    <Text
                      key={idx}
                      className={`text-xs ${
                        msg.sender === 'player' ? 'text-sky-300 font-bold' : 'text-slate-200'
                      }`}
                    >
                      {msg.text}
                    </Text>
                  ))}
                </View>

                {/* Варианты реплик */}
                {chatStep === 0 && (
                  <View className="space-y-2">
                    {/* Ловушка наглого торга */}
                    <TouchableOpacity
                      onPress={() => {
                        soundService.playBuzzer();
                        setPatience(prev => Math.max(1, prev - 1));
                        setMikhalychWarning('Михалыч: «Осади, салага! Скинь 30к по-братски?! Дед сейчас хлопнет дверью и кинет в ЧС! Дави только козырями!»');
                      }}
                      className="w-full py-2.5 bg-slate-800 border border-slate-700 rounded-xl items-center active:scale-95"
                    >
                      <Text className="text-slate-400 text-xs">«Скинь сразу 30к по-братски, заберу!» (Наглость)</Text>
                    </TouchableOpacity>

                    {/* Козырь №1 */}
                    <TouchableOpacity
                      onPress={() => {
                        soundService.playSuccess();
                        setMikhalychWarning(null);
                        setCurrentCarPrice(75000);
                        setChatStep(1);
                        setChatMessages(prev => [
                          ...prev,
                          { sender: 'player', text: '«Дед, крыло слева шпаклёвано в 780 микрон! Там ведро шпатли, скидывай 10к на малярку!»' },
                          { sender: 'seller', text: '«Ладно, внук об забор зацепил... Скину 10 000 ₽ на жесть. Цена: 75 000 ₽.»' },
                        ]);
                      }}
                      className="w-full py-3 bg-rose-600 rounded-xl items-center active:scale-95 shadow"
                    >
                      <Text className="text-white font-black text-xs">Козырь №1: Шпаклевка крыла 780 мкм (-10 000 ₽)</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {chatStep === 1 && (
                  <TouchableOpacity
                    onPress={() => {
                      soundService.playSuccess();
                      setCurrentCarPrice(60000);
                      setChatStep(2);
                      setChatMessages(prev => [
                        ...prev,
                        { sender: 'player', text: '«На щупе эмульсия антифриза! Прокладку ГБЦ пробило, мотор под шлифовку. 60 000 ₽ и забираю прямо сейчас!»' },
                        { sender: 'seller', text: '«Ох, беда с прокладкой... Ладно, забирай за 60 000 ₽ без лишних разговоров!»' },
                      ]);
                    }}
                    className="w-full py-3 bg-rose-600 rounded-xl items-center active:scale-95 shadow"
                  >
                    <Text className="text-white font-black text-xs">Козырь №2: Эмульсия в моторе (-15 000 ₽)</Text>
                  </TouchableOpacity>
                )}

                {chatStep === 2 && (
                  <TouchableOpacity
                    onPress={() => {
                      soundService.playCash();
                      setAct(3);
                    }}
                    className="w-full py-3 bg-emerald-600 rounded-xl items-center active:scale-95 shadow-lg"
                  >
                    <Text className="text-white font-black text-xs">Оформить покупку за 60 000 ₽ →</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {/* АКТ 3: ГАРАЖ И ПРЕДПРОДАЖКА */}
            {act === 3 && (
              <View className="space-y-3">
                <View className="bg-slate-950 p-3 rounded-2xl border border-slate-800 space-y-2.5">
                  <Text className="text-xs font-bold text-sky-400 uppercase tracking-wider">
                    Предпродажная подготовка:
                  </Text>

                  {/* 1. Снятие сабвуфера */}
                  <TouchableOpacity
                    disabled={subStripped}
                    onPress={() => {
                      soundService.playCash();
                      setSubStripped(true);
                    }}
                    className={`p-2.5 rounded-xl border flex-row justify-between items-center ${
                      subStripped ? 'bg-slate-900 border-slate-800 opacity-50' : 'bg-indigo-950/80 border-indigo-500/50'
                    }`}
                  >
                    <Text className="text-xs text-white">🎵 Снять сабвуфер Pride деда</Text>
                    <Text className="text-xs font-bold text-emerald-400">
                      {subStripped ? '✓ Снят (+7 500 ₽)' : '+7 500 ₽ на карман'}
                    </Text>
                  </TouchableOpacity>

                  {/* 2. Выбор ремонта */}
                  <View className="space-y-1.5 pt-1">
                    <Text className="text-[10px] text-slate-400 font-bold uppercase">Устранение Check Engine:</Text>
                    <TouchableOpacity
                      onPress={() => {
                        soundService.playTap();
                        setRepairChoice('tape');
                      }}
                      className={`p-2 rounded-xl border flex-row justify-between items-center ${
                        repairChoice === 'tape'
                          ? 'bg-rose-950/80 border-rose-500'
                          : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <Text className="text-xs text-slate-200">⚫ Серый путь: Чёрная изолента на приборку</Text>
                      <Text className="text-xs font-mono font-bold text-amber-400">0 ₽ (Риск палева)</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => {
                        soundService.playCash();
                        setRepairChoice('sensor');
                      }}
                      className={`p-2 rounded-xl border flex-row justify-between items-center ${
                        repairChoice === 'sensor'
                          ? 'bg-emerald-950/80 border-emerald-500'
                          : 'bg-slate-900 border-slate-800'
                      }`}
                    >
                      <Text className="text-xs text-slate-200">🟢 Честный путь: Новый датчик детонации</Text>
                      <Text className="text-xs font-mono font-bold text-rose-400">-4 500 ₽ (+Репутация)</Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {subStripped && repairChoice !== 'none' && (
                  <View className="space-y-2">
                    <View className="bg-slate-950 px-3.5 py-2.5 rounded-xl border border-slate-800 flex-row justify-between items-center">
                      <Text className="text-xs text-slate-400">Безопасная цена продажи:</Text>
                      <Text className="text-emerald-400 font-mono font-bold text-sm">
                        {sellingPrice.toLocaleString()} ₽ (+27% навара)
                      </Text>
                    </View>

                    <TouchableOpacity
                      onPress={() => {
                        soundService.playCash();
                        setAct(4);
                      }}
                      className="w-full py-3 bg-emerald-600 rounded-xl items-center active:scale-95 shadow-lg"
                    >
                      <Text className="text-white font-black text-xs">Выставить на продажу за 82 000 ₽ →</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            {/* АКТ 4: ВХОДЯЩИЙ ЗВОНОК */}
            {act === 4 && (
              <View className="space-y-3">
                <View className="bg-slate-950 p-4 rounded-2xl border border-emerald-500/40 space-y-2 items-center">
                  <Text className="text-4xl animate-bounce">👨‍💼</Text>
                  <Text className="text-sm font-black text-white">Сергей Михалыч (Отец дочке)</Text>
                  <Text className="text-xs text-slate-400 text-center">
                    «Ищу первую машину для дочки. Главное, чтоб не встала на трассе!»
                  </Text>
                  <View className="bg-emerald-950 px-3 py-1 rounded-full border border-emerald-500/40 mt-1">
                    <Text className="text-emerald-300 font-mono font-bold text-xs">
                      Предложение: {buyerOffer.toLocaleString()} ₽
                    </Text>
                  </View>
                </View>

                {buyerStep === 0 && (
                  <TouchableOpacity
                    onPress={() => {
                      soundService.playSuccess();
                      setBuyerOffer(78000);
                      setBuyerStep(1);
                    }}
                    className="w-full py-3 bg-sky-500 rounded-xl items-center active:scale-95 shadow"
                  >
                    <Text className="text-slate-950 font-black text-xs">
                      ⭐ 1. Показать чеки на новый датчик и чистое масло (+4 000 ₽)
                    </Text>
                  </TouchableOpacity>
                )}

                {buyerStep === 1 && (
                  <TouchableOpacity
                    onPress={() => {
                      soundService.playSuccess();
                      setBuyerOffer(82000);
                      setBuyerStep(2);
                      setShowAchievement(true);
                    }}
                    className="w-full py-3 bg-amber-500 rounded-xl items-center active:scale-95 shadow"
                  >
                    <Text className="text-slate-950 font-black text-xs">
                      ⚡ 2. Намекнуть: «Срочно едут смотреть перекупы с деньгами» (+4 000 ₽)
                    </Text>
                  </TouchableOpacity>
                )}

                {buyerStep === 2 && (
                  <View className="space-y-2">
                    {showAchievement && (
                      <View className="p-3 bg-amber-950/90 rounded-2xl border border-amber-400 space-y-1 items-center">
                        <Text className="text-xl">🏆 АЧИВКА: «Первая ласточка»</Text>
                        <Text className="text-xs text-amber-200 font-medium text-center">
                          Первая успешная сделка в карьере перекупа!
                        </Text>
                        <View className="w-full pt-1 border-t border-amber-500/30 flex-row justify-between text-[10px]">
                          <Text className="text-slate-300">Купили: 60 000 ₽</Text>
                          <Text className="text-slate-300">Саб: +7 500 ₽</Text>
                          <Text className="text-emerald-400 font-bold">Профит: +25 000 ₽</Text>
                        </View>
                      </View>
                    )}

                    <TouchableOpacity
                      onPress={() => {
                        soundService.playCash();
                        setAct(5);
                      }}
                      className="w-full py-3.5 bg-emerald-600 rounded-xl items-center active:scale-95 shadow-lg"
                    >
                      <Text className="text-white font-black text-xs">
                        Ударить по рукам (Продать за 82 000 ₽) →
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

            {/* АКТ 5: ПОСВЯЩЕНИЕ */}
            {act === 5 && (
              <View className="space-y-3">
                <Text className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                  Имя перекупа в гильдии:
                </Text>
                <TextInput
                  value={playerName}
                  onChangeText={setPlayerName}
                  placeholder="Введите ваше имя или позывной..."
                  placeholderTextColor="#64748b"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white"
                />

                <Text className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
                  Стартовый город:
                </Text>
                <View className="flex-row flex-wrap gap-1.5">
                  {['Новосибирск', 'Екатеринбург', 'Москва', 'Владивосток'].map((c: string) => (
                    <TouchableOpacity
                      key={c}
                      onPress={() => {
                        soundService.playTap();
                        setStartingCity(c);
                      }}
                      className={`px-3 py-1.5 rounded-lg border ${
                        startingCity === c ? 'bg-sky-500 border-sky-400' : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${startingCity === c ? 'text-slate-950' : 'text-slate-300'}`}>
                        {c}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-1">
                  Стартовый бэкграунд:
                </Text>
                <View className="space-y-1.5">
                  {[
                    { key: 'capital', label: '💰 Капитал: +25 000 ₽ к стартовой кассе' },
                    { key: 'tech', label: '🔧 Технарь: Толщиномер 2 уровня' },
                    { key: 'bargain', label: '🤝 Торговец: Навык «Торгаш» 1 уровня' },
                    { key: 'blogger', label: '📹 Блогер: Камера и +150 подписчиков в AvtoBlog' },
                  ].map((b: { key: string; label: string }) => (
                    <TouchableOpacity
                      key={b.key}
                      onPress={() => {
                        soundService.playTap();
                        setSelectedBonus(b.key);
                      }}
                      className={`p-2.5 rounded-xl border ${
                        selectedBonus === b.key ? 'bg-amber-950/80 border-amber-400' : 'bg-slate-950 border-slate-800'
                      }`}
                    >
                      <Text className={`text-xs font-bold ${selectedBonus === b.key ? 'text-amber-300' : 'text-slate-300'}`}>
                        {b.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  disabled={!playerName.trim()}
                  onPress={() => {
                    soundService.playCash();
                    onComplete(playerName.trim(), startingCity, selectedBonus);
                  }}
                  className={`w-full py-3.5 rounded-2xl items-center shadow-lg active:scale-95 mt-2 ${
                    !playerName.trim() ? 'bg-slate-800 opacity-40' : 'bg-emerald-600'
                  }`}
                >
                  <Text className="text-white font-black text-xs tracking-wider">
                    НАЧАТЬ КАРЬЕРУ ПЕРЕКУПА →
                  </Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};
