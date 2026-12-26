// Called once a day by Vercel Cron (see vercel.json). Runs a few small
// read-only queries so Supabase's Free plan doesn't pause the database.
import { SUPABASE_URL, SUPABASE_KEY } from '../src/lib/supabaseConfig.js'

// Same read-only functions the site's archive already calls.
const QUERIES = ['get_pass_stats', 'get_carousel_passes', 'get_archive_aggregate']

export default async function handler(req, res) {
  const statuses = []
  for (const q of QUERIES) {
    try {
      const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${q}`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_KEY,
          Authorization: `Bearer ${SUPABASE_KEY}`,
          'Content-Type': 'application/json',
        },
        body: '{}',
      })
      statuses.push(r.status)
    } catch {
      statuses.push(0)
    }
  }
  const ok = statuses.every((s) => s >= 200 && s < 300)
  res.setHeader('Cache-Control', 'no-store')
  res.status(ok ? 200 : 502).json({ ok, statuses })
}
