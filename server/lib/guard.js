const dns = require('dns').promises, { execFile } = require('child_process');
const PRIV = /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.|::1$|f[cd]|fe80)/i;
exports.authed = t => !!process.env.APP_TOKEN && t === process.env.APP_TOKEN;
exports.auth = (q, r, n) => exports.authed(q.get('x-app-token')) ? n() : r.status(401).json({ error: 'APP_TOKEN salah atau belum diatur di .env' });
exports.exec = (q, r, n) => process.env.ENABLE_EXEC === 'true' ? n() : r.status(403).json({ error: 'Fitur eksekusi nonaktif. Set ENABLE_EXEC=true di .env' });
exports.wrap = fn => async (q, r) => { try { r.json(await fn(q)); } catch (e) { r.status(400).json({ error: e.message }); } };
exports.run = (cmd, args, o = {}) => new Promise((res, rej) => execFile(cmd, args, { timeout: o.t || 120000, maxBuffer: 4e6, cwd: o.cwd, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } },
  (e, so, se) => e && e.code === 'ENOENT' ? rej(new Error(cmd + ' belum terpasang di server')) : res((so || '') + (se || '') + (e && !so && !se ? e.message : ''))));
const resolve = async h => { if (!/^[a-z0-9][a-z0-9.:-]{0,252}$/i.test(h || '')) throw new Error('Target tidak valid'); return (await dns.lookup(h)).address; };
exports.publicOnly = async h => { const a = await resolve(h); if (PRIV.test(a) && process.env.ALLOW_PRIVATE !== 'true') throw new Error('Alamat internal diblokir (ALLOW_PRIVATE=true untuk mengizinkan)'); return a; };
exports.scanTarget = async h => { // nmap: hanya jaringan privat/localhost atau target yang didaftarkan pemilik
  const a = await resolve(h), ok = (process.env.ALLOWED_TARGETS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (PRIV.test(a) || ok.includes(h) || ok.includes(a)) return a;
  throw new Error('Target publik hanya boleh dipindai jika terdaftar di ALLOWED_TARGETS (.env)');
};
