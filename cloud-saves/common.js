// Общая логика облачных сейвов «Барыга: Автоимперия» (Yandex Cloud Functions)
// Хранение: Object Storage, бакет из env BUCKET, ключ saves/<provider>/<uid>.json
// Никакой телеметрии: только сейв (JSON) + служебные поля savedAt/updatedAt.

const crypto = require('crypto');
const http = require('http');
const https = require('https');

const BUCKET = process.env.BUCKET || 'baryga-game';
const PREFIX = 'saves';
const MAX_SAVE_BYTES = 3670016; // ровно лимит платформы на тело запроса (~3.5 МБ)

// ── Yandex Object Storage (S3), подпись V4 через IAM-токен функции ──
// ВАЖНО: сервис метаданных Yandex Cloud доступен по HTTP (порт 80), не HTTPS.
// Раньше здесь был https.request → ECONNREFUSED 169.254.169.254:443 и 500 internal.
function iamToken() {
  return new Promise((resolve, reject) => {
    const req = http.request({
      host: '169.254.169.254', path: '/computeMetadata/v1/instance/service-accounts/default/token',
      headers: { 'Metadata-Flavor': 'Google' }, timeout: 3000,
    }, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => {
        try { resolve(JSON.parse(d).access_token); } catch (e) { reject(e); }
      });
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('iam timeout')); });
    req.end();
  });
}

async function s3Request(method, key, body) {
  const token = await iamToken();
  return new Promise((resolve, reject) => {
    const req = https.request({
      host: `${BUCKET}.storage.yandexcloud.net`,
      path: `/${PREFIX}/${key}`,
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}),
      },
      timeout: 10000,
    }, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    });
    req.on('error', reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('s3 timeout')); });
    if (body) req.write(body);
    req.end();
  });
}

// ── Верификация Telegram Login Widget (данные виджета) ──
// data-check-string = sorted key=value без hash, HMAC-SHA256 ключ=SHA256(bot_token)
function verifyTelegram(authData) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken) return null;
  const { hash, ...fields } = authData || {};
  if (!hash) return null;
  const checkString = Object.keys(fields).sort()
    .map((k) => `${k}=${fields[k]}`).join('\n');
  const secret = crypto.createHash('sha256').update(botToken).digest();
  const calc = crypto.createHmac('sha256', secret).update(checkString).digest('hex');
  // защита от timing-атак
  if (calc.length !== hash.length || !crypto.timingSafeEqual(Buffer.from(calc), Buffer.from(hash))) return null;
  // свежесть: не старше 30 суток (сессия не должна протухать через день)
  if (!authData.auth_date || Date.now() / 1000 - Number(authData.auth_date) > 2592000) return null;
  return `tg_${authData.id}`;
}

// ── Верификация Yandex OAuth (access_token → login.yandex.ru/info) ──
function verifyYandexToken(accessToken) {
  return new Promise((resolve) => {
    const req = https.request({
      host: 'login.yandex.ru', path: '/info?format=json',
      headers: { Authorization: `OAuth ${accessToken}` }, timeout: 8000,
    }, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => {
        try {
          const info = JSON.parse(d);
          if (res.statusCode === 200 && info.id) resolve(`ya_${info.id}`);
          else resolve(null);
        } catch (e) { resolve(null); }
      });
    });
    req.on('error', () => resolve(null));
    req.on('timeout', () => { req.destroy(); resolve(null); });
    req.end();
  });
}

// ── Вход через Telegram-бота (без oauth.telegram.org) ──
// Игра получает код, бот подтверждает его в чате, сервер подписывает {id, auth_date}
// ключом бота. Подпись живёт 30 дней, как и Login Widget.
function verifyBotSignature(authData) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  if (!botToken || !authData || !authData.id || !authData.auth_date || !authData.signature) return null;
  const check = `tg_bot:${authData.id}:${authData.auth_date}`;
  const calc = crypto.createHmac('sha256', botToken).update(check).digest('hex');
  const sig = String(authData.signature);
  if (calc.length !== sig.length || !crypto.timingSafeEqual(Buffer.from(calc), Buffer.from(sig))) return null;
  if (Date.now() / 1000 - Number(authData.auth_date) > 2592000) return null;
  return `tg_${authData.id}`;
}

// Единая точка: из запроса → userKey или 401-ответ
async function authenticate(body) {
  const p = (body && body.provider) || '';
  if (p === 'telegram') return verifyTelegram(body.authData);
  if (p === 'telegram_bot') return verifyBotSignature(body.authData);
  if (p === 'yandex') return verifyYandexToken(body.accessToken);
  return null;
}

// CORS: ответы должны быть доступны из WebView (origin null) и с любого сайта игры.
// Куки/сессии не используются — авторизация в теле запроса, поэтому '*' безопасен.
const json = (code, obj) => ({
  statusCode: code,
  headers: {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  },
  body: JSON.stringify(obj),
});

const corsPreflight = () => ({
  statusCode: 200,
  headers: {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
  },
  body: '',
});

module.exports = { s3Request, authenticate, json, corsPreflight, MAX_SAVE_BYTES, BUCKET, PREFIX };
