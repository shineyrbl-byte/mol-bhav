// Encrypts game state so the browser can carry it without reading the secret
// floor price or changing it. No database needed.
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
const key = () => createHash('sha256').update('mol-bhav:' + process.env.SARVAM_API_KEY).digest();

export function seal(kind, data, minutes = 60) {
  const iv = randomBytes(12);
  const c = createCipheriv('aes-256-gcm', key(), iv);
  c.setAAD(Buffer.from(kind));
  const body = Buffer.concat([c.update(JSON.stringify({ data, exp: Date.now() + minutes * 60000 })), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), body]).toString('base64url');
}

export function open(kind, token) {
  try {
    const b = Buffer.from(String(token), 'base64url');
    const d = createDecipheriv('aes-256-gcm', key(), b.subarray(0, 12), { authTagLength: 16 });
    d.setAAD(Buffer.from(kind));
    d.setAuthTag(b.subarray(12, 28));
    const { data, exp } = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]));
    if (exp < Date.now()) throw 0;
    return data;
  } catch { throw Object.assign(new Error('This game has expired. Start a new one.'), { status: 400 }); }
}
