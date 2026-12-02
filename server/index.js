require('dotenv').config();
const express = require('express'), helmet = require('helmet'), path = require('path'), fs = require('fs'), http = require('http');
const rateLimit = require('express-rate-limit'), { WebSocketServer } = require('ws');
const app = express(), api = express.Router(), plugins = [], wsRoutes = {};
app.use(helmet({ contentSecurityPolicy: false })); // CDN ikon/peta/globe; ketatkan CSP saat deploy
app.use(express.json({ limit: '200kb' }));
app.use('/api', rateLimit({ windowMs: 60000, max: 90 }));
const ctx = { ws: (p, h) => (wsRoutes[p] = h) }; // plugin dapat mendaftarkan endpoint WebSocket
for (const f of fs.readdirSync(path.join(__dirname, 'plugins')).filter(f => f.endsWith('.js'))) {
  const p = require('./plugins/' + f); p.register(api, ctx);
  plugins.push({ name: p.name, description: p.description });
}
api.get('/plugins', (q, r) => r.json(plugins));
app.use('/api', api);
app.use(express.static(path.join(__dirname, '..', 'public')));
const server = http.createServer(app), wss = new WebSocketServer({ noServer: true });
server.on('upgrade', (req, sock, head) => {
  const url = new URL(req.url, 'http://x'), h = wsRoutes[url.pathname];
  if (!h || (req.headers.origin && new URL(req.headers.origin).host !== req.headers.host)) return sock.destroy(); // anti cross-site WS
  wss.handleUpgrade(req, sock, head, ws => h(ws, req, url));
});
const port = process.env.PORT || 3000, host = process.env.HOST || '127.0.0.1';
server.listen(port, host, () => console.log(`Sentinel Toolkit: http://${host}:${port} (${plugins.length} plugin)`));
