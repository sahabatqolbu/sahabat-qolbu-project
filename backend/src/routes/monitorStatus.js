// Internal, read-only projection for SQ Auto Lead Intelligence Monitor.
// No browser sessions or access to general prospect, contact or payment endpoints.
import { timingSafeEqual } from 'node:crypto';

const validStatus = new Set(['BARU', 'DIHUBUNGI', 'TERTARIK', 'BELUM_RESPON', 'CONVERTED']);
const aliasPattern = /^[a-zA-Z0-9_-]{24,80}$/;
const validId = id => Number.isSafeInteger(id) && id > 0;

function pairing(raw, alias) {
  let pairs;
  try { pairs = JSON.parse(raw); } catch { return null; }
  if (!Array.isArray(pairs) || !pairs.length) return null;
  const aliases = new Set(), prospects = new Set(), accounts = new Set();
  for (const pair of pairs) {
    if (!pair || typeof pair.alias !== 'string' || !aliasPattern.test(pair.alias) ||
        !validId(pair.prospectId) || !validId(pair.userId) ||
        aliases.has(pair.alias) || prospects.has(pair.prospectId) || accounts.has(pair.userId)) return null;
    aliases.add(pair.alias);
    prospects.add(pair.prospectId);
    accounts.add(pair.userId);
  }
  return pairs.find(pair => pair.alias === alias);
}

async function readStatus({ prospectId, userId }) {
  const [{ db }, { prospectJamaah: p }, { and, eq }] = await Promise.all([
    import('../db/index.js'), import('../db/schema.js'), import('drizzle-orm')
  ]);
  const [row] = await db.select({
    id: p.id, status: p.followUpStatus, updated: p.updatedAt,
  }).from(p).where(and(eq(p.id, prospectId), eq(p.userId, userId))).limit(1);
  return row;
}

export function monitorStatus(config = process.env, read = readStatus) {
  return async (req, res) => {
    res.set('Cache-Control', 'private, no-store');
    const deny = status => res.status(status).json({ available: false });
    const token = config.SQ_MONITOR_READ_TOKEN;
    if (config.SQ_MONITOR_READ_ENABLED !== 'true' || !/^[A-Za-z0-9_-]{43,128}$/.test(token || '')) return deny(404);
    const provided = Buffer.from(req.get('authorization') || '');
    const expected = Buffer.from('Bearer ' + token);
    if (provided.length !== expected.length || !timingSafeEqual(provided, expected)) return deny(401);
    const { alias } = req.body || {};
    if (typeof alias !== 'string' || !aliasPattern.test(alias) || Object.keys(req.body).length !== 1) return deny(400);
    const pair = pairing(config.SQ_MONITOR_READ_PAIRS, alias);
    if (!pair) return deny(404);
    try {
      const row = await read(pair);
      if (!row || row.id !== pair.prospectId || !validStatus.has(row.status)) return deny(404);
      return res.json({
        prospectId: row.id, status: row.status,
        updatedAt: row.updated ? new Date(row.updated).toISOString() : null,
      });
    } catch {
      return deny(503);
    }
  };
}
