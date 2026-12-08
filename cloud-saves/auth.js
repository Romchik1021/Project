// Вход через Telegram-бота: выдача кода и проверка подтверждения.
// POST {action:'start'} → {ok, code, link}
// POST {action:'status', code} → {ok, status:'pending'|'confirmed'|'expired', auth?}
const crypto = require('crypto');
const { s3Request, json, corsPreflight } = require('./common');

const BOT = process.env.TELEGRAM_BOT_TOKEN;
const TTL_MS = 10 * 60 * 1000;
const KEY = (code) => `auth/codes/${code}.json`;

function sign(id, ts) {
  return crypto.createHmac('sha256', BOT).update(`tg_bot:${id}:${ts}`).digest('hex');
}

exports.handler = async (event) => {
  try {
    if (event.httpMethod === 'OPTIONS') return corsPreflight();
    let body = event.body;
    if (typeof body === 'string') body = JSON.parse(body || '{}');
    if (!body || typeof body !== 'object') return json(400, { ok: false, error: 'bad_request' });

    if (body.action === 'start') {
      if (!BOT) return json(500, { ok: false, error: 'internal' });
      const code = crypto.randomBytes(8).toString('hex');
      const r = await s3Request('PUT', KEY(code), JSON.stringify({ status: 'pending', createdAt: Date.now() }));
      if (r.status !== 200) return json(502, { ok: false, error: 'storage' });
      return json(200, {
        ok: true,
        code,
        link: `https://t.me/Baryga_autoBot?start=${code}`,
        expiresIn: Math.floor(TTL_MS / 1000),
      });
    }

    if (body.action === 'status' && body.code) {
      const code = String(body.code).replace(/[^a-z0-9]/gi, '');
      if (!code) return json(400, { ok: false, error: 'bad_request' });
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
