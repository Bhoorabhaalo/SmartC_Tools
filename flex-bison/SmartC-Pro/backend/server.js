import express from 'express';
import cors from 'cors';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const app = express();
const here = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT) || 4000;
const corsOrigins = process.env.CORS_ORIGIN
  ? process.env.CORS_ORIGIN.split(',').map((s) => s.trim()).filter(Boolean)
  : null;

app.use(cors(corsOrigins ? { origin: corsOrigins } : undefined));
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (req, res) => res.json({ ok: true, compiler: 'SmartC++' }));

app.post('/api/compile', (req, res) => {
  const source = String(req.body?.source || '');
  if (!source.trim()) return res.status(400).json({ error: 'Enter source code first.' });

  const exe = process.platform === 'win32' ? 'smartc-compiler.exe' : 'smartc-compiler';
  const child = spawn(path.join(here, exe), [], { cwd: here });
  let out = '';
  let err = '';
  let settled = false;

  const timer = setTimeout(() => {
    if (settled) return;
    settled = true;
    child.kill('SIGKILL');
    res.status(504).json({ error: 'Compiler execution timed out.' });
  }, 10000);

  child.stdout.on('data', (d) => {
    out += d;
  });
  child.stderr.on('data', (d) => {
    err += d;
  });
  child.on('error', (e) => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    res.status(500).json({
      error: 'Compiler executable not found. Run the build:compiler command first.',
      details: e.message,
    });
  });
  child.on('close', (code) => {
    if (settled) return;
    settled = true;
    clearTimeout(timer);
    try {
      res.status(200).json(JSON.parse(out));
    } catch {
      res.status(500).json({
        error: 'Compiler failed to return valid JSON.',
        details: err || out,
        exitCode: code,
      });
    }
  });
  child.stdin.end(source);
});

app.listen(port, () => console.log(`SmartC Pro API listening on port ${port}`));
