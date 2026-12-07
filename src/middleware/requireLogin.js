const crypto = require('crypto');

const COOKIE_NAME = 'campus_session';
const SESSION_SECONDS = 8 * 60 * 60;

function getCookie(req, name) {
  const cookies = String(req.headers.cookie || '').split(';');
  const cookie = cookies.find((part) => part.trim().startsWith(`${name}=`));
  return cookie ? decodeURIComponent(cookie.trim().slice(name.length + 1)) : '';
}

function sessionKey() {
  return crypto.createHash('sha256')
    .update(`${process.env.ADMIN_USERNAME || ''}\0${process.env.ADMIN_PASSWORD || ''}`)
    .digest();
}

function sign(payload) {
  return crypto.createHmac('sha256', sessionKey()).update(payload).digest('base64url');
}

function safeEqual(left, right) {
  const leftBuffer = Buffer.from(String(left));
  const rightBuffer = Buffer.from(String(right));
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

function hasLoginConfig() {
  return Boolean(process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD);
}

function isSecureRequest(req) {
  return req.secure || req.get('x-forwarded-proto') === 'https' || process.env.NODE_ENV === 'production';
}

function createSession(username) {
  const payload = Buffer.from(JSON.stringify({ username, expires: Date.now() + SESSION_SECONDS * 1000 })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

function readSession(token) {
  if (!token) return null;
  const [payload, signature, extra] = token.split('.');
  if (!payload || !signature || extra) return null;
  if (!safeEqual(sign(payload), signature)) return null;
  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString());
    return session.expires > Date.now() ? session : null;
  } catch {
    return null;
  }
}

function requireLogin(req, res, next) {
  if (!hasLoginConfig()) return res.status(503).json({ message: 'Set ADMIN_USERNAME and ADMIN_PASSWORD in the environment before using the directory.' });
  const session = readSession(getCookie(req, COOKIE_NAME));
  if (!session) return res.status(401).json({ message: 'Please log in to continue.' });
  req.user = { username: session.username };
  next();
}

function login(req, res) {
  if (!hasLoginConfig()) return res.status(503).json({ message: 'Login is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD.' });
  const attempts = req.app.locals.loginAttempts;
  const address = req.ip;
  const now = Date.now();
  const state = attempts.get(address);
  if (state && state.blockedUntil > now) {
    return res.status(429).json({ message: 'Too many failed attempts. Try again in a few minutes.' });
  }

  const { username, password } = req.body || {};
  if (!safeEqual(username || '', process.env.ADMIN_USERNAME) || !safeEqual(password || '', process.env.ADMIN_PASSWORD)) {
    const failures = state && now - state.startedAt < 15 * 60 * 1000 ? state.failures + 1 : 1;
    attempts.set(address, { failures, startedAt: state && now - state.startedAt < 15 * 60 * 1000 ? state.startedAt : now, blockedUntil: failures >= 5 ? now + 15 * 60 * 1000 : 0 });
    return res.status(401).json({ message: 'Username or password is incorrect.' });
  }

  attempts.delete(address);
  const secure = isSecureRequest(req) ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=${encodeURIComponent(createSession(process.env.ADMIN_USERNAME))}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${SESSION_SECONDS}${secure}`);
  res.json({ message: 'Logged in.' });
}

function session(req, res) {
  if (!hasLoginConfig()) return res.status(503).json({ message: 'Login is not configured.' });
  const current = readSession(getCookie(req, COOKIE_NAME));
  if (!current) return res.status(401).json({ message: 'Please log in to continue.' });
  res.json({ username: current.username });
}

function logout(req, res) {
  const secure = isSecureRequest(req) ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure}`);
  res.json({ message: 'Logged out.' });
}

module.exports = { requireLogin, login, session, logout };
