const tls = require('tls'), g = require('../lib/guard');
exports.name = 'intel'; exports.description = 'Cuaca, ancaman botnet, kabel bawah laut, CVE, RDAP, TLS';
const cache = new Map(), cached = async (k, ttl, fn) => { const c = cache.get(k); if (c && Date.now() - c.t < ttl) return c.v; const v = await fn(); cache.set(k, { t: Date.now(), v }); return v; };
const J = async (u, o) => { const r = await fetch(u, { signal: AbortSignal.timeout(20000), ...o }); if (!r.ok) throw new Error(new URL(u).host + ' membalas HTTP ' + r.status); return r.json(); };
exports.register = api => {
  api.get('/weather', g.wrap(async q => { const lat = +q.query.lat, lon = +q.query.lon; if (!isFinite(lat) || !isFinite(lon)) throw new Error('Koordinat tidak valid');
    return J(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`); }));
  // Data nyata: server C2 botnet aktif (Feodo Tracker, abuse.ch) dikelompokkan per negara. Bukan serangan real-time.
  api.get('/threats', g.wrap(() => cached('thr', 36e5, async () => {
    const [f, c] = await Promise.all([J('https://feodotracker.abuse.ch/downloads/ipblocklist.json'), J('https://restcountries.com/v3.1/all?fields=cca2,latlng')]);
    if (!Array.isArray(f)) throw new Error('Format feed tidak dikenali');
    const ll = Object.fromEntries(c.filter(x => x.latlng?.length).map(x => [x.cca2, x.latlng])), by = {};
    for (const e of f) { if (!ll[e.country]) continue; const b = (by[e.country] ??= { country: e.country, lat: ll[e.country][0], lng: ll[e.country][1], count: 0, malware: new Set() }); b.count++; b.malware.add(e.malware); }
    return Object.values(by).map(x => ({ ...x, malware: [...x.malware] }));
  })));
  api.get('/cables', g.wrap(() => cached('cab', 864e5, () => J('https://www.submarinecablemap.com/api/v3/cable/cable-geo.json')))); // data TeleGeography (CC BY-NC-SA)
  api.get('/cve', g.wrap(async q => { const j = await J('https://services.nvd.nist.gov/rest/json/cves/2.0?resultsPerPage=5&keywordSearch=' + encodeURIComponent(q.query.q || ''));
    return { text: j.vulnerabilities.map(({ cve: c }) => `${c.id}  CVSS ${c.metrics?.cvssMetricV31?.[0]?.cvssData?.baseScore ?? '-'}  (${c.published?.slice(0, 10)})\n  ${(c.descriptions.find(d => d.lang === 'en')?.value || '').slice(0, 300)}`).join('\n\n') || 'Tidak ada hasil' }; }));
  api.get('/rdap', g.wrap(async q => { if (!/^[a-z0-9.-]{3,253}$/i.test(q.query.d || '')) throw new Error('Domain tidak valid'); const j = await J('https://rdap.org/domain/' + q.query.d);
    return { text: `Domain: ${j.ldhName}\nStatus: ${(j.status || []).join(', ')}\nNameserver: ${(j.nameservers || []).map(n => n.ldhName).join(', ')}\n` + (j.events || []).map(e => `${e.eventAction}: ${e.eventDate}`).join('\n') }; }));
  api.get('/tls', g.wrap(async q => { const host = q.query.host, ip = await g.publicOnly(host);
    return new Promise((res, rej) => { const s = tls.connect({ host: ip, port: 443, servername: host, timeout: 6000 }, () => { const c = s.getPeerCertificate();
      res({ text: `Subjek: ${c.subject?.CN}\nPenerbit: ${c.issuer?.O}\nBerlaku: ${c.valid_from} s/d ${c.valid_to}\nSisa hari: ${Math.floor((new Date(c.valid_to) - Date.now()) / 864e5)}\nProtokol: ${s.getProtocol()}\nSAN: ${c.subjectaltname}` }); s.end(); });
      s.on('error', rej); s.on('timeout', () => { rej(new Error('Timeout')); s.destroy(); }); }); }));
};
