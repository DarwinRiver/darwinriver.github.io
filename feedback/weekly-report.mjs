// Weekly usage and feedback report for Darwin River's games.
//
//   NODE_USE_ENV_PROXY=1 node weekly-report.mjs [days=7]     (in a Claude cloud session: Node then uses its proxy)
//
// Reads the Supabase tables with the project's secret key and prints one JSON report per game: counts for the last
// `days` days and the `days` before them, per event, with the spread of each property, plus the feedback received.
// Email addresses are never printed: a feedback row only says whether one was left (has_email), so a report can't
// leak one. The scheduled summary session runs this, then writes each game's report as an issue on its repository.
//
// The secret key is not read from a variable: in a Claude cloud session the network proxy adds it to requests to
// the Supabase host, so the apikey header below is a placeholder. Elsewhere, set SUPABASE_SECRET_KEY.

const URL_BASE = 'https://mozcjrbgqhlotiejnmoi.supabase.co/rest/v1';
const KEY = process.env.SUPABASE_SECRET_KEY || 'proxy-injected';
const days = Number(process.argv[2]) || 7;
const now = new Date();
const since = new Date(now - 2 * days * 86400000);   // this period and the one before, for trends
const split = new Date(now - days * 86400000);

async function all(table, select) {
  const rows = [];
  for (let from = 0; ; from += 1000) {
    const url = `${URL_BASE}/${table}?select=${select}&created_at=gte.${since.toISOString()}&order=created_at&offset=${from}&limit=1000`;
    const res = await fetch(url, { headers: { apikey: KEY } });
    if (!res.ok) throw new Error(`${table}: HTTP ${res.status} ${await res.text()}`);
    const page = await res.json();
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

const events = await all('events', 'created_at,game,event,props,game_version,session_id,visit_id');
const feedback = await all('feedback', 'id,created_at,game,reaction,comment,email,context,game_version,session_id');

const median = (xs) => { const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
const top = (values, n = 8) => Object.entries(values.reduce((c, v) => (c[v] = (c[v] || 0) + 1, c), {}))
  .sort((a, b) => b[1] - a[1]).slice(0, n).map(([value, count]) => ({ value, count }));
const unique = (rows, key) => new Set(rows.map((r) => r[key]).filter(Boolean)).size;

// The spread of each property of one event: numbers as median/min/max, anything else as its most common values.
function props(rows) {
  const keys = new Set(rows.flatMap((r) => Object.keys(r.props || {})));
  const out = {};
  for (const k of keys) {
    const vals = rows.flatMap((r) => (r.props && k in r.props ? [].concat(r.props[k]) : []));
    const nums = vals.filter((v) => typeof v === 'number');
    out[k] = nums.length === vals.length && nums.length
      ? { median: median(nums), min: Math.min(...nums), max: Math.max(...nums), n: nums.length }
      : { top: top(vals.map(String)) };
  }
  return out;
}

function period(evs, fbs) {
  const byEvent = {};
  for (const name of [...new Set(evs.map((e) => e.event))].sort()) {
    const rows = evs.filter((e) => e.event === name);
    byEvent[name] = { count: rows.length, browsers: unique(rows, 'session_id'), props: props(rows) };
  }
  const reactions = fbs.filter((f) => f.reaction).map((f) => f.reaction);
  return {
    browsers: unique(evs, 'session_id'),
    visits: unique(evs, 'visit_id'),
    events: evs.length,
    versions: top(evs.map((e) => e.game_version || 'none'), 5),
    by_event: byEvent,
    feedback: {
      count: fbs.length,
      reactions: { unhappy: reactions.filter((r) => r === 1).length, neutral: reactions.filter((r) => r === 2).length, happy: reactions.filter((r) => r === 3).length },
      average_reaction: reactions.length ? +(reactions.reduce((a, b) => a + b, 0) / reactions.length).toFixed(2) : null,
    },
  };
}

const games = [...new Set([...events.map((e) => e.game), ...feedback.map((f) => f.game)])].sort();
const report = { generated: now.toISOString(), days, period: { from: split.toISOString(), to: now.toISOString() }, games: {} };
for (const g of ['advolition', 'battlelines', 'descent', 'frontiers', ...games.filter((x) => !['advolition', 'battlelines', 'descent', 'frontiers'].includes(x))]) {
  const ev = events.filter((e) => e.game === g), fb = feedback.filter((f) => f.game === g);
  const cur = (r) => new Date(r.created_at) >= split;
  report.games[g] = {
    this_period: period(ev.filter(cur), fb.filter(cur)),
    previous_period: period(ev.filter((r) => !cur(r)), fb.filter((r) => !cur(r))),
    // This period's feedback, newest first. Comments are the player's own words: never quote them in public.
    comments: fb.filter(cur).reverse().map((f) => ({ id: f.id, date: f.created_at.slice(0, 10), reaction: f.reaction, context: f.context,
      version: f.game_version, comment: f.comment, has_email: !!f.email })),
  };
}
console.log(JSON.stringify(report, null, 2));
