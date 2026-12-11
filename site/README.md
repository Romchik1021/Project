# Сайт игры и app-ads.txt

Этот каталог — готовый статический сайт для GitHub Pages.

## Публикация через GitHub Pages

1. Создай публичный репозиторий **`Romchik1021.github.io`**.
2. Загрузи в корень репозитория файлы:
   - `index.html`
   - `privacy.html`
   - `app-ads.txt`
   - `icon.png`
3. Открой **Settings → Pages**.
4. Source: **Deploy from a branch**.
5. Branch: **main**, folder: **/(root)**.
6. Сохрани и дождись публикации.

Сайт будет доступен по адресу:

```text
https://romchik1021.github.io/
```

`app-ads.txt`:

```text
https://romchik1021.github.io/app-ads.txt
```

## app-ads.txt

Открой `app-ads.txt` и вставь точные строки из кабинетов:

- Яндекс РСЯ — настройки приложения / app-ads.txt;
- VK Реклама — партнёрские данные приложения.

Не добавляй сети, с которыми не работаешь.

## Wiki перекупа

- GitHub Pages: `https://romchik1021.github.io/wiki.html`
- Зеркало Яндекс: `https://baryga-game.website.yandexcloud.net/wiki.html`

Страница `wiki.html` — словарь сокращений, автомобильного сленга, дефектов, аукционов и формул. При обновлении сайта загружать её вместе с `index.html`, `guide.html` и `sitemap.xml`.

## RuStore

В карточке приложения укажи сайт разработчика:

```text
https://romchik1021.github.io/
```

После публикации проверь, что файл открывается без авторизации:

```text
https://romchik1021.github.io/app-ads.txt
```

## Важно

- `app-ads.txt` должен быть именно в **корне домена**, а не внутри подпапки.
- Репозиторий должен быть **публичным**, иначе GitHub Pages не отдаст файл.
- Не добавляй в сайт API-ключи, keystore и другие секреты.
