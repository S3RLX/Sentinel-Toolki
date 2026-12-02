require('dotenv').config();
const express = require('express'), helmet = require('helmet'), path = require('path'), fs = require('fs');
const rateLimit = require('express-rate-limit');
const app = express(), api = express.Router(), plugins = [];
app.use(helmet({ contentSecurityPolicy: false })); // CDN ikon/peta; ketatkan CSP saat deploy
app.use(express.json({ limit: '100kb' }));
app.use('/api', rateLimit({ windowMs: 60000, max: 60 }));
// Auto-load: setiap file di server/plugins/*.js = satu modul backend
for (const f of fs.readdirSync(path.join(__dirname, 'plugins')).filter(f => f.endsWith('.js'))) {
  const p = require('./plugins/' + f); p.register(api);
  plugins.push({ name: p.name, description: p.description });
}
api.get('/plugins', (q, r) => r.json(plugins));
app.use('/api', api);
app.use(express.static(path.join(__dirname, '..', 'public')));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Sentinel Toolkit: http://localhost:${port}  (${plugins.length} plugin)`));
