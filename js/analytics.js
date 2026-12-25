// Anonymous run analytics: one row per crash in Supabase (setup in docs/analytics.md).
// Fill in the two values below from Supabase -> Project Settings -> API.
// Use the publishable (anon) key only, never the secret / service_role key.
const SUPABASE_URL = 'https://uqisgiqsyfpmlstjacpc.supabase.co';
const SUPABASE_KEY = 'sb_publishable_OoS6TsK6ogM0c2ET48_B0A_2ZBRdY6D';

const analyticsBlocked = location.hostname === 'localhost' ||
  location.hostname === '127.0.0.1' || location.protocol === 'file:';
const analyticsReady = !SUPABASE_URL.includes('YOUR_') && !SUPABASE_KEY.includes('YOUR_');
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function makeUuid() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    try { return crypto.randomUUID(); } catch (e) {}
  }
  const b = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(b);
  else for (let i = 0; i < 16; i++) b[i] = Math.random() * 256 | 0;
  b[6] = (b[6] & 0x0f) | 0x40;
  b[8] = (b[8] & 0x3f) | 0x80;
  const h = Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
  return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' +
    h.slice(16, 20) + '-' + h.slice(20);
}

let fallbackDeviceId = '';
function getDeviceId() {
  try {
    // Prefixed key: github.io pages share localStorage with the owner's other projects.
    let id = localStorage.getItem('desertRunDeviceId');
    if (!id || !UUID_RE.test(id)) {
      id = makeUuid();
      localStorage.setItem('desertRunDeviceId', id);
    }
    return id;
  } catch (e) {
    // Storage blocked: keep one random id for this page load only.
    return fallbackDeviceId || (fallbackDeviceId = makeUuid());
  }
}

const deviceId = getDeviceId();
let currentRunId = makeUuid();
const newRunId = () => (currentRunId = makeUuid());

// One row per crash. Continue keeps the run id, so a run can have several rows;
// the queries in docs/analytics.md take the final crash of each run.
function trackRun({ runId = currentRunId, score, cause, world, durationS, continues = 0 }) {
  if (!analyticsReady || analyticsBlocked) return;
  try {
    const payload = {
      device_id: deviceId,
      run_id: UUID_RE.test(runId) ? runId : currentRunId,
      score: Math.max(0, Math.min(100000, Math.floor(Number(score) || 0))),
      cause: typeof cause === 'string' && cause ? cause.slice(0, 64) : 'unknown',
      world: Number.isInteger(world) ? world : 1,
      duration_s: Math.max(0, Math.min(86400, Math.round(Number(durationS) || 0))),
      continues: Math.max(0, Math.min(9, Math.floor(Number(continues) || 0))),
    };
    fetch(SUPABASE_URL.replace(/\/+$/, '') + '/rest/v1/runs', {
      method: 'POST',
      keepalive: true,
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: 'Bearer ' + SUPABASE_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    }).catch(() => {}); // analytics must never break the game
  } catch (e) {}
}
