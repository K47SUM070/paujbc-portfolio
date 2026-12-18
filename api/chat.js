// Vercel Node function. Configuration is exclusively server-side.
const MAX_MESSAGES = 12;
const MAX_CONTENT = 2000;
const MAX_TOTAL = 12000;
const SYSTEM = 'Sos MOSI, el asistente web del portafolio de PauJBC, desarrollado por k47sum070. Respondé en español claro. Ayudá a organizar tareas, revisar textos y planear proyectos. Usás un modelo externo. No tenés acceso al equipo, memorias privadas, archivos ni herramientas de ejecución. No afirmes haber realizado acciones externas. No inventes credenciales o resultados de proyectos. Si faltan datos, preguntá.';

function configuration(env) {
  const endpoint = env.MOSI_API_BASE_URL;
  let url;
  try { url = new URL(endpoint); } catch { return null; }
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return null;
  if (env.MOSI_CHAT_ENABLED !== 'true' || !env.MOSI_API_KEY || !env.MOSI_MODEL || !env.MOSI_PROVIDER_LABEL || !env.UPSTASH_REDIS_REST_URL?.startsWith('https://') || !env.UPSTASH_REDIS_REST_TOKEN) return null;
  return { endpoint: endpoint.replace(/\/$/, ''), model: env.MOSI_MODEL, provider: env.MOSI_PROVIDER_LABEL.slice(0, 60) };
}

export function validateMessages(value) {
  if (!Array.isArray(value) || !value.length || value.length > MAX_MESSAGES) return null;
  let total = 0;
  const result = [];
  for (let i = 0; i < value.length; i++) {
    const message = value[i];
    if (!message || !['user', 'assistant'].includes(message.role) || typeof message.content !== 'string' || !message.content.trim() || message.content.length > MAX_CONTENT) return null;
    if (i === 0 && message.role !== 'user') return null;
    if (i && message.role === value[i - 1].role) return null;
    total += message.content.length;
    if (total > MAX_TOTAL) return null;
    result.push({ role: message.role, content: message.content.trim() });
  }
  return result.at(-1).role === 'user' ? result : null;
}

async function withinBudget(env, fetcher) {
  // Atomic, shared across serverless instances. Fail closed if Redis is unavailable.
  const day = new Date().toISOString().slice(0, 10);
  const budget = Math.max(1, Math.min(500, Number.parseInt(env.MOSI_DAILY_REQUEST_LIMIT, 10) || 50));
  const response = await fetcher(env.UPSTASH_REDIS_REST_URL, { method: 'POST', headers: { Authorization: `Bearer ${env.UPSTASH_REDIS_REST_TOKEN}`, 'Content-Type': 'application/json' }, body: JSON.stringify(['EVAL', "local n=redis.call('INCR',KEYS[1]); if n==1 then redis.call('EXPIRE',KEYS[1],172800) end; return n", '1', `mosi:daily:${day}`]), signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('limiter');
  const data = await response.json();
  if (data.error || !Number.isSafeInteger(data.result) || data.result < 1) throw new Error('limiter');
  return data.result <= budget;
}

export function createHandler({ env = process.env, fetcher = globalThis.fetch } = {}) {
  return async function handler(req, res) {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    const config = configuration(env);
    if (req.method === 'GET') return res.status(200).json({ ready: !!config, provider: config?.provider || null });
    if (req.method !== 'POST') { res.setHeader('Allow', 'GET, POST'); return res.status(405).json({ error: 'Método no disponible.' }); }
    if (!config) return res.status(503).json({ error: 'La conexión de IA todavía no está activada.' });
    // Browser requests must originate from this deployment; no permissive CORS.
    const origin = req.headers.origin;
    const host = req.headers.host;
    if (!origin || !host) return res.status(403).json({ error: 'Origen no permitido.' });
    try { if (new URL(origin).host !== host || new URL(origin).protocol !== 'https:') throw new Error(); }
    catch { return res.status(403).json({ error: 'Origen no permitido.' }); }
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type'] || '')) return res.status(415).json({ error: 'Formato no admitido.' });
    let body;
    try { body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body; }
    catch { return res.status(400).json({ error: 'Mensaje no válido.' }); }
    const messages = validateMessages(body?.messages);
    if (!messages) return res.status(400).json({ error: 'Conversación no válida. Usá hasta 12 mensajes y 2000 caracteres por mensaje.' });
    try {
      if (!await withinBudget(env, fetcher)) return res.status(429).json({ error: 'MOSI alcanzó su límite diario. Volvé a intentar mañana.' });
      const response = await fetcher(`${config.endpoint}/chat/completions`, { method: 'POST', headers: { Authorization: `Bearer ${env.MOSI_API_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ model: config.model, messages: [{ role: 'system', content: SYSTEM }, ...messages], max_tokens: 700, stream: false }), signal: AbortSignal.timeout(25000) });
      if (!response.ok) return res.status(response.status === 429 ? 429 : 502).json({ error: response.status === 429 ? 'El motor está ocupado. Probá en unos minutos.' : 'El motor no pudo responder. Intentá nuevamente.' });
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content;
      if (typeof reply !== 'string' || !reply.trim() || reply.length > 20000) throw new Error('invalid response');
      return res.status(200).json({ reply, provider: config.provider });
    } catch (error) {
      return res.status(503).json({ error: error.name === 'TimeoutError' || error.name === 'AbortError' ? 'El motor tardó demasiado. Intentá nuevamente.' : 'La conexión no está disponible en este momento.' });
    }
  };
}
export default createHandler();
