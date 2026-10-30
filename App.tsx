if (!__DEV__) {
  console.log = () => {};
  console.info = () => {};
  console.debug = () => {};
  // console.warn и console.error оставляем для критических перехватов Sentry/crash-отчетов
}

import React, { useRef, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  StatusBar,
  BackHandler,
  ActivityIndicator,
  Image,
} from 'react-native';
import { WebView } from 'react-native-webview';
import * as SplashScreen from 'expo-splash-screen';
import { htmlContent } from './src/assets/htmlContent';

// Предотвращаем автоматическое скрытие системного сплэш-скрина до полной загрузки игры
// SplashScreen.preventAutoHideAsync отключен для мгновенного показа полного постера

export default function App() {
  const webViewRef = useRef<any>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Скрытие сплэш-скрина после загрузки игры или по таймеру
  useEffect(() => {
    // Мгновенно скрываем системную шторку Android, чтобы показать полноэкранный арт (Скрин 2)
    SplashScreen.hideAsync().catch(() => {});
  }, []);

  // Обработка аппаратной кнопки «Назад» на Android
  useEffect(() => {
    const onBackPress = () => {
      if (webViewRef.current) {
        webViewRef.current.injectJavaScript(`
          if (typeof window.navigateBack === 'function') {
            if (window.navHistory && window.navHistory.length > 1) {
              window.navigateBack();
            } else if (window.activeApp && window.activeApp !== 'home') {
              window.navigateBack();
            }
          }
          true;
        `);
        return true;
      }
      return false;
    };

    const sub = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => sub.remove();
  }, []);

  return (
    <View style={styles.container}>
      {/* Скрываем системный статус-бар, чтобы игра отображалась на весь экран без наложений */}
      <StatusBar hidden={true} translucent backgroundColor="transparent" />

      <WebView
        ref={webViewRef}
        originWhitelist={['*']}
        source={{ html: htmlContent, baseUrl: 'file:///android_asset/' }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        allowFileAccess={true}
        allowFileAccessFromFileURLs={true}
        allowUniversalAccessFromFileURLs={true}
        allowsInlineMediaPlayback={true}
        mediaPlaybackRequiresUserAction={false}
        mixedContentMode="always"
        style={styles.webview}
        scalesPageToFit={false}
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        overScrollMode="never"
        onMessage={(event) => {
          try {
            const data = JSON.parse(event.nativeEvent.data);
            if (data?.type === 'EXIT_APP') {
              BackHandler.exitApp();
            }
          } catch (e) {
            // ignore non-json messages
          }
        }}
        onNavigationStateChange={(navState) => {
          setCanGoBack(navState.canGoBack);
        }}
        onLoadEnd={() => {
          setIsLoading(false);
          SplashScreen.hideAsync().catch(() => {});
        }}
        renderError={() => (
          <View style={styles.loadingOverlay}>
            <Image
              source={require('./assets/splash.png')}
              style={styles.splashArt}
              resizeMode="cover"
            />
            <ActivityIndicator size="large" color="#38bdf8" style={styles.spinner} />
          </View>
        )}
      />

      {isLoading && (
        <View style={styles.loadingOverlay}>
          <Image
            source={require('./assets/splash.png')}
            style={styles.splashArt}
            resizeMode="cover"
          />
          <ActivityIndicator size="large" color="#38bdf8" style={styles.spinner} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#030712',
  },
  webview: {
    flex: 1,
    backgroundColor: '#030712',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#030712',
    alignItems: 'center',
    justifyContent: 'center',
  },
  splashArt: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  spinner: {
    position: 'absolute',
    bottom: 50,
  },
});
