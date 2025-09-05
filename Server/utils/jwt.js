import crypto from 'crypto';

function base64url(input) {
  return Buffer.from(input).toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function encode(obj) {
  return base64url(JSON.stringify(obj));
}

function sign(payload, secret, options = {}) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const pl = { ...payload };
  if (options.expiresIn) {
    pl.exp = now + parseExpires(options.expiresIn);
  }
  const segments = [encode(header), encode(pl)];
  const signingInput = segments.join('.');
  const signature = crypto.createHmac('sha256', secret).update(signingInput).digest('base64');
  const sig = signature.replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  return signingInput + '.' + sig;
}

function parseExpires(ex) {
  if (typeof ex === 'number') return ex;
  if (typeof ex === 'string') {
    // simple parser like '1d', '1h', '60s'
    const m = ex.match(/^(\d+)([smhd])$/);
    if (!m) return parseInt(ex, 10) || 0;
    const v = parseInt(m[1], 10);
    const unit = m[2];
    switch (unit) {
      case 's': return v;
      case 'm': return v * 60;
      case 'h': return v * 3600;
      case 'd': return v * 86400;
      default: return v;
    }
  }
  return 0;
}

function verify(token, secret, cb) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('invalid token');
    const [encHeader, encPayload, sig] = parts;
    const signingInput = [encHeader, encPayload].join('.');
    const expected = crypto.createHmac('sha256', secret).update(signingInput).digest('base64')
      .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
    if (sig !== expected) throw new Error('invalid signature');
    const payload = JSON.parse(Buffer.from(encPayload, 'base64').toString('utf8'));
    const now = Math.floor(Date.now() / 1000);
    if (payload.exp && now > payload.exp) throw new Error('token expired');
    cb(null, payload);
  } catch (err) {
    cb(err);
  }
}

export default { sign, verify };
