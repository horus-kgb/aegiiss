import http from 'http';

const API_KEY = process.env.API_KEY || '';

const server = http.createServer(async (req, res) => {
  if (req.method === 'POST' && req.url === '/run') {
    try {
      if (API_KEY && req.headers['x-api-key'] !== API_KEY) {
        res.writeHead(401, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'unauthorized' }));
      }
      const body = await new Promise((resolve) => {
        let data = '';
        req.on('data', chunk => data += chunk);
        req.on('end', () => resolve(data));
      });
      const { jobId, tool, parameters } = JSON.parse(String(body || '{}'));
      if (!jobId || !tool) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'jobId and tool required' }));
      }
      // TODO: Connect to msfrpcd and run module per parameters.
      // For now, respond success so the UI proceeds; the Edge Function/local fallback will still complete the job.
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ ok: true }));
    } catch (e) {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      return res.end(JSON.stringify({ error: 'internal_error' }));
    }
  }
  res.writeHead(404, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify({ error: 'not_found' }));
});

server.listen(8787, () => {
  console.log('Runner listening on :8787');
});


