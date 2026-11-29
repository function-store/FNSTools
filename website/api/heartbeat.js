// Daily keep-alive for the tool finder's Redis (fnstools-ratelimit). Redis
// Cloud deletes a free database it sees no activity on, and the limiter fails
// open, so a deleted store would silently switch the per-person limit off.
// Called by the Vercel cron in vercel.json; writes one key that expires in two
// days (api/_lib/limit.js, heartbeat()).
//
// With CRON_SECRET set in the project, Vercel sends it as a Bearer token and
// anything else is refused. Without it the route still works: all it can do
// is rewrite that one key.
import { heartbeat } from './_lib/limit.js';

export function isAuthorized(request, env = process.env) {
  const secret = env.CRON_SECRET;
  if (!secret) return true;
  return request.headers.get('authorization') === `Bearer ${secret}`;
}

export async function GET(request) {
  if (!isAuthorized(request)) return new Response('unauthorized', { status: 401 });
  const r = await heartbeat();
  if (!r.ok) console.error('heartbeat failed:', r.error);
  return Response.json(r, { status: r.ok ? 200 : 503, headers: { 'Cache-Control': 'no-store' } });
}
