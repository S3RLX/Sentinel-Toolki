const dns = require('dns').promises, net = require('net');
exports.name = 'network'; exports.description = 'DNS, IP intelligence, security headers, geocoding';
const PRIV = /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|::1$|f[cd]|fe80)/i;
const wrap = fn => async (q, r) => { try { r.json(await fn(q)); } catch (e) { r.status(400).json({ error: e.message }); } };
exports.register = api => {
  api.get('/dns', wrap(async q => {
    const { host, type = 'A' } = q.query;
    if (!/^[a-z0-9.-]{1,253}$/i.test(host || '')) throw new Error('Host tidak valid');
    if (!['A', 'AAAA', 'MX', 'TXT', 'NS', 'CNAME'].includes(type)) throw new Error('Tipe tidak didukung');
    return { host, type, records: await dns.resolve(host, type) };
  }));
  api.get('/ipgeo', wrap(async q => {
    const ip = q.query.ip || (q.ip || '').replace('::ffff:', '');
    if (ip && !net.isIP(ip)) throw new Error('IP tidak valid');
    const j = await (await fetch('https://ipwho.is/' + (PRIV.test(ip) ? '' : ip))).json();
    if (j.success === false) throw new Error(j.message);
    return { ip: j.ip, negara: j.country, region: j.region, kota: j.city, lat: j.latitude, lon: j.longitude, isp: j.connection?.isp, asn: j.connection?.asn, zona_waktu: j.timezone?.id };
  }));
  api.get('/headers', wrap(async q => {
    const u = new URL(q.query.url);
    if (!/^https?:$/.test(u.protocol)) throw new Error('Hanya http/https');
    const { address } = await dns.lookup(u.hostname);
    if (PRIV.test(address)) throw new Error('Alamat internal diblokir (anti-SSRF)');
    const r = await fetch(u, { redirect: 'manual', signal: AbortSignal.timeout(8000) });
    const H = ['strict-transport-security', 'content-security-policy', 'x-content-type-options', 'x-frame-options', 'referrer-policy', 'permissions-policy'];
    const checks = H.map(h => ({ header: h, ok: r.headers.has(h) }));
    return { status: r.status, score: checks.filter(c => c.ok).length, total: H.length, checks };
  }));
  const nom = async p => (await fetch('https://nominatim.openstreetmap.org/' + p + '&format=jsonv2', { headers: { 'User-Agent': 'SentinelToolkit/1.0' } })).json();
  api.get('/geocode', wrap(q => nom('search?limit=5&q=' + encodeURIComponent(q.query.q || ''))));
  api.get('/reverse', wrap(q => nom(`reverse?lat=${+q.query.lat}&lon=${+q.query.lon}`)));
};
