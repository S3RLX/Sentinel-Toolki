const g = require('../lib/guard');
exports.name = 'ai'; exports.description = 'Proxy AI: Anthropic native + semua API kompatibel OpenAI (OpenAI, OpenRouter, Groq, Gemini, Ollama, dll)';
exports.register = api => api.post('/ai', g.auth, g.wrap(async q => {
  const { provider, base, model, key, system, messages } = q.body, e = process.env;
  if (!model) throw new Error('Isi nama model');
  const f = async (url, h, b) => { const r = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json', ...h }, body: JSON.stringify(b), signal: AbortSignal.timeout(120000) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error?.message || j.error || 'HTTP ' + r.status); return j; };
  if (provider === 'anthropic') {
    const j = await f((base || 'https://api.anthropic.com').replace(/\/$/, '') + '/v1/messages', { 'x-api-key': key || e.ANTHROPIC_API_KEY || '', 'anthropic-version': '2023-06-01' }, { model, max_tokens: 2048, system: system || undefined, messages });
    return { text: j.content.map(c => c.text || '').join('') };
  }
  const j = await f((base || 'https://api.openai.com/v1').replace(/\/$/, '') + '/chat/completions', { Authorization: 'Bearer ' + (key || e.AI_API_KEY || 'none') }, { model, messages: [...(system ? [{ role: 'system', content: system }] : []), ...messages] });
  return { text: j.choices?.[0]?.message?.content || '' };
}));
