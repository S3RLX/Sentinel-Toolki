const nodemailer = require('nodemailer'), rateLimit = require('express-rate-limit');
exports.name = 'mail'; exports.description = 'Kirim email via SMTP';
exports.register = api => {
  api.use('/mail', rateLimit({ windowMs: 60000, max: 5 }));
  api.post('/mail', async (q, r) => {
    try {
      const e = process.env;
      if (!e.SMTP_HOST) throw new Error('SMTP belum dikonfigurasi (.env)');
      if (!e.APP_TOKEN) throw new Error('APP_TOKEN wajib diisi di .env');
      if (q.get('x-app-token') !== e.APP_TOKEN) return r.status(401).json({ error: 'Token salah' });
      const { to, subject, text } = q.body;
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to || '')) throw new Error('Alamat tujuan tidak valid');
      const t = nodemailer.createTransport({ host: e.SMTP_HOST, port: +e.SMTP_PORT || 587, secure: e.SMTP_SECURE === 'true', auth: { user: e.SMTP_USER, pass: e.SMTP_PASS } });
      const i = await t.sendMail({ from: e.MAIL_FROM || e.SMTP_USER, to, subject: String(subject || '').slice(0, 200), text: String(text || '').slice(0, 10000) });
      r.json({ ok: true, id: i.messageId });
    } catch (x) { r.status(400).json({ error: x.message }); }
  });
};
