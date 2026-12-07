// POST {provider, authData|accessToken} → {ok, save} — выгрузить сейв
const { s3Request, authenticate, json, corsPreflight } = require('./common');

module.exports.handler = async (event) => {
  try {
    if (event.httpMethod === 'OPTIONS') return corsPreflight();
    let body = event.body;
    if (typeof body === 'string') body = JSON.parse(body || '{}');
    if (!body || typeof body !== 'object') return json(400, { ok: false, error: 'bad_request' });

    const userKey = await authenticate(body);
    if (!userKey) return json(401, { ok: false, error: 'auth' });

    const r = await s3Request('GET', `${userKey}.json`);
    if (r.status === 404) return json(200, { ok: true, save: null });
    if (r.status !== 200) return json(502, { ok: false, error: 'storage' });

    let save = null;
    try { save = JSON.parse(r.body); } catch (e) { return json(502, { ok: false, error: 'corrupt' }); }

    return json(200, { ok: true, save });
  } catch (e) {
    return json(500, { ok: false, error: 'internal' });
  }
};
