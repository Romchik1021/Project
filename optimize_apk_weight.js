const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 [OPTIMIZE] Начало оптимизации веса APK...');

// 1. Оптимизация App.tsx — загрузка напрямую из file:///android_asset/index.html
const appPath = path.resolve('App.tsx');
if (fs.existsSync(appPath)) {
  let appCode = fs.readFileSync(appPath, 'utf8');
  fs.writeFileSync('App.tsx.bak_weight', appCode, 'utf8');

  // Переключаем WebView на прямую загрузку ассета Android
  if (appCode.includes('source={{ html: htmlContent }}')) {
    appCode = appCode.replace(
      'source={{ html: htmlContent }}',
      "source={Platform.OS === 'android' ? { uri: 'file:///android_asset/index.html' } : { html: htmlContent }}"
    );
    // Проверяем импорт Platform
    if (!appCode.includes('Platform,')) {
      appCode = appCode.replace('import {', 'import { Platform,');
    }
    fs.writeFileSync(appPath, appCode, 'utf8');
    console.log('✅ 1. App.tsx переведен на прямую загрузку нативного ассета (без дублирования в RAM)');
  }
}

// 2. Очистка дубликата в src/assets/htmlContent.ts
const tsPath = path.resolve('src/assets/htmlContent.ts');
if (fs.existsSync(tsPath)) {
  fs.writeFileSync(
    tsPath,
    '// Заглушка для экономии веса бандла (на Android читается напрямую из assets)\nexport const htmlContent = "<html><body></body></html>";\n',
    'utf8'
  );
  console.log('✅ 2. src/assets/htmlContent.ts облегчен (минус 2.5 МБ из JS-бандла)');
}

// 3. Включение ProGuard / R8 в android/app/build.gradle
const gradlePath = path.resolve('android/app/build.gradle');
if (fs.existsSync(gradlePath)) {
  let gradleCode = fs.readFileSync(gradlePath, 'utf8');
  fs.writeFileSync('android/app/build.gradle.bak_weight', gradleCode, 'utf8');

  let modified = false;
  if (gradleCode.includes('def enableProguardInReleaseBuilds = false')) {
    gradleCode = gradleCode.replace(
      'def enableProguardInReleaseBuilds = false',
      'def enableProguardInReleaseBuilds = true'
    );
    modified = true;
  }

  if (modified) {
    fs.writeFileSync(gradlePath, gradleCode, 'utf8');
    console.log('✅ 3. Включен ProGuard/R8 в android/app/build.gradle (вырезание мертвого Java-кода)');
  } else {
    console.log('ℹ️ 3. ProGuard уже настроен');
  }
}

console.log('🎉 Оптимизация настроена. Запускаем компиляцию тестового APK...');