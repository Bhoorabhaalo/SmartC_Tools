export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const externalBackend = process.env.COMPILER_BACKEND_URL?.trim();
  return res.status(200).json({
    ok: true,
    compiler: 'SmartC++',
    mode: externalBackend ? 'proxy' : 'vercel-serverless',
  });
}
