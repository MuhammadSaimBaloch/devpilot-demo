import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import express from 'express';
const app = express();
app.disable('x-powered-by');
app.use((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok' }));
    return;
  }
  if (req.url !== '/') {
    res.writeHead(404).end('Not found');
    return;
  }
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(
    '<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>DevPilot sample</title><body style="background:#101824;color:#b7e9d6;font:20px system-ui;padding:12vw"><h1>Hello from DevPilot.</h1><p>This single-container application is running.</p><a style="color:#b7e9d6" href="/health">Health check</a></body></html>',
  );
});
export const server = createServer(app);
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  server.listen(Number(process.env.PORT ?? 3000), '0.0.0.0');
