// Вход через Telegram-бота: выдача кода и проверка подтверждения.
// POST {action:'start'} → {ok, code, link}
// POST {action:'status', code} → {ok, status:'pending'|'confirmed'|'expired', auth?}
const crypto = require('crypto');
const { s3Request, json, corsPreflight } = require('./common');

const BOT = process.env.TELEGRAM_BOT_TOKEN;
const TTL_MS = 5 * 60 * 1000;
const KEY = (code) => `auth/codes/${code}.json`;
const CODE_RE = /^\d{8}$/;
// Анти-брутфорс: 8-значный код + лимиты запросов с одного IP (за окно 60 с).
// Клиент опрашивает status раз в 2.5 с (~24/мин), поэтому лимит 60/мин его не задевает.
const RATE_LIMITS = {
  start: { limit: 5, windowMs: 60 * 1000 },
  confirm: { limit: 20, windowMs: 60 * 1000 },
  status: { limit: 60, windowMs: 60 * 1000 },
};

function clientIp(event) {
  const rc = event && event.requestContext && event.requestContext.identity;
  const raw = (rc && (rc.sourceIp || rc.source_ip))
    || (event && event.headers && (event.headers['x-forwarded-for'] || event.headers['X-Forwarded-For']))
    || '';
  return String(raw).split(',')[0].trim() || 'unknown';
}

async function allowRate(event, action, limit, windowMs) {
  const ip = clientIp(event);
  const id = crypto.createHash('sha256').update(`${ip}|${action}`).digest('hex').slice(0, 32);
  const key = `auth/rl/${id}.json`;
  const now = Date.now();
  let rec = { windowStart: now, count: 0 };
  const r = await s3Request('GET', key);
  if (r.status === 200) {
    try {
      const prev = JSON.parse(r.body);
      if (prev && now - Number(prev.windowStart || 0) < windowMs) {
        rec = { windowStart: Number(prev.windowStart) || now, count: Math.max(0, Number(prev.count) || 0) };
      }
    } catch (e) { /* повреждённый счётчик — начинаем окно заново */ }
  }
  if (rec.count >= limit) return false;
  rec.count += 1;
  await s3Request('PUT', key, JSON.stringify(rec));
  return true;
}

function sign(id, ts) {
  return crypto.createHmac('sha256', BOT).update(`tg_bot:${id}:${ts}`).digest('hex');
}

// Подпись initData из Telegram Mini App: секрет = HMAC_SHA256("WebAppData", bot_token),
// затем HMAC_SHA256(секрет, отсортированная строка key=value без hash).
function verifyInitData(initData) {
  try {
    const params = new URLSearchParams(String(initData || ''));
    const hash = params.get('hash') || '';
    params.delete('hash');
    if (!hash) return null;
    const dataCheck = Array.from(params.entries())
      .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
      .map(([k, v]) => `${k}=${v}`)
      .join('\n');
    const secret = crypto.createHmac('sha256', 'WebAppData').update(BOT).digest();
    const calc = crypto.createHmac('sha256', secret).update(dataCheck).digest('hex');
    if (calc.length !== hash.length || !crypto.timingSafeEqual(Buffer.from(calc), Buffer.from(hash))) return null;
    const authDate = Number(params.get('auth_date') || 0);
    if (!authDate || Date.now() / 1000 - authDate > 2592000) return null;
    let user;
    try { user = JSON.parse(params.get('user') || '{}'); } catch (e) { return null; }
    if (!user || !user.id) return null;
    return user;
  } catch (e) {
    return null;
  }
}

exports.handler = async (event) => {
  try {
    if (event.httpMethod === 'OPTIONS') return corsPreflight();
    let body = event.body;
    if (typeof body === 'string') body = JSON.parse(body || '{}');
    if (!body || typeof body !== 'object') return json(400, { ok: false, error: 'bad_request' });

    const action = String(body.action || '');
    if (!RATE_LIMITS[action]) return json(400, { ok: false, error: 'bad_request' });
    const rl = RATE_LIMITS[action];
    if (!(await allowRate(event, action, rl.limit, rl.windowMs))) {
      return json(429, { ok: false, error: 'rate_limited' });
    }

    if (body.action === 'start') {
      if (!BOT) return json(500, { ok: false, error: 'internal' });
      const code = String(crypto.randomInt(10000000, 100000000));
      const r = await s3Request('PUT', KEY(code), JSON.stringify({ status: 'pending', createdAt: Date.now() }));
      if (r.status !== 200) return json(502, { ok: false, error: 'storage' });
      return json(200, {
        ok: true,
        code,
        link: `https://t.me/Baryga_autoBot/app?startapp=${code}`,
        expiresIn: Math.floor(TTL_MS / 1000),
      });
    }

    if (body.action === 'confirm' && body.code && body.initData) {
      const user = verifyInitData(body.initData);
      if (!user) return json(401, { ok: false, error: 'auth' });
      const code = String(body.code).replace(/[^a-z0-9]/gi, '');
      if (!CODE_RE.test(code)) return json(400, { ok: false, error: 'bad_request' });
      const r = await s3Request('GET', KEY(code));
      if (r.status === 404) return json(404, { ok: false, error: 'expired' });
      if (r.status !== 200) return json(502, { ok: false, error: 'storage' });
      let data;
      try { data = JSON.parse(r.body); } catch (e) { return json(502, { ok: false, error: 'corrupt' }); }
      if (Date.now() - Number(data.createdAt || 0) > TTL_MS) {
        await s3Request('DELETE', KEY(code));
        return json(404, { ok: false, error: 'expired' });
      }
      // Код подтверждается один раз: повторный confirm тем же Telegram-пользователем
      // идемпотентен, другим пользователем — отклоняется.
      if (data.id) {
        if (String(data.id) === String(user.id)) return json(200, { ok: true, already: true });
        return json(409, { ok: false, error: 'used' });
      }
      const payload = JSON.stringify({
        status: 'confirmed',
        createdAt: data.createdAt,
        confirmedAt: Date.now(),
        id: user.id,
        first_name: user.first_name || '',
        username: user.username || '',
      });
      const w = await s3Request('PUT', KEY(code), payload);
      if (w.status !== 200) return json(502, { ok: false, error: 'storage' });
      return json(200, { ok: true });
    }

    if (body.action === 'status' && body.code) {
      const code = String(body.code).replace(/[^a-z0-9]/gi, '');
      if (!CODE_RE.test(code)) return json(400, { ok: false, error: 'bad_request' });
      const r = await s3Request('GET', KEY(code));
      if (r.status === 404) return json(200, { ok: true, status: 'expired' });
      if (r.status !== 200) return json(502, { ok: false, error: 'storage' });
      let data;
      try { data = JSON.parse(r.body); } catch (e) { return json(502, { ok: false, error: 'corrupt' }); }
      const age = Date.now() - Number(data.createdAt || 0);
      if (age > TTL_MS) {
        await s3Request('DELETE', KEY(code));
        return json(200, { ok: true, status: 'expired' });
      }
      if (!data.id) return json(200, { ok: true, status: 'pending' });
      const ts = Math.floor(Date.now() / 1000);
      const auth = {
        id: data.id,
        first_name: data.first_name || '',
        username: data.username || '',
        auth_date: ts,
        signature: sign(data.id, ts),
      };
      await s3Request('DELETE', KEY(code));
      return json(200, { ok: true, status: 'confirmed', auth });
    }

    return json(400, { ok: false, error: 'bad_request' });
  } catch (e) {
    return json(500, { ok: false, error: 'internal' });
  }
};
