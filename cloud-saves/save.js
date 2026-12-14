// POST {provider, authData|accessToken, save:{...}} → сохранить сейв
const { s3Request, authenticate, json, corsPreflight, MAX_SAVE_BYTES } = require('./common');

module.exports.handler = async (event) => {
  try {
    if (event.httpMethod === 'OPTIONS') return corsPreflight();
    let body = event.body;
    if (typeof body === 'string') body = JSON.parse(body || '{}');
    if (!body || typeof body !== 'object') return json(400, { ok: false, error: 'bad_request' });

    const userKey = await authenticate(body);
    if (!userKey) return json(401, { ok: false, error: 'auth' });

    const save = body.save;
    if (!save || typeof save !== 'object') return json(400, { ok: false, error: 'no_save' });

    const payload = JSON.stringify({ ...save, cloudSavedAt: Date.now() });
    if (Buffer.byteLength(payload) > MAX_SAVE_BYTES) return json(413, { ok: false, error: 'too_large' });

    // Серверная предыдущая копия: если новая запись окажется битой/неудачной,
    // старый прогресс можно вернуть из saves/<userKey>.prev.json.
    try {
      const prev = await s3Request('GET', `${userKey}.json`);
      if (prev.status === 200 && prev.body) {
        await s3Request('PUT', `${userKey}.prev.json`, prev.body);
      }
    } catch (e) { /* бэкап best-effort: сохранение важнее */ }

    const r = await s3Request('PUT', `${userKey}.json`, payload);
    if (r.status !== 200) return json(502, { ok: false, error: 'storage' });

    return json(200, { ok: true, savedAt: Date.now() });
  } catch (e) {
    return json(500, { ok: false, error: 'internal' });
  }
};
