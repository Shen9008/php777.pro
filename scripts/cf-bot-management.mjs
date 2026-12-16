/**
 * Read/update Cloudflare zone bot_management (managed robots.txt / Bot Preference Sync).
 * Uses CLOUDFLARE_API_TOKEN, or wrangler OAuth token from default.toml.
 */
import fs from 'node:fs';
import path from 'node:path';

const ZONE_ID = process.env.CLOUDFLARE_ZONE_ID ?? '8ffbe1957f396afe55c5d2313ba41a52';
const action = process.argv[2] ?? 'get';

function loadToken() {
  if (process.env.CLOUDFLARE_API_TOKEN?.trim()) {
    return process.env.CLOUDFLARE_API_TOKEN.trim();
  }
  const tomlPath = path.join(
    process.env.APPDATA ?? '',
    'xdg.config',
    '.wrangler',
    'config',
    'default.toml',
  );
  const toml = fs.readFileSync(tomlPath, 'utf8');
  const match = toml.match(/oauth_token\s*=\s*"([^"]+)"/);
  if (!match) throw new Error('No CLOUDFLARE_API_TOKEN and no wrangler oauth_token');
  return match[1];
}

async function api(method, body) {
  const token = loadToken();
  const res = await fetch(
    `https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/bot_management`,
    {
      method,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: body ? JSON.stringify(body) : undefined,
    },
  );
  const json = await res.json();
  return json;
}

if (action === 'get') {
  const json = await api('GET');
  console.log(JSON.stringify(json, null, 2));
  process.exit(json.success ? 0 : 1);
}

if (action === 'disable-managed-robots') {
  const current = await api('GET');
  if (!current.success) {
    console.error(JSON.stringify(current, null, 2));
    process.exit(1);
  }
  const r = current.result ?? {};
  const payload = {
    ...r,
    is_robots_txt_managed: false,
    bot_preference_sync_enabled: false,
    cf_robots_variant: 'off',
    ai_bots_protection: 'disabled',
    ai_search: 'allow',
    ai_training: 'allow',
    ai_user: 'allow',
  };
  delete payload.stale_zone_configuration;
  const updated = await api('PUT', payload);
  console.log(JSON.stringify(updated, null, 2));
  process.exit(updated.success ? 0 : 1);
}

console.error('Usage: node scripts/cf-bot-management.mjs [get|disable-managed-robots]');
process.exit(1);
