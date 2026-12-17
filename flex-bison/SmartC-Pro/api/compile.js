import { compileSmartC } from './compilerEngine.js';

const MAX_SOURCE_BYTES = 1024 * 1024; // 1 MB

function applyCors(req, res) {
  const configured = process.env.CORS_ORIGIN;
  if (!configured) return;
  const allowed = configured
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const origin = req.headers?.origin;
  if (allowed.includes('*')) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    return req.body.trim() ? JSON.parse(req.body) : {};
  }
  const chunks = [];
  let totalBytes = 0;
  for await (const chunk of req) {
    totalBytes += chunk.length;
    if (totalBytes > MAX_SOURCE_BYTES) {
      throw Object.assign(new Error('Request payload exceeds 1 MB limit.'), { statusCode: 413 });
    }
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw.trim() ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  applyCors(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const status = err.statusCode || 400;
    return res.status(status).json({ error: err.message || 'Invalid JSON request body.' });
  }

  const source = String(body?.source ?? '');
  if (!source.trim()) {
    return res.status(400).json({ error: 'Enter source code first.' });
  }

  if (Buffer.byteLength(source, 'utf8') > MAX_SOURCE_BYTES) {
    return res.status(413).json({ error: 'Source code exceeds 1 MB limit.' });
  }

  // Optional external C++ compiler backend forwarding if explicitly configured
  const externalBackend = process.env.COMPILER_BACKEND_URL?.trim();
  if (externalBackend) {
    try {
      const target = `${externalBackend.replace(/\/+$/, '')}/api/compile`;
      const upstream = await fetch(target, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source }),
        signal: AbortSignal.timeout(10000),
      });
      const text = await upstream.text();
      let payload;
      try {
        payload = JSON.parse(text);
      } catch {
        return res.status(502).json({ error: 'Upstream compiler returned invalid JSON.' });
      }
      return res.status(upstream.status).json(payload);
    } catch (err) {
      return res.status(502).json({
        error: 'External compiler backend unreachable.',
        details: err.message,
      });
    }
  }

  try {
    const result = compileSmartC(source);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({
      error: 'Internal compiler error.',
      details: err.message,
    });
  }
}
