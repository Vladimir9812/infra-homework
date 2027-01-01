const express = require('express');
const app = express();

// --- Метрики Prometheus ---

const client = require('@prometheus-io/client');
const collectDefaultMetrics = client.collectDefaultMetrics;

const Registry = client.Registry;
const register = new Registry();

const hist = new client.Histogram({
  name: 'http_request_duration_ms',
  help: 'Duration of HTTP requests in ms',
  labelNames: ['method', 'route', 'code'],
  buckets: [0.1, 5, 15, 50, 100, 200, 300, 400, 500, 1000],
  registers: [register]
});

collectDefaultMetrics({ register });

// --- Метрики Prometheus ---

app.get('/', async (req, res) => {
  const startedAt = performance.now();

  res.once('finish', () => {
    hist.observe(
      { method: req.method, route: '/', code: String(res.statusCode) },
      performance.now() - startedAt,
    );
  });

  res.json({ username: 'admin' });
});

app.get('/metrics', async (_req, res) => {
  res.set('Content-Type', register.contentType);
  res.send(await register.metrics());
});

app.listen(8080, () => {
  console.log('Server listen on port 8080');
});

// Обратите внимание что по умолчанию node.js не завершается по SIGINT (ctrl + c)
process.on('SIGINT', () => {
  console.info("Interrupted")
  process.exit(0)
})
