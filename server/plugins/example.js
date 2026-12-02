// Template plugin: salin file ini, ganti name & route, restart server.
exports.name = 'example'; exports.description = 'Contoh plugin (GET /api/ping)';
exports.register = api => api.get('/ping', (q, r) => r.json({ pong: Date.now() }));
