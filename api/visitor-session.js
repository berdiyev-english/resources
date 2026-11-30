import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

// A device session needs no email, password or external identity provider.
export function visitor(req, res) {
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) throw new Error('Хранилище временно недоступно');
  const sign = id => createHmac('sha256', secret).update(id).digest('hex');
  const raw = req.headers['x-bemat-device'] || (req.headers.cookie || '').split(';').map(s => s.trim()).find(s => s.startsWith('bemat_device='))?.slice(13);
  if (raw) {
    const [id, signature] = raw.split('.');
    if (/^[0-9a-f-]{36}$/i.test(id || '') && /^[0-9a-f]{64}$/.test(signature || '')) {
      const expected = Buffer.from(sign(id));
      if (timingSafeEqual(Buffer.from(signature), expected)) {
        res.setHeader('X-Bemat-Device', raw);
        return { id };
      }
    }
  }
  const id = randomUUID();
  const token = `${id}.${sign(id)}`;
  res.setHeader('X-Bemat-Device', token);
  res.setHeader('Set-Cookie', `bemat_device=${token}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=31536000`);
  return { id };
}
export function localDay(req) {
  const offset = Math.max(-840, Math.min(840, Number(req.headers['x-timezone-offset']) || 0));
  return new Date(Date.now() - offset * 60000).toISOString().slice(0, 10);
}
