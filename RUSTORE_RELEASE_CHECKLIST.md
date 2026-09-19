# Чек-лист подготовки и публикации в RuStore
## Проект: «Барыга: Автоимперия»

Документ содержит полный перечень задач, технических правок и требований для успешного прохождения модерации и публикации игры в RuStore.

---

### 🔴 ЭТАП 1: Критические технические исправления (Блокеры модерации)

#### 1.1. Создание и настройка релизного ключа (`release.keystore`)
> **Проблема**: Текущий релизный билд подписан отладочным ключом `debug.keystore`. RuStore автоматически отклоняет такие сборки.
- [ ] Сгенерировать ключ через `keytool`:
  ```bash
  keytool -genkeypair -v -storetype PKCS12 -keystore release.keystore -alias baryga-key -keyalg RSA -keysize 2048 -validity 10000
  ```
- [ ] Поместить `release.keystore` в папку `android/app/`.
- [ ] Добавить в `android/gradle.properties` переменные (или настроить безопасно):
  ```properties
  MYAPP_RELEASE_STORE_FILE=release.keystore
  MYAPP_RELEASE_KEY_ALIAS=baryga-key
  MYAPP_RELEASE_STORE_PASSWORD=***
  MYAPP_RELEASE_KEY_PASSWORD=***
  ```
- [ ] Настроить `signingConfigs.release` в `android/app/build.gradle`:
  ```groovy
  signingConfigs {
      release {
          if (project.hasProperty('MYAPP_RELEASE_STORE_FILE')) {
              storeFile file(MYAPP_RELEASE_STORE_FILE)
              storePassword MYAPP_RELEASE_STORE_PASSWORD
              keyAlias MYAPP_RELEASE_KEY_ALIAS
              keyPassword MYAPP_RELEASE_KEY_PASSWORD
          }
      }
  }
  buildTypes {
      release {
          signingConfig signingConfigs.release
          ...
      }
  }
  ```

#### 1.2. Очистка разрешений в `AndroidManifest.xml`
> **Проблема**: Наличие `SYSTEM_ALERT_WINDOW`, `READ_EXTERNAL_STORAGE` и `WRITE_EXTERNAL_STORAGE` вызывает автоматическое подозрение антивируса RuStore и отказ модерации.
- [ ] Удалить из `android/app/src/main/AndroidManifest.xml`:
  ```xml
  <uses-permission android:name="android.permission.SYSTEM_ALERT_WINDOW"/>
  <uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" .../>
  <uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" .../>
  ```
- [ ] Оставить только необходимые разрешения:
  ```xml
  <uses-permission android:name="android.permission.INTERNET"/>
  <uses-permission android:name="android.permission.VIBRATE"/>
  ```
- [ ] Отключить `android:usesCleartextTraffic="true"` (поставить `false` либо удалить, так как игра работает автономно).

#### 1.3. Политика конфиденциальности (Privacy Policy)
> **Требование RuStore**: Обязательная публичная ссылка при заполнении карточки приложения.
- [ ] Подготовить текст политики на русском языке (соответствие 152-ФЗ: отсутствие сбора персональных данных, сохранение данных локально на устройстве).
- [ ] Опубликовать документ на бесплатном хостинге (Telegra.ph, GitHub Pages или личный сайт).

---

### 🟡 ЭТАП 2: Оптимизация сборки под RuStore

#### 2.1. Сборка формата Android App Bundle (.aab)
> **Цель**: Уменьшить размер скачивания с 98 МБ до ~30-35 МБ.
- [ ] Выполнить сборку AAB:
  ```powershell
  cd android
  .\gradlew.bat bundleRelease
  ```
- [ ] Итоговый файл для загрузки в консоль RuStore:
  `android/app/build/outputs/bundle/release/app-release.aab`

#### 2.2. Проверка версионирования
- [ ] В `app.json` и `build.gradle`:
  - `version`: "1.0.0"
  - `versionCode`: 1 (для каждого нового обновления инкрементировать на +1).

---

### 🟢 ЭТАП 3: Предрелизный тест (QA)

- [ ] **Тест оффлайн-режима**: включить режим «В самолёте», запустить игру, убедиться, что всё загружается (шрифты, иконки, графика авто).
- [ ] **Тест сохранений**: купить авто, протюнинговать, выгрузить игру из памяти смартфона, зайти снова — убедиться в сохранении данных.
- [ ] **Тест аппаратной кнопки «Назад»**: проверить поведение при выходе в меню и на главном экране.
- [ ] **Тест разных разрешений**: проверить отображение на смартфонах с вырезом («чёлкой») и нестандартным соотношением сторон.

---

### 🔵 ЭТАП 4: Маркетинговые материалы для RuStore Консоли

Подготовить перед созданием черновика в RuStore:

1. **Иконка**: 512 × 512 px, PNG (без скруглений, система скруглит сама).
2. **Скриншоты геймплея**: от 4 до 10 штук в портретной ориентации (от 720px):
   - Авторынок (карточки автомобилей)
   - Осмотр кузова толщиномером (Blueprint HUD)
   - Эндоскопия двигателя
   - Гараж и тюнинг
   - Блог перекупа и доска контрактов
3. **Промо-баннер**: 1440 × 720 px (горизонтальный постер для витрины).
4. **Название**: до 50 символов (например: *Барыга: Автоимперия — Симулятор перекупа*).
5. **Краткое описание**: до 80 символов.
6. **Полное описание**: до 4000 символов (фичи, механики, атмосфера).
7. **Возрастной рейтинг**: заполнить опросник (рекомендуется категория **12+** или **16+**).

---

### 🚀 Порядок действий на завтра:
1. Отредактировать `AndroidManifest.xml` (убрать лишние permissions).
2. Сгенерировать `release.keystore` и настроить `build.gradle`.
3. Собрать финальный `.aab` и `.apk`.
4. Подготовить текст политики конфиденциальности.
5. Загрузить билд в консоль RuStore на модерацию.
