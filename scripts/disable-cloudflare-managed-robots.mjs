#!/usr/bin/env node
/**
 * Disable Cloudflare managed robots.txt / Bot Preference Sync for php777.pro
 *
 * Requires API token with: Zone → Bot Management → Edit
 * Usage:
 *   set CLOUDFLARE_API_TOKEN=...   (Windows)
 *   node scripts/disable-cloudflare-managed-robots.mjs
 */

const ZONE_NAME = 'php777.pro';

const token = process.env.CLOUDFLARE_API_TOKEN;
if (!token) {
  console.error('Set CLOUDFLARE_API_TOKEN with Zone Bot Management Edit permission.');
  process.exit(1);
}

const headers = {
  Authorization: `Bearer ${token}`,
  'Content-Type': 'application/json',
};

async function cf(path, opts = {}) {
  const res = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    ...opts,
    headers: { ...headers, ...opts.headers },
  });
  const json = await res.json();
  if (!json.success) {
    throw new Error(JSON.stringify(json.errors || json));
  }
  return json.result;
}

async function main() {
  const zones = await cf(`/zones?name=${ZONE_NAME}`);
  const zone = zones.find((z) => z.name === ZONE_NAME);
  if (!zone) throw new Error(`Zone not found: ${ZONE_NAME}`);

  let current = {};
  try {
    current = await cf(`/zones/${zone.id}/bot_management`);
  } catch {
    console.warn('Could not read bot_management (may use defaults). Applying minimal disable payload.');
  }

  const payload = {
    ...current,
    is_robots_txt_managed: false,
    cf_robots_variant: 'off',
    ai_bots_protection: 'disabled',
    ai_search: 'allow',
    ai_training: 'allow',
    ai_user: 'allow',
  };

  const updated = await cf(`/zones/${zone.id}/bot_management`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });

  console.log('Updated bot_management for', ZONE_NAME);
  console.log(
    JSON.stringify(
      {
        is_robots_txt_managed: updated.is_robots_txt_managed,
        cf_robots_variant: updated.cf_robots_variant,
        ai_bots_protection: updated.ai_bots_protection,
      },
      null,
      2,
    ),
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
