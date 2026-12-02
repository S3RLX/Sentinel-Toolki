const { spawn } = require('child_process'), net = require('net'), fs = require('fs'), path = require('path'), g = require('../lib/guard');
exports.name = 'ops'; exports.description = 'Nmap, terminal WebSocket, install paket, HTTP client, ping TCP';
const WS = path.join(__dirname, '..', '..', 'workspace'); fs.mkdirSync(WS, { recursive: true });
if (!fs.existsSync(WS + '/package.json')) fs.writeFileSync(WS + '/package.json', '{"name":"workspace","private":true}');
const PROFILES = { quick: ['-T4', '-F'], top: ['-T4', '--top-ports', '1000'], service: ['-T4', '-sV', '--version-light', '-F'], ping: ['-sn'] };
exports.register = (api, ctx) => {
  api.post('/nmap', g.auth, g.wrap(async q => {
    const { target, profile = 'quick', ack } = q.body;
    if (!ack) throw new Error('Konfirmasi wewenang pemindaian diperlukan');
    const ip = await g.scanTarget(target);
    return { out: await g.run('nmap', [...(PROFILES[profile] || PROFILES.quick), '-oN', '-', ip], { t: 180000 }) };
  }));
  api.post('/pkg', g.auth, g.exec, g.wrap(async q => {
    const { mgr, name } = q.body;
    if (!/^(@[\w.-]+\/)?[\w][\w.@~^<>=-]*$/.test(name || '')) throw new Error('Nama paket tidak valid');
    if (mgr === 'npm') return { out: await g.run('npm', ['install', '--no-audit', '--no-fund', name], { cwd: WS, t: 180000 }) };
    if (mgr === 'pip') return { out: await g.run('python3', ['-m', 'pip', 'install', '--user', name], { cwd: WS, t: 180000 }) };
    throw new Error('Manajer paket tidak didukung');
  }));
  api.get('/ping', g.wrap(async q => {
    const ip = await g.publicOnly(q.query.host), port = +q.query.port || 443, ms = [];
    for (let i = 0; i < 4; i++) { const t = Date.now(); ms.push(await new Promise(r => { const s = net.connect({ host: ip, port, timeout: 3000 }, () => { r(Date.now() - t); s.destroy(); }); s.on('error', () => r(null)); s.on('timeout', () => { r(null); s.destroy(); }); })); }
    return { host: q.query.host, ip, port, ms };
  }));
  api.post('/http', g.auth, g.wrap(async q => {
    const { method = 'GET', url, headers = {}, body } = q.body, u = new URL(url);
    if (!/^https?:$/.test(u.protocol)) throw new Error('Hanya http/https');
    await g.publicOnly(u.hostname); const t = Date.now();
    const r = await fetch(u, { method, headers, body: ['GET', 'HEAD'].includes(method) ? undefined : body, redirect: 'manual', signal: AbortSignal.timeout(15000) });
    return { status: r.status, ms: Date.now() - t, headers: Object.fromEntries(r.headers), body: (await r.text()).slice(0, 20000) };
  }));
  // Terminal: shell dijalankan di workspace/. Linux/macOS memakai `script` untuk pseudo-TTY.
  ctx.ws('/ws/terminal', (ws, req, url) => {
    if (process.env.ENABLE_EXEC !== 'true' || !g.authed(url.searchParams.get('token'))) return ws.close(4001, 'ditolak (cek ENABLE_EXEC & APP_TOKEN)');
    const o = { cwd: WS }, p = process.platform === 'win32' ? spawn('powershell.exe', ['-NoLogo'], o) : process.platform === 'darwin' ? spawn('script', ['-q', '/dev/null', 'bash'], o) : spawn('script', ['-qfc', 'bash', '/dev/null'], o);
    const out = d => ws.readyState === 1 && ws.send(d.toString());
    p.stdout.on('data', out); p.stderr.on('data', out); p.on('error', e => out('\r\n' + e.message + '\r\n'));
    ws.on('message', m => p.stdin.writable && p.stdin.write(m.toString())); ws.on('close', () => p.kill()); p.on('exit', () => ws.close());
  });
};
