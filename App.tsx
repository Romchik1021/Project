if (!__DEV__) {
  console.log = () => {};
  console.info = () => {};
  console.debug = () => {};
}

import React, { useRef, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  StatusBar,
  BackHandler,
  Linking,
  Modal,
  Pressable,
  Image,
  Text,
  Animated,
  Easing,
  NativeModules,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as SplashScreen from 'expo-splash-screen';
import Svg, { Circle, Line, G } from 'react-native-svg';
import { htmlContent } from './src/assets/htmlContent';
import AppMetrica from '@appmetrica/react-native-analytics';

const YandexAds = NativeModules.YandexAds;
const SaveTransfer = NativeModules.SaveTransfer;

// Аналитика: принимаем только зарегистрированные события и простые параметры.
const ANALYTICS_EVENTS = new Set([
  'game_loaded',
  'tutorial_completed',
  'day_started',
  'day_completed',
  'ad_requested',
  'ad_rewarded',
  'ad_failed',
]);
const sanitizeAnalyticsParams = (raw: any): Record<string, string | number | boolean> => {
  const out: Record<string, string | number | boolean> = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return out;
  Object.keys(raw).slice(0, 12).forEach((key) => {
    const value = raw[key];
    if (typeof value === 'string') out[String(key).slice(0, 32)] = value.slice(0, 120);
    else if (typeof value === 'number' && Number.isFinite(value)) out[String(key).slice(0, 32)] = value;
    else if (typeof value === 'boolean') out[String(key).slice(0, 32)] = value;
  });
  return out;
};

// OAuth возврат из внешнего браузера: baryga://oauth/<provider>#<данные>.
// Игра при этом НЕ умирает (WebView не покидал страницу) — токен просто инжектим обратно.
// Если deep link пришёл раньше, чем WebView смонтировался — кладём в очередь и шлём при готовности.
let pendingOAuthUrl: string | null = null;

// Домены игры и разбор URL без startsWith-эвристик: «https://romchik1021.github.io.evil.example»
// не должен считаться разрешённым только из-за совпадения префикса.
const GAME_HOSTS = ['romchik1021.github.io', 'baryga-game.website.yandexcloud.net'];
// Облачные функции, к которым игре разрешено ходить через нативный прокси.
const CLOUD_ALLOWED_URLS = [
  'https://functions.yandexcloud.net/d4etoecmad2llsgscqa8', // baryga-save
  'https://functions.yandexcloud.net/d4e94jevqkpkgl71bdib', // baryga-load
  'https://functions.yandexcloud.net/d4e3sqf0sjr549kp296r', // baryga-auth
];
const parseUrlParts = (raw: string) => {
  const m = /^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)([^?#]*)/i.exec(String(raw || '').trim());
  if (!m) return null;
  const protocol = m[1].toLowerCase();
  let host = m[2].toLowerCase();
  const at = host.lastIndexOf('@');
  if (at >= 0) host = host.slice(at + 1);
  if (host.startsWith('[')) host = host.replace(/^\[|\](:\d+)?$/g, '');
  else host = host.replace(/:\d+$/, '');
  return { protocol, host, path: m[3] || '' };
};
const isAllowedOAuthUrl = (raw: string) => {
  const u = parseUrlParts(raw);
  if (!u || u.protocol !== 'https') return null;
  if (u.host === 'oauth.telegram.org' || u.host === 't.me' || u.host === 'telegram.me') return { ...u, kind: 'telegram' };
  if (u.host === 'oauth.yandex.ru' || u.host === 'login.yandex.ru') return { ...u, kind: 'yandex' };
  return null;
};

const handleOAuthDeepLink = (url: string | null, webViewRef: any) => {
  try {
    if (!url || url.indexOf('baryga://oauth/') !== 0) return;
    if (!webViewRef?.current) {
      pendingOAuthUrl = url;
      return;
    }
    const hashIdx = url.indexOf('#');
    const hash = hashIdx >= 0 ? url.slice(hashIdx + 1) : '';
    if (url.indexOf('baryga://oauth/telegram') === 0) {
      const user: Record<string, string> = {};
      hash.split('&').forEach((p) => {
        const eq = p.indexOf('=');
        if (eq > 0) user[decodeURIComponent(p.slice(0, eq))] = decodeURIComponent(p.slice(eq + 1) || '');
      });
      if (user.hash) {
        webViewRef.current.injectJavaScript(
          `window.__onTelegramAuth && window.__onTelegramAuth(${JSON.stringify(user)}); true;`
        );
      }
    } else {
      const m = hash.match(/access_token=([^&]+)/);
      const token = m ? decodeURIComponent(m[1]) : '';
      webViewRef.current.injectJavaScript(
        `window.__onYandexAuth && window.__onYandexAuth(${JSON.stringify(token)}); true;`
      );
    }
  } catch (_) { }
};

// Компонент нативного автомобильного колеса-лоадера (60 FPS на GPU)
function NativeWheelLoader() {
  const spinAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 750,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );
    loop.start();
    return () => loop.stop();
  }, [spinAnim]);

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={wheelStyles.container}>
      {/* Контейнер колеса с тормозным диском и суппортом */}
      <View style={wheelStyles.wheelBox}>
        {/* Неподвижный тормозной диск и красный суппорт */}
        <View style={wheelStyles.caliperOverlay}>
          <View style={wheelStyles.brakeRotor} />
          <View style={wheelStyles.brakeCaliper} />
        </View>

        {/* Вращающаяся шина с диском */}
        <Animated.View style={[wheelStyles.rotatingWheel, { transform: [{ rotate: spin }] }]}>
          <Svg width="64" height="64" viewBox="0 0 100 100">
            <Circle cx="50" cy="50" r="46" fill="none" stroke="#090d16" strokeWidth="8" />
            <Circle cx="50" cy="50" r="42" fill="none" stroke="#334155" strokeWidth="1.8" strokeDasharray="6 3" />
            <Circle cx="50" cy="50" r="37" fill="#0f172a" stroke="#cbd5e1" strokeWidth="2.5" />
            <G stroke="#94a3b8" strokeWidth="3.2" strokeLinecap="round">
              <Line x1="50" y1="16" x2="50" y2="84" />
              <Line x1="16" y1="50" x2="84" y2="50" />
              <Line x1="26" y1="26" x2="74" y2="74" />
              <Line x1="26" y1="74" x2="74" y2="26" />
            </G>
            <Circle cx="50" cy="50" r="11" fill="#020617" stroke="#e2e8f0" strokeWidth="1.5" />
            <Circle cx="50" cy="50" r="3.5" fill="#f59e0b" />
          </Svg>
        </Animated.View>
      </View>

      <Text style={wheelStyles.statusText}>ПРОГРЕВАЕМ МОТОР...</Text>
    </View>
  );
}

export default function App() {
  const webViewRef = useRef<any>(null);
  const saveTransferInFlightRef = useRef(false);
  const [isLoading, setIsLoading] = useState(true);
  // Telegram-вход держим во встроенном WebView: внешний браузер на части телефонов
  // открывается на секунду и сразу возвращает в игру, не давая войти.
  const [oauthUrl, setOauthUrl] = useState<string | null>(null);

  const injectToGame = (script: string) => {
    webViewRef.current?.injectJavaScript(`${script}\ntrue;`);
  };

  // AppMetrica: инициализация один раз за запуск приложения.
  useEffect(() => {
    try {
      AppMetrica.activate({
        apiKey: '3055ad86-fb3f-4ca7-b401-41f0f90024a4',
        sessionTimeout: 120,
        appVersion: '1.0.8',
        appBuildNumber: 124,
      });
      AppMetrica.reportEvent('app_started');
    } catch (error) {
      console.error('AppMetrica initialization failed:', error);
    }
  }, []);

  // Скрытие системной шторки Android для немедленного показа кастомного сплэша
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  // Аппаратная кнопка «Назад» на Android
  useEffect(() => {
    const onBackPress = () => {
      if (webViewRef.current) {
        webViewRef.current.injectJavaScript(`
          (() => {
            if (typeof window.navigateBack !== 'function') return;
            const handled = window.navigateBack();
            const isOnboarding = !!document.querySelector('[class*="z-[100]"]');
            if (handled === false && !isOnboarding && typeof window.__openExitModal === 'function') {
              window.__openExitModal();
            }
          })();
          true;
        `);
        return true;
      }
      return false;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, []);

  // Возврат из OAuth во внешнем браузере через deep link baryga://oauth/...
  useEffect(() => {
    Linking.getInitialURL().then((url) => handleOAuthDeepLink(url, webViewRef)).catch(() => {});
    const sub = Linking.addEventListener('url', (event) => handleOAuthDeepLink(event?.url, webViewRef));
    return () => sub.remove();
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar hidden={true} translucent backgroundColor="transparent" />

      <WebView
        ref={(r) => {
          webViewRef.current = r;
          // Гонка: deep link мог прийти до монтирования WebView — досылаем из очереди
          if (r && pendingOAuthUrl) {
            const url = pendingOAuthUrl;
            pendingOAuthUrl = null;
            handleOAuthDeepLink(url, webViewRef);
          }
        }}
        originWhitelist={['file://*', 'https://romchik1021.github.io', 'https://baryga-game.website.yandexcloud.net']}
        source={{ html: htmlContent, baseUrl: 'file:///android_asset/' }}
        injectedJavaScriptBeforeContentLoaded="window.__DSH_NATIVE_ADS__ = true; true;"
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowFileAccess={true}
        allowFileAccessFromFileURLs={false}
        // Облачные запросы идут через RN-мост (CLOUD_FETCH), поэтому universal-доступ
        // к файлам WebView не нужен: игра читает только свои локальные ассеты.
        allowUniversalAccessFromFileURLs={false}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        mixedContentMode="never"
        style={styles.webview}
        scalesPageToFit={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        overScrollMode="never"
        onShouldStartLoadWithRequest={(request) => {
          // Редирект Яндекс OAuth: после авторизации Яндекс шлёт на redirect_uri
          // (romchik1021.github.io/play/) с токеном в хэше — перехватываем навигацию,
          // возвращаем токен в игру и не даём WebView уйти с локальной страницы.
          // Кастомная схема baryga:// оставлена как запасной вариант.
          const url: string = request.url || '';
          const parts = parseUrlParts(url);
          const isYandexRedirect =
            (parts?.protocol === 'baryga' && parts.host === 'oauth' && parts.path === '/yandex') ||
            (parts?.protocol === 'https' && GAME_HOSTS.includes(parts.host) && parts.path.startsWith('/play/') && url.indexOf('access_token=') !== -1);
          if (isYandexRedirect) {
            const m = url.match(/access_token=([^&]+)/);
            const token = m ? decodeURIComponent(m[1]) : '';
            webViewRef.current?.injectJavaScript(
              `window.__onYandexAuth && window.__onYandexAuth(${JSON.stringify(token)}); true;`
            );
            return false;
          }
          const isAllowedHost =
            parts?.protocol === 'file' ||
            url.startsWith('about:') ||
            (parts?.protocol === 'https' && GAME_HOSTS.includes(parts.host));
          if (/^(https?:|tg:)/i.test(url) && !isAllowedHost) {
            Linking.openURL(url).catch(() => { });
            return false;
          }
          return true;
        }}
        onMessage={async (event) => {
          let data: any;
          try {
            data = JSON.parse(event.nativeEvent.data);
          } catch (e) {
            return; // ignore non-json messages
          }

          if (data?.type === 'TRACK_EVENT') {
            const eventName = String(data?.eventName || '');
            if (ANALYTICS_EVENTS.has(eventName)) {
              try {
                AppMetrica.reportEvent(eventName, sanitizeAnalyticsParams(data?.params));
              } catch (_) {}
            }
            return;
          }

          if (data?.type === 'EXIT_APP') {
            BackHandler.exitApp();
            return;
          }

          if (data?.type === 'OPEN_REVIEW') {
            // Открываем страницу игры в RuStore системным интентом, вне WebView
            Linking.openURL('https://www.rustore.ru/catalog/app/com.baryga.game').catch(() => {});
            return;
          }

          if (data?.type === 'SAVE_FILE_EXPORT' && data.text) {
            if (saveTransferInFlightRef.current) {
              injectToGame(
                `window.__onSaveFileExported && window.__onSaveFileExported(false, "Другая операция с файлом уже выполняется.");`
              );
              return;
            }
            saveTransferInFlightRef.current = true;
            try {
              if (!SaveTransfer?.exportText) {
                throw new Error('save_transfer_unavailable');
              }
              await SaveTransfer.exportText(
                String(data.text),
                String(data.filename || 'baryga-save.baryga')
              );
              injectToGame(
                `window.__onSaveFileExported && window.__onSaveFileExported(true, "Файл сохранения создан.");`
              );
            } catch (e: any) {
              if (String(e?.code || '') === 'cancelled') {
                injectToGame(
                  `window.__onSaveFileExported && window.__onSaveFileExported(false, "Экспорт отменён.");`
                );
              } else {
                const errorMessage = String(e?.code || '') === 'busy'
                  ? 'Файл уже открывается в другом диалоге.'
                  : String(e?.message || 'Не удалось сохранить файл.');
                injectToGame(
                  `window.__onSaveFileExported && window.__onSaveFileExported(false, ${JSON.stringify(errorMessage)});`
                );
              }
            } finally {
              saveTransferInFlightRef.current = false;
            }
            return;
          }

          if (data?.type === 'SAVE_FILE_IMPORT') {
            if (saveTransferInFlightRef.current) {
              injectToGame(
                `window.__onSaveFileImported && window.__onSaveFileImported('', 'baryga-save.baryga', "Другая операция с файлом уже выполняется.");`
              );
              return;
            }
            saveTransferInFlightRef.current = true;
            try {
              if (!SaveTransfer?.importText) {
                throw new Error('save_transfer_unavailable');
              }
              const result = await SaveTransfer.importText();
              injectToGame(
                `window.__onSaveFileImported && window.__onSaveFileImported(${JSON.stringify(
                  String(result?.base64 || '')
                )}, ${JSON.stringify(String(result?.filename || 'baryga-save.baryga'))});`
              );
            } catch (e: any) {
              if (String(e?.code || '') === 'cancelled') {
                injectToGame(
                  `window.__onSaveFileImported && window.__onSaveFileImported('', 'baryga-save.baryga', "Импорт отменён.");`
                );
              } else {
                const errorMessage = String(e?.code || '') === 'busy'
                  ? 'Файл уже открывается в другом диалоге.'
                  : String(e?.message || 'Не удалось прочитать файл.');
                injectToGame(
                  `window.__onSaveFileImported && window.__onSaveFileImported('', 'baryga-save.baryga', ${JSON.stringify(errorMessage)});`
                );
              }
            } finally {
              saveTransferInFlightRef.current = false;
            }
            return;
          }

          if (data?.type === 'OPEN_OAUTH' && data.url) {
            const oauthTarget = String(data.url);
            const validated = isAllowedOAuthUrl(oauthTarget);
            if (!validated) {
              return; // не открываем неожиданные OAuth-ссылки из WebView
            }
            // Telegram открываем внутри приложения: внешний браузер у части устройств
            // закрывается через секунду. Яндекс по-прежнему во внешнем браузере.
            if (validated.kind === 'telegram' && validated.host === 'oauth.telegram.org') {
              setOauthUrl(oauthTarget);
            } else {
              try { await Linking.openURL(oauthTarget); } catch (_) { }
            }
            return;
          }

          if (data?.type === 'CLOUD_FETCH' && data.requestId) {
            const requestId = String(data.requestId);
            const target = String(data.url || '');
            const fail = (msg: string) => injectToGame(
              `window.__onCloudFetchError && window.__onCloudFetchError(${JSON.stringify(requestId)}, ${JSON.stringify(msg)});`
            );
            if (!CLOUD_ALLOWED_URLS.includes(target)) { fail('forbidden'); return; }
            const rawBody = typeof data.body === 'string' ? data.body : null;
            if (rawBody && rawBody.length > 4500000) { fail('too_large'); return; }
            try {
              const resp = await fetch(target, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: rawBody || undefined,
              });
              const text = await resp.text();
              if (text.length <= 150000) {
                injectToGame(
                  `window.__onCloudFetchResponse && window.__onCloudFetchResponse(${JSON.stringify(requestId)}, ${resp.ok}, ${resp.status}, ${JSON.stringify(text)});`
                );
              } else {
                // Большой сейв отдаём чанками, чтобы не упираться в лимит injectJavaScript.
                injectToGame(
                  `window.__onCloudFetchStart && window.__onCloudFetchStart(${JSON.stringify(requestId)}, ${resp.ok}, ${resp.status});`
                );
                const CHUNK = 120000;
                for (let i = 0; i < text.length; i += CHUNK) {
                  injectToGame(
                    `window.__onCloudFetchChunk && window.__onCloudFetchChunk(${JSON.stringify(requestId)}, ${JSON.stringify(text.slice(i, i + CHUNK))});`
                  );
                  await new Promise((r) => setTimeout(r, 8));
                }
                injectToGame(
                  `window.__onCloudFetchEnd && window.__onCloudFetchEnd(${JSON.stringify(requestId)});`
                );
              }
            } catch (e: any) {
              fail(String(e?.message || 'network'));
            }
            return;
          }

          if (data?.type === 'PRELOAD_REWARDED' && data.placement) {
            try {
              if (YandexAds?.loadRewarded) {
                await YandexAds.loadRewarded(data.placement);
              }
            } catch (e) {
              // Предзагрузка не критична: показ всё равно попробует загрузить блок.
            }
            return;
          }

          if (data?.type === 'SHOW_REWARDED' && data.requestId) {
            const { placement, requestId } = data;
            try {
              if (!YandexAds?.showRewarded) {
                throw new Error('ads_unavailable');
              }
              await YandexAds.showRewarded(placement);
              injectToGame(
                `window.__onAdReward && window.__onAdReward(${JSON.stringify(requestId)});`
              );
            } catch (e: any) {
              const errorCode = String(e?.code || '');
              const errorMessage = String(e?.message || '');
              // E_DISMISSED — это раннее закрытие ролика, а не сбой загрузки:
              // приводим его к тому же reason, что и веб-ветка (reward_not_earned).
              const reason = (errorCode === 'E_DISMISSED' || /dismissed without reward/i.test(errorMessage))
                ? 'reward_not_earned'
                : (errorCode || errorMessage || 'ad_error');
              injectToGame(
                `window.__onAdFailed && window.__onAdFailed(${JSON.stringify(
                  requestId
                )}, ${JSON.stringify(reason)});`
              );
            }
          }
        }}
        onLoadEnd={() => {
          setIsLoading(false);
          SplashScreen.hideAsync().catch(() => {});
        }}
        renderError={() => (
          <View style={styles.loadingOverlay}>
            <Image
              source={require('./assets/splash.jpg')}
              style={styles.splashArt}
              resizeMode="contain"
            />
            
          </View>
        )}
      />

      {/* Нативный экран загрузки с крутящимся колесом и постером в оригинальном масштабе */}
      {isLoading && (
        <View style={styles.loadingOverlay}>
          <Image
            source={require('./assets/splash.jpg')}
            style={styles.splashArt}
            resizeMode="contain"
          />
          
        </View>
      )}

      {/* Вход через Telegram: встроенный WebView вместо внешнего браузера */}
      <Modal visible={!!oauthUrl} animationType="slide" onRequestClose={() => setOauthUrl(null)}>
        <View style={styles.oauthScreen}>
          <View style={styles.oauthHeader}>
            <Text style={styles.oauthTitle}>Вход через Telegram</Text>
            <View style={styles.oauthHeaderActions}>
              <Pressable onPress={() => { if (oauthUrl) { Linking.openURL(oauthUrl).catch(() => { }); } setOauthUrl(null); }}>
                <Text style={styles.oauthFallback}>В браузере</Text>
              </Pressable>
              <Pressable onPress={() => setOauthUrl(null)}>
                <Text style={styles.oauthClose}>Закрыть</Text>
              </Pressable>
            </View>
          </View>
          {oauthUrl ? (
            <WebView
              source={{ uri: oauthUrl }}
              javaScriptEnabled={true}
              domStorageEnabled={true}
              setSupportMultipleWindows={false}
              onError={() => {
                setOauthUrl(null);
                injectToGame(
                  `window.__gameToast && window.__gameToast('Telegram не открылся: сеть блокирует oauth.telegram.org. Войдите через Яндекс или включите VPN.', 'warning');`
                );
              }}
              onHttpError={() => {
                setOauthUrl(null);
                injectToGame(
                  `window.__gameToast && window.__gameToast('Telegram вернул ошибку. Войдите через Яндекс или включите VPN.', 'warning');`
                );
              }}
              onShouldStartLoadWithRequest={(req) => {
                const u = req?.url || '';
                if (u.indexOf('baryga://oauth/') === 0) {
                  handleOAuthDeepLink(u, webViewRef);
                  setOauthUrl(null);
                  return false;
                }
                if (u.indexOf('tg://') === 0 || u.indexOf('intent://') === 0) {
                  Linking.openURL(u).catch(() => { });
                  setOauthUrl(null);
                  return false;
                }
                return true;
              }}
              style={styles.oauthWebView}
            />
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const wheelStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 24,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 10,
  },
  wheelBox: {
    width: 64,
    height: 64,
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  caliperOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brakeRotor: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#1e293b',
    borderWidth: 1,
    borderColor: '#334155',
  },
  brakeCaliper: {
    position: 'absolute',
    right: 8,
    top: 13,
    width: 11,
    height: 20,
    backgroundColor: '#e11d48',
    borderRadius: 3,
    shadowColor: '#e11d48',
    shadowOpacity: 0.9,
    shadowRadius: 8,
    elevation: 4,
  },
  rotatingWheel: {
    width: 64,
    height: 64,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#f8fafc',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#070e18',
  },
  webview: {
    flex: 1,
    backgroundColor: '#070e18',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#070e18',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
  },
  splashArt: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  oauthScreen: {
    flex: 1,
    backgroundColor: '#0b1220',
  },
  oauthHeader: {
    paddingTop: 24,
    paddingBottom: 12,
    paddingHorizontal: 16,
    backgroundColor: '#0f172a',
    borderBottomWidth: 1,
    borderBottomColor: '#1e293b',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  oauthTitle: {
    color: '#e2e8f0',
    fontSize: 14,
    fontWeight: '800',
  },
  oauthHeaderActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  oauthFallback: {
    color: '#38bdf8',
    fontSize: 12,
    fontWeight: '700',
  },
  oauthClose: {
    color: '#94a3b8',
    fontSize: 12,
    fontWeight: '700',
  },
  oauthWebView: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
});
