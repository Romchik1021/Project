// Webhook Telegram-бота @Baryga_autoBot: подтверждает вход по коду из игры.
// Настройка: setWebhook с secret_token, заголовок X-Telegram-Bot-Api-Secret-Token.
const https = require('https');
const { s3Request } = require('./common');

const BOT = process.env.TELEGRAM_BOT_TOKEN;
const SECRET = process.env.TELEGRAM_WEBHOOK_SECRET;
const TTL_MS = 10 * 60 * 1000;
const KEY = (code) => `auth/codes/${code}.json`;

function sendMessage(chatId, text) {
  if (!BOT) return Promise.resolve();
  return new Promise((resolve) => {
    const body = JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' });
    const req = https.request({
      host: 'api.telegram.org',
      path: `/bot${BOT}/sendMessage`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
      timeout: 5000,
    }, (res) => { res.on('data', () => { }); res.on('end', resolve); });
    req.on('error', resolve);
    req.on('timeout', () => { req.destroy(); resolve(); });
    req.write(body);
    req.end();
  });
}

function callBotApi(method, payload) {
  if (!BOT) return Promise.resolve({ ok: false, error: 'no_token' });
  return new Promise((resolve) => {
    const body = JSON.stringify(payload || {});
    const req = https.request({
      host: 'api.telegram.org',
      path: `/bot${BOT}/${method}`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) },
      timeout: 8000,
    }, (res) => {
      let d = '';
      res.on('data', (c) => (d += c));
      res.on('end', () => {
        try { resolve(JSON.parse(d)); } catch (e) { resolve({ ok: false, raw: d.slice(0, 200) }); }
      });
    });
    req.on('error', (e) => resolve({ ok: false, error: String(e && e.message) }));
    req.on('timeout', () => { req.destroy(); resolve({ ok: false, error: 'timeout' }); });
    req.write(body);
    req.end();
  });
}

exports.handler = async (event) => {
  try {
    const headers = event.headers || {};
    const got = headers['x-telegram-bot-api-secret-token'] || headers['X-Telegram-Bot-Api-Secret-Token'];
    if (SECRET && got !== SECRET) return { statusCode: 403, body: 'forbidden' };

    let update = event.body;
    if (typeof update === 'string') update = JSON.parse(update || '{}');
    const msg = update && (update.message || update.edited_message);
    if (update && update.admin === 'setup') {
      const res = await callBotApi('setWebhook', {
        url: 'https://functions.yandexcloud.net/d4e3js6vdh9j4fojc112',
        secret_token: SECRET,
        allowed_updates: ['message'],
        drop_pending_updates: true,
      });
      return { statusCode: 200, body: JSON.stringify(res) };
    }
    if (update && update.admin === 'info') {
      const res = await callBotApi('getWebhookInfo', {});
      return { statusCode: 200, body: JSON.stringify(res) };
    }
    if (!msg || !msg.text || !msg.chat) return { statusCode: 200, body: 'ok' };

    const text = String(msg.text).trim();
    const m = text.match(/^\/start(?:@\w+)?(?:\s+([a-z0-9]+))?/i);
    if (!m || !m[1]) {
      await sendMessage(msg.chat.id, 'Откройте игру «Барыга: Автоимперия» и нажмите «Через Telegram» — я пришлю код сюда.');
      return { statusCode: 200, body: 'ok' };
    }

    const code = m[1].toLowerCase();
    const key = KEY(code);
    const r = await s3Request('GET', key);
    if (r.status !== 200) {
      await sendMessage(msg.chat.id, 'Код не найден или истёк. Вернитесь в игру и нажмите «Через Telegram» заново.');
      return { statusCode: 200, body: 'ok' };
    }

    let data;
    try { data = JSON.parse(r.body); } catch (e) { data = {}; }
    if (data.id) {
      await sendMessage(msg.chat.id, 'Этот код уже использован. Вернитесь в игру.');
      return { statusCode: 200, body: 'ok' };
    }
    if (Date.now() - Number(data.createdAt || 0) > TTL_MS) {
      await sendMessage(msg.chat.id, 'Код истёк (10 минут). Нажмите «Через Telegram» в игре ещё раз.');
      return { statusCode: 200, body: 'ok' };
    }

    const from = msg.from || {};
    const payload = JSON.stringify({
      status: 'confirmed',
      createdAt: data.createdAt,
      confirmedAt: Date.now(),
      id: from.id,
      first_name: from.first_name || '',
      username: from.username || '',
    });
    const w = await s3Request('PUT', key, payload);
    if (w.status !== 200) {
      await sendMessage(msg.chat.id, 'Не удалось подтвердить вход. Попробуйте ещё раз через минуту.');
      return { statusCode: 200, body: 'ok' };
    }

    await sendMessage(msg.chat.id, '✅ Вход подтверждён. Вернитесь в игру — облачное сохранение уже доступно.');
    return { statusCode: 200, body: 'ok' };
  } catch (e) {
    return { statusCode: 200, body: 'ok' };
  }
};
