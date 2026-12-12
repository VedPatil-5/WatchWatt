const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = Number(process.env.PORT || 4173);
const ROOT = __dirname;

const users = [
  {
    _id: 'u1',
    name: 'Veds P.',
    email: 'admin@watchwatt.demo',
    role: 'admin',
    approved: true,
    active: true,
    loginCount: 18,
    lastLogin: new Date().toISOString(),
    createdAt: '2026-02-14T09:30:00.000Z',
  },
  {
    _id: 'u2',
    name: 'Facilities Team',
    email: 'facilities@watchwatt.demo',
    role: 'user',
    approved: true,
    active: false,
    loginCount: 7,
    lastLogin: '2026-06-26T11:10:00.000Z',
    createdAt: '2026-03-02T10:00:00.000Z',
  },
  {
    _id: 'u3',
    name: 'Interview Guest',
    email: 'guest@watchwatt.demo',
    role: 'user',
    approved: false,
    active: false,
    loginCount: 0,
    lastLogin: null,
    createdAt: new Date(Date.now() - 36 * 60 * 60 * 1000).toISOString(),
  },
];

const logs = [
  { timestamp: new Date().toISOString(), name: 'Veds P.', email: 'admin@watchwatt.demo', action: 'LOGIN', ip: '127.0.0.1' },
  { timestamp: new Date(Date.now() - 7 * 60 * 1000).toISOString(), name: 'System', email: 'watchwatt@demo', action: 'LIGHT_SYNC:6_ACTIVE', ip: 'local-demo' },
  { timestamp: new Date(Date.now() - 18 * 60 * 1000).toISOString(), name: 'Facilities Team', email: 'facilities@watchwatt.demo', action: 'DASHBOARD_VIEW', ip: '127.0.0.1' },
  { timestamp: new Date(Date.now() - 42 * 60 * 1000).toISOString(), name: 'Interview Guest', email: 'guest@watchwatt.demo', action: 'REGISTER_VERIFIED', ip: '127.0.0.1' },
];

let lightStates = [true, true, true, false, true, true, false, false];
let manualMode = false;
const DEMO_USERNAME = 'demo';
const DEMO_PASSWORD = 'demo123';
const DEMO_SESSION = 'watchwatt_demo_session=active';

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'content-type': 'application/json',
    'content-length': Buffer.byteLength(body),
    'cache-control': 'no-store',
  });
  res.end(body);
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      res.end('Not found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const types = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'text/javascript; charset=utf-8',
      '.jpeg': 'image/jpeg',
      '.jpg': 'image/jpeg',
      '.png': 'image/png',
      '.svg': 'image/svg+xml',
      '.mp4': 'video/mp4',
    };

    res.writeHead(200, { 'content-type': types[ext] || 'application/octet-stream' });
    res.end(data);
  });
}

function readBody(req) {
  return new Promise((resolve) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch {
        resolve({});
      }
    });
  });
}

function statusPayload() {
  const people = 3 + Math.round(Math.sin(Date.now() / 9000) * 2);
  return {
    online: true,
    people,
    lights_on: lightStates.filter(Boolean).length,
    light_states: lightStates,
    mode: manualMode ? 'manual' : 'auto',
  };
}

async function handleApi(req, res, pathname) {
  if (pathname === '/api/auth/me') {
    if (!String(req.headers.cookie || '').includes(DEMO_SESSION)) {
      sendJson(res, 401, { error: 'Not authenticated' });
      return;
    }
    sendJson(res, 200, { name: 'Demo User', email: 'demo@watchwatt.local', role: 'user', active: true, approved: true });
    return;
  }

  if (pathname === '/api/auth/logout') {
    res.setHeader('Set-Cookie', 'watchwatt_demo_session=; Path=/; Max-Age=0; SameSite=Lax');
    sendJson(res, 200, { message: 'Logged out' });
    return;
  }

  if (pathname === '/api/auth/register') {
    await readBody(req);
    sendJson(res, 200, { message: 'Demo mode: verification code sent. Use any 6 digits.' });
    return;
  }

  if (pathname === '/api/auth/verify-register') {
    await readBody(req);
    res.setHeader('Set-Cookie', `${DEMO_SESSION}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800`);
    sendJson(res, 200, { message: 'Email verified. Welcome to WatchWatt.', role: 'user', name: 'New User' });
    return;
  }

  if (pathname === '/api/auth/login') {
    const body = await readBody(req);
    if (!body.username && !body.password) {
      sendJson(res, 200, { message: 'Enter any six-digit code to continue.' });
      return;
    }
    if (body.username !== DEMO_USERNAME || body.password !== DEMO_PASSWORD) {
      sendJson(res, 401, { error: 'Incorrect username or password.' });
      return;
    }
    res.setHeader('Set-Cookie', `${DEMO_SESSION}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800`);
    sendJson(res, 200, { message: 'Logged in', role: 'user', name: 'Demo User' });
    return;
  }

  if (pathname === '/api/auth/verify-login') {
    await readBody(req);
    res.setHeader('Set-Cookie', `${DEMO_SESSION}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800`);
    sendJson(res, 200, { message: 'Logged in', role: 'user', name: 'Demo User' });
    return;
  }

  if (pathname === '/api/admin/stats') {
    sendJson(res, 200, {
      total: users.length,
      approved: users.filter((user) => user.approved).length,
      pending: users.filter((user) => !user.approved).length,
      active: users.filter((user) => user.active).length,
    });
    return;
  }

  if (pathname === '/api/admin/users') {
    sendJson(res, 200, users);
    return;
  }

  if (pathname === '/api/admin/logs') {
    sendJson(res, 200, logs);
    return;
  }

  if (/^\/api\/admin\/users\/[^/]+\/(approve|revoke|role)$/.test(pathname) || /^\/api\/admin\/users\/[^/]+$/.test(pathname)) {
    sendJson(res, 200, { message: 'Demo mode: admin action accepted' });
    return;
  }

  if (pathname === '/api/system/status') {
    sendJson(res, 200, statusPayload());
    return;
  }

  const lightMatch = pathname.match(/^\/api\/system\/lights\/(\d+)$/);
  if (lightMatch) {
    const body = await readBody(req);
    const index = Number(lightMatch[1]);
    if (index >= 0 && index < lightStates.length) {
      lightStates[index] = Boolean(body.on);
      manualMode = true;
    }
    sendJson(res, 200, statusPayload());
    return;
  }

  if (pathname === '/api/system/lights/auto') {
    manualMode = false;
    lightStates = [true, true, true, false, true, true, false, false];
    sendJson(res, 200, statusPayload());
    return;
  }

  if (pathname === '/api/stream/detection') {
    sendJson(res, 503, { error: 'Camera feed not connected' });
    return;
  }

  sendJson(res, 404, { error: 'Demo API route not found' });
}

async function requestHandler(req, res) {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = decodeURIComponent(url.pathname);

  if (pathname.startsWith('/api/')) {
    await handleApi(req, res, pathname);
    return;
  }

  if (pathname === '/' || pathname === '/index.html') {
    serveFile(res, path.join(ROOT, 'index.html'));
    return;
  }

  if (pathname === '/dashboard' || pathname === '/dashboard.html') {
    serveFile(res, path.join(ROOT, 'dashboard.html'));
    return;
  }

  if (pathname === '/admin' || pathname === '/admin.html') {
    serveFile(res, path.join(ROOT, 'admin.html'));
    return;
  }

  if (pathname === '/terms.html') {
    serveFile(res, path.join(ROOT, 'terms.html'));
    return;
  }

  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(ROOT, 'public', safePath);

  if (!filePath.startsWith(path.join(ROOT, 'public'))) {
    res.writeHead(403, { 'content-type': 'text/plain' });
    res.end('Forbidden');
    return;
  }

  serveFile(res, filePath);
}

const server = http.createServer(requestHandler);

function listen(port) {
  server.once('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const nextPort = port + 1;
      console.log(`Port ${port} is already in use. Trying http://localhost:${nextPort}`);
      listen(nextPort);
      return;
    }

    throw error;
  });

  server.listen(port, () => {
    console.log(`WatchWatt interview demo running at http://localhost:${port}`);
  });
}

// Vercel imports this handler from api/index.js. Locally, keep the lightweight
// standalone server so the demo remains runnable without dependencies.
module.exports = requestHandler;

if (require.main === module) {
  listen(PORT);
}
