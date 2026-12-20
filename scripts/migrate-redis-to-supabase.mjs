// Chuyen tai khoan + tien do tu Redis (Upstash REST) sang Supabase. Mac dinh DRY-RUN (chi doc, chi in so luong).
// Dung:  node scripts/migrate-redis-to-supabase.mjs <duong-dan-env-redis> [--apply] [--supabase-env=<duong-dan>]
// Redis chi DOC. OTP va refresh token khong chuyen. Chay lai an toan (upsert theo student_id).
import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';

const AUTH_PREFIX = 'see_iu:auth:';
const DATA_PREFIX = 'see_iu:data:';
const USERS_SET = 'see_iu:users';

function readEnvFile(filePath) {
  const values = {};
  const text = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq < 0) continue;
    const key = line.slice(0, eq).trim();
    let value = line.slice(eq + 1).trim();
    if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
    values[key] = value;
  }
  return values;
}

class RedisReader {
  constructor(url, token) {
    this.url = url.replace(/\/$/, '');
    this.token = token;
  }

  async command(parts) {
    const response = await fetch(this.url, {
      method: 'POST',
      headers: { Authorization: `Bearer ${this.token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(parts),
    });
    if (!response.ok) throw new Error(`Redis tra ${response.status}`);
    const body = await response.json();
    if (body.error) throw new Error('Redis bao loi lenh');
    return body.result;
  }

  async getJson(key) {
    const raw = await this.command(['GET', key]);
    if (raw === null || raw === undefined) return null;
    if (typeof raw !== 'string') return raw;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  async studentIds() {
    const ids = new Set();
    const members = await this.command(['SMEMBERS', USERS_SET]);
    for (const member of members || []) ids.add(String(member));
    let cursor = '0';
    do {
      const reply = await this.command(['SCAN', cursor, 'MATCH', `${AUTH_PREFIX}*`, 'COUNT', '200']);
      cursor = String(reply[0]);
      for (const key of reply[1]) ids.add(String(key).slice(AUTH_PREFIX.length));
    } while (cursor !== '0');
    return [...ids].sort();
  }
}

function toUserRow(studentId, auth) {
  const row = {
    student_id: studentId,
    password_hash: auth.passwordHash,
    hash_algo: 'sha256',
    role: 'student',
  };
  if (auth.createdAt) row.created_at = auth.createdAt;
  if (auth.updatedAt) row.updated_at = auth.updatedAt;
  if (auth.resetAt) row.reset_at = auth.resetAt;
  return row;
}

function isUsableAuth(auth) {
  if (!auth) return false;
  return typeof auth.passwordHash === 'string' && auth.passwordHash.length > 0;
}

function isUsableProgress(data) {
  if (!data) return false;
  return typeof data === 'object' && !Array.isArray(data);
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const positional = args.filter((arg) => !arg.startsWith('--'));
  const supabaseEnvArg = args.find((arg) => arg.startsWith('--supabase-env='));
  const redisEnvPath = positional[0];
  if (!redisEnvPath) {
    console.error('Thieu duong dan file env Redis (tham so dau tien).');
    process.exit(1);
  }
  const redisEnv = readEnvFile(redisEnvPath);
  const redisUrl = redisEnv.KV_REST_API_URL || redisEnv.UPSTASH_REDIS_REST_URL;
  const redisToken = redisEnv.KV_REST_API_TOKEN || redisEnv.UPSTASH_REDIS_REST_TOKEN;
  if (!redisUrl || !redisToken) {
    console.error('File env Redis thieu KV_REST_API_URL / KV_REST_API_TOKEN.');
    process.exit(1);
  }
  const redis = new RedisReader(redisUrl, redisToken);
  const ids = await redis.studentIds();
  const users = [];
  const progressRows = [];
  let skippedUsers = 0;
  let skippedProgress = 0;
  for (const studentId of ids) {
    const auth = await redis.getJson(`${AUTH_PREFIX}${studentId}`);
    if (!isUsableAuth(auth)) {
      skippedUsers += 1;
      continue;
    }
    users.push(toUserRow(studentId, auth));
    const data = await redis.getJson(`${DATA_PREFIX}${studentId}`);
    if (data === null) continue;
    if (!isUsableProgress(data)) {
      skippedProgress += 1;
      continue;
    }
    progressRows.push({ student_id: studentId, data });
  }
  console.log(`[${apply ? 'APPLY' : 'DRY-RUN'}] tai khoan se chuyen: ${users.length}`);
  console.log(`[${apply ? 'APPLY' : 'DRY-RUN'}] ban tien do se chuyen: ${progressRows.length}`);
  console.log(`Bo qua: ${skippedUsers} tai khoan loi, ${skippedProgress} ban tien do loi`);
  if (!apply) {
    console.log('Chua ghi gi. Them --apply de ghi vao Supabase.');
    return;
  }
  const supabaseEnvPath = supabaseEnvArg ? supabaseEnvArg.split('=')[1] : '.env.local';
  const supabaseEnv = { ...readEnvFile(supabaseEnvPath), ...process.env };
  if (!supabaseEnv.SUPABASE_URL || !supabaseEnv.SUPABASE_SERVICE_ROLE_KEY) {
    console.error('Thieu SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY.');
    process.exit(1);
  }
  const db = createClient(supabaseEnv.SUPABASE_URL, supabaseEnv.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const userResult = await db.from('users').upsert(users, { onConflict: 'student_id' });
  if (userResult.error) throw new Error(`Ghi users loi (${userResult.error.code})`);
  const progressResult = await db.from('progress').upsert(progressRows, { onConflict: 'student_id' });
  if (progressResult.error) throw new Error(`Ghi progress loi (${progressResult.error.code})`);
  console.log('Da ghi xong.');
}

main().catch((error) => {
  console.error(`Loi: ${error.message}`);
  process.exit(1);
});
