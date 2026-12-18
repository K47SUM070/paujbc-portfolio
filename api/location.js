// Approximate IP-derived location supplied by Vercel. No raw IP or persistence.
export function readLocation(headers = {}) {
  function coordinate(name, limit) {
    const value = headers[name];
    if (typeof value !== 'string' || !value.trim()) return null;
    const number = Number(value);
    return Number.isFinite(number) && Math.abs(number) <= limit ? Math.round(number * 10) / 10 : null;
  }
  const latitude = coordinate('x-vercel-ip-latitude', 90);
  const longitude = coordinate('x-vercel-ip-longitude', 180);
  if (latitude === null || longitude === null) return { available: false };
  const country = headers['x-vercel-ip-country'];
  return { available: true, latitude, longitude, country: typeof country === 'string' && /^[A-Z]{2}$/.test(country) ? country : null };
}
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'private, no-store, max-age=0');
  res.setHeader('CDN-Cache-Control', 'no-store');
  res.setHeader('Vercel-CDN-Cache-Control', 'no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET') { res.setHeader('Allow', 'GET'); return res.status(405).json({ error: 'Método no disponible.' }); }
  return res.status(200).json(readLocation(req.headers));
}
