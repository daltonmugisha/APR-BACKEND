/* eslint-disable no-console */
// Seeds sample content through the ADMIN API (not direct Mongo writes),
// so the admin portal + mobile app can render realistic demo data.
//
// Requires DEMO_ADMIN_ENABLED=true or working SMTP credentials.
// Run:
//   node scripts/seed-admin-sample-data.js

const API = process.env.SEED_API_BASE_URL || 'http://localhost:5000/api';

const normalizeEmail = (v) => String(v || '').trim().toLowerCase();

async function httpJson(url, { method = 'GET', headers = {}, body } = {}) {
  const res = await fetch(url, {
    method,
    headers: {
      Accept: 'application/json',
      ...headers
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) {
    const msg = payload?.message || `${method} ${url} failed (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.payload = payload;
    throw err;
  }
  return payload;
}

async function adminLoginDemo() {
  const email = normalizeEmail(process.env.DEMO_ADMIN_EMAIL || 'admin@apr.rw');
  const password = String(process.env.DEMO_ADMIN_PASSWORD || 'Admin@2025');
  const otp = String(process.env.DEMO_ADMIN_OTP || '123456');

  const req = await httpJson(`${API}/auth/admin/request-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: { email, password }
  });

  const verify = await httpJson(`${API}/auth/admin/verify-otp`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: { otp, challengeToken: req.challengeToken }
  });

  return verify.token;
}

async function listResource(token, resource, params = '') {
  return httpJson(`${API}/admin/${resource}${params}`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` }
  });
}

async function createResource(token, resource, body) {
  return httpJson(`${API}/admin/${resource}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body
  });
}

async function findByName(token, resource, name) {
  const q = encodeURIComponent(String(name || '').trim());
  const payload = await listResource(token, resource, `?q=${q}&limit=50`);
  const items = Array.isArray(payload?.data) ? payload.data : [];
  const hit = items.find((x) => String(x?.name || '').trim().toLowerCase() === String(name).trim().toLowerCase());
  return hit || null;
}

async function findCompetition(token, { name, season }) {
  const q = encodeURIComponent(String(name || '').trim());
  const payload = await listResource(token, 'competitions', `?q=${q}&limit=50`);
  const items = Array.isArray(payload?.data) ? payload.data : [];
  const hit = items.find(
    (x) =>
      String(x?.name || '').trim().toLowerCase() === String(name).trim().toLowerCase() &&
      String(x?.season || '').trim() === String(season).trim()
  );
  return hit || null;
}

async function findPlayer(token, displayName) {
  const q = encodeURIComponent(String(displayName || '').trim());
  const payload = await listResource(token, 'players', `?q=${q}&limit=50`);
  const items = Array.isArray(payload?.data) ? payload.data : [];
  const hit = items.find(
    (x) => String(x?.displayName || `${x?.firstName || ''} ${x?.lastName || ''}`).trim().toLowerCase() === String(displayName).trim().toLowerCase()
  );
  return hit || null;
}

async function main() {
  console.log(`Seeding via admin API: ${API}`);
  const token = await adminLoginDemo();
  console.log('Admin token acquired.');

  // 1) Competition
  const season = '2025/26';
  const competitionName = 'Rwanda Premier League';
  let competition = await findCompetition(token, { name: competitionName, season });
  if (!competition) {
    competition = (await createResource(token, 'competitions', {
      name: competitionName,
      type: 'League',
      season,
      region: 'Rwanda',
      status: 'Active',
      teamsCount: 16,
      notes: 'Sample competition seeded by script'
    })).data;
    console.log('Created competition:', competition._id);
  } else {
    console.log('Competition exists:', competition._id);
  }

  // 2) Jerseys (3)
  const jerseyImage = '/uploads/apr_jersey.png';
  const jerseys = [
    {
      name: 'APR FC Home Jersey 2025/2026',
      type: 'Jersey',
      year: '2025/2026',
      price: 25000,
      description: 'Official APR FC home jersey. Breathable, lightweight, and match-ready.',
      sizes: ['S', 'M', 'L', 'XL'],
      material: 'Polyester',
      fabricType: 'Dry-Fit',
      fit: 'Regular',
      careInstructions: 'Wash cold. Do not bleach. Air dry.',
      origin: 'Rwanda',
      features: ['APR crest', 'Moisture-wicking', 'Stitched details'],
      images: [jerseyImage],
      primaryImage: jerseyImage,
      stock: 40,
      status: 'Active',
      category: 'Home',
      tags: ['APR', 'Home', '2025/26'],
      isFeatured: true
    },
    {
      name: 'APR FC Training Kit 2025/2026',
      type: 'Training Kit',
      year: '2025/2026',
      price: 18000,
      description: 'APR FC training kit for daily sessions and warmups.',
      sizes: ['XS', 'S', 'M', 'L', 'XL'],
      material: 'Polyester',
      fabricType: 'Mesh',
      fit: 'Slim',
      careInstructions: 'Wash cold. Do not iron on print.',
      origin: 'Rwanda',
      features: ['Quick dry', 'Stretch panels'],
      images: [jerseyImage],
      primaryImage: jerseyImage,
      stock: 25,
      status: 'Active',
      category: 'Training',
      tags: ['APR', 'Training'],
      isFeatured: false
    },
    {
      name: 'APR FC Fan Wear Tee',
      type: 'Fan Wear',
      year: '2025/2026',
      price: 12000,
      description: 'Comfort fan wear with APR style. Perfect for match day.',
      sizes: ['S', 'M', 'L', 'XL', 'XXL'],
      material: 'Cotton',
      fabricType: 'Jersey Knit',
      fit: 'Loose',
      careInstructions: 'Wash inside out.',
      origin: 'Rwanda',
      features: ['Soft cotton', 'Everyday fit'],
      images: [jerseyImage],
      primaryImage: jerseyImage,
      stock: 60,
      status: 'Active',
      category: 'Home',
      tags: ['APR', 'Fan'],
      isFeatured: true
    }
  ];

  for (const j of jerseys) {
    const exists = await findByName(token, 'jerseys', j.name);
    if (exists) {
      console.log('Jersey exists:', exists._id, j.name);
      continue;
    }
    try {
      const created = await createResource(token, 'jerseys', j);
      console.log('Created jersey:', created?.data?._id, j.name);
    } catch (e) {
      console.log('Jersey create failed:', j.name, '-', e.message);
    }
  }

  // 3) Campaign banner (uses banner.jpeg from backend uploads)
  const bannerCampaignName = 'APR Matchday Banner';
  let campaign = await findByName(token, 'campaigns', bannerCampaignName);
  if (!campaign) {
    campaign = (await createResource(token, 'campaigns', {
      name: bannerCampaignName,
      placement: 'Home Top Banner',
      objective: 'Awareness',
      status: 'Active',
      startDate: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      assets: '/uploads/banner.jpeg',
      cta: 'Shop Now',
      audience: 'APR Fans',
      region: 'Rwanda',
      language: 'en',
      notes: 'Sample banner campaign seeded by script'
    })).data;
    console.log('Created campaign:', campaign._id);
  } else {
    console.log('Campaign exists:', campaign._id);
  }

  // 4) Matches: upcoming/live/completed
  const aprLogo = '/uploads/team-logos/APR FC.png';
  const opponent1 = { name: 'RAYON SPORT', logo: '/uploads/team-logos/rayon sport.png' };
  const opponent2 = { name: 'POLICE', logo: '/uploads/team-logos/POLICE.png' };
  const matches = [
    {
      competition: competition._id,
      season: '2025/26',
      matchDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(),
      venue: { name: 'Amahoro Stadium', city: 'Kigali' },
      opponent: opponent1.name,
      homeTeam: 'APR FC',
      homeLogo: aprLogo,
      opponentLogo: opponent1.logo,
      isHome: true,
      status: 'Scheduled',
      broadcast: 'RBA',
      notes: 'Seeded upcoming match'
    },
    {
      competition: competition._id,
      season: '2025/26',
      matchDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
      venue: { name: 'Kigali Pelé Stadium', city: 'Kigali' },
      opponent: opponent2.name,
      homeTeam: 'APR FC',
      homeLogo: aprLogo,
      opponentLogo: opponent2.logo,
      isHome: false,
      status: 'Scheduled',
      broadcast: 'Canal+',
      notes: 'Seeded upcoming match'
    },
    {
      competition: competition._id,
      season: '2025/26',
      matchDate: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
      venue: { name: 'Amahoro Stadium', city: 'Kigali' },
      opponent: 'AS KIGALI',
      homeTeam: 'APR FC',
      homeLogo: aprLogo,
      opponentLogo: '/uploads/team-logos/AS KIGALI.png',
      isHome: true,
      status: 'Live',
      score: { home: 1, away: 0 },
      broadcast: 'RBA',
      notes: 'Seeded live match'
    },
    {
      competition: competition._id,
      season: '2025/26',
      matchDate: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString(),
      venue: { name: 'Amahoro Stadium', city: 'Kigali' },
      opponent: 'GASOGI UNITED',
      homeTeam: 'APR FC',
      homeLogo: aprLogo,
      opponentLogo: '/uploads/team-logos/GASOGI UNITED.png',
      isHome: true,
      status: 'Completed',
      score: { home: 2, away: 1 },
      broadcast: 'Canal+',
      notes: 'Seeded completed match'
    },
    {
      competition: competition._id,
      season: '2025/26',
      matchDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      venue: { name: 'Regional Stadium', city: 'Musanze' },
      opponent: 'MUSANZE FC',
      homeTeam: 'APR FC',
      homeLogo: aprLogo,
      opponentLogo: '/uploads/team-logos/MUSANZE FC.png',
      isHome: false,
      status: 'Completed',
      score: { home: 1, away: 3 },
      broadcast: 'RBA',
      notes: 'Seeded completed match'
    }
  ];

  const existingMatches = (await listResource(token, 'matches', '?limit=200')).data || [];
  for (const m of matches) {
    const dupe = existingMatches.find(
      (x) =>
        String(x?.opponent || '').trim().toLowerCase() === String(m.opponent).trim().toLowerCase() &&
        String(x?.status || '') === String(m.status || '')
    );
    if (dupe) {
      console.log('Match exists:', dupe._id, m.opponent);
      continue;
    }
    try {
      const created = await createResource(token, 'matches', m);
      console.log('Created match:', created?.data?._id, m.opponent);
    } catch (e) {
      console.log('Match create failed:', m.opponent, '-', e.message);
    }
  }

  // 5) Players + transfers (2)
  const samplePlayers = [
    { firstName: 'Eric', lastName: 'Hakizimana', position: 'Midfielder', nationality: 'Rwanda', squadNumber: 8 },
    { firstName: 'Jean', lastName: 'Niyomugabo', position: 'Forward', nationality: 'Rwanda', squadNumber: 9 }
  ];

  const players = [];
  for (const p of samplePlayers) {
    const display = `${p.firstName} ${p.lastName}`;
    let existing = await findPlayer(token, display);
    if (!existing) {
      existing = (await createResource(token, 'players', p)).data;
      console.log('Created player:', existing._id, display);
    } else {
      console.log('Player exists:', existing._id, display);
    }
    players.push(existing);
  }

  const transferItems = [
    {
      player: players[0]._id,
      type: 'In',
      fromClub: 'AS KIGALI',
      toClub: 'APR FC',
      fee: 5000000,
      currency: 'RWF',
      contractYears: 3,
      status: 'Confirmed',
      transferDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Sample transfer seeded by script'
    },
    {
      player: players[1]._id,
      type: 'Out',
      fromClub: 'APR FC',
      toClub: 'GASOGI UNITED',
      fee: 2000000,
      currency: 'RWF',
      contractYears: 2,
      status: 'Rumor',
      transferDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      notes: 'Sample transfer seeded by script'
    }
  ];

  const existingTransfers = (await listResource(token, 'transfers', '?limit=200')).data || [];
  for (const t of transferItems) {
    const dupe = existingTransfers.find(
      (x) => String(x?.player?._id || x?.player || '') === String(t.player) && String(x?.type || '') === String(t.type)
    );
    if (dupe) {
      console.log('Transfer exists:', dupe._id, t.type);
      continue;
    }
    try {
      const created = await createResource(token, 'transfers', t);
      console.log('Created transfer:', created?.data?._id, t.type);
    } catch (e) {
      console.log('Transfer create failed:', t.type, '-', e.message);
    }
  }

  // 6) Fan pulse metrics (2+ cards from DB)
  const fanPulseItems = [
    {
      name: 'Attendance Momentum',
      type: 'Engagement',
      value: '92',
      unit: '%',
      trend: 'Up',
      period: 'Last 5 home matches',
      source: 'APR Analytics',
      status: 'Active',
      visibility: 'Public',
      publishDate: new Date().toISOString()
    },
    {
      name: 'Digital Army',
      type: 'Social',
      value: '2.8M',
      unit: 'followers',
      trend: 'Up',
      period: 'Current season',
      source: 'Social Team',
      status: 'Active',
      visibility: 'Public',
      publishDate: new Date().toISOString()
    }
  ];

  for (const item of fanPulseItems) {
    const exists = await findByName(token, 'fan-pulse', item.name);
    if (exists) {
      console.log('Fan pulse exists:', exists._id, item.name);
      continue;
    }
    try {
      const created = await createResource(token, 'fan-pulse', item);
      console.log('Created fan pulse:', created?.data?._id, item.name);
    } catch (e) {
      console.log('Fan pulse create failed:', item.name, '-', e.message);
    }
  }

  console.log('Done.');
}

main().catch((err) => {
  console.error('Seed failed:', err.message);
  if (err.payload) console.error(err.payload);
  process.exitCode = 1;
});
