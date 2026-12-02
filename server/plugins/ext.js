const fs = require('fs'), path = require('path'), g = require('../lib/guard');
exports.name = 'ext'; exports.description = 'Pasang tool GitHub pihak ketiga (clone, setup, jalankan) di extensions/';
const EXT = path.join(__dirname, '..', '..', 'extensions'); fs.mkdirSync(EXT, { recursive: true });
const dir = id => { if (!/^[\w.-]+$/.test(id || '') || id.startsWith('.')) throw new Error('ID tidak valid'); return path.join(EXT, id); };
const rd = f => fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '', js = s => { try { return JSON.parse(s); } catch { return {}; } };
function info(id) { const d = dir(id), m = js(rd(d + '/sentinel.json')), p = js(rd(d + '/package.json'));
  const run = m.run || (fs.existsSync(d + '/index.js') ? 'node index.js' : fs.existsSync(d + '/main.py') ? 'python3 main.py' : '');
  return { id, name: m.name || p.name || id, description: m.description || p.description || '', run, readme: rd(d + '/README.md').slice(0, 4000), deps: [fs.existsSync(d + '/package.json') && 'npm', fs.existsSync(d + '/requirements.txt') && 'pip'].filter(Boolean) }; }
exports.register = api => {
  api.get('/ext', g.auth, g.wrap(async () => fs.readdirSync(EXT).filter(x => fs.statSync(path.join(EXT, x)).isDirectory()).map(info)));
  api.post('/ext/install', g.auth, g.exec, g.wrap(async q => {
    const m = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+?)(\.git)?\/?$/.exec((q.body.url || '').trim());
    if (!m) throw new Error('Hanya URL https://github.com/owner/repo'); const id = m[1] + '__' + m[2];
    if (fs.existsSync(dir(id))) throw new Error('Sudah terpasang');
    await g.run('git', ['clone', '--depth', '1', '--', `https://github.com/${m[1]}/${m[2]}.git`, dir(id)]); return info(id); // hanya clone; tidak ada kode yang dijalankan
  }));
  api.post('/ext/setup', g.auth, g.exec, g.wrap(async q => { const d = dir(q.body.id), i = info(q.body.id); let o = '';
    if (i.deps.includes('npm')) o += await g.run('npm', ['install', '--ignore-scripts', '--no-audit', '--no-fund'], { cwd: d, t: 240000 });
    if (i.deps.includes('pip')) o += await g.run('python3', ['-m', 'pip', 'install', '--user', '-r', 'requirements.txt'], { cwd: d, t: 240000 });
    return { out: o || 'Tidak ada dependensi.' }; }));
  api.post('/ext/run', g.auth, g.exec, g.wrap(async q => { const d = dir(q.body.id), p = info(q.body.id).run.split(/\s+/);
    if (!['node', 'python3', 'python'].includes(p[0])) throw new Error('Perintah run tidak didukung: ' + p[0]);
    return { out: await g.run(p[0], [...p.slice(1), ...String(q.body.args || '').split(/\s+/).filter(Boolean)], { cwd: d, t: 30000 }) }; }));
  api.delete('/ext/:id', g.auth, g.exec, g.wrap(q => { fs.rmSync(dir(q.params.id), { recursive: true, force: true }); return { ok: true }; }));
};
