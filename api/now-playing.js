// "Now playing" for the About panel: what the owner is listening to on Spotify.
// Music only: podcasts/episodes are ignored. Falls back to the last played
// track. Private Session plays never show up (Spotify hides them).
//
// Needs SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN in
// Vercel (refresh token from scripts/spotify-token.mjs). Read-only scopes.
// Only runs under `vercel dev` or in production, like api/ask.js.

const TOKEN_URL = 'https://accounts.spotify.com/api/token';
const API = 'https://api.spotify.com/v1/me/player';

// Access tokens last an hour; keep one per warm instance instead of
// refreshing on every request.
let cached = { token: null, expires: 0 };

async function accessToken() {
  if (cached.token && Date.now() < cached.expires - 60_000) return cached.token;
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret, SPOTIFY_REFRESH_TOKEN: refresh } = process.env;
  const res = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: 'Basic ' + Buffer.from(`${id}:${secret}`).toString('base64'),
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refresh }),
  });
  if (!res.ok) throw new Error(`token ${res.status}`);
  const data = await res.json();
  cached = { token: data.access_token, expires: Date.now() + data.expires_in * 1000 };
  return cached.token;
}

// Only the fields the widget shows.
function shape(track, playing) {
  const images = track.album?.images || [];
  const image = [...images].sort((a, b) => a.width - b.width).find((i) => i.width >= 64) || images[0];
  return {
    playing,
    title: track.name,
    artist: (track.artists || []).map((a) => a.name).join(', '),
    image: image?.url || null,
    url: track.external_urls?.spotify || null,
  };
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }
  const { SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET, SPOTIFY_REFRESH_TOKEN } = process.env;
  if (!SPOTIFY_CLIENT_ID || !SPOTIFY_CLIENT_SECRET || !SPOTIFY_REFRESH_TOKEN) {
    res.status(503).json({ error: 'Not configured.' });
    return;
  }

  try {
    const token = await accessToken();
    const headers = { Authorization: `Bearer ${token}` };

    const now = await fetch(`${API}/currently-playing`, { headers });
    if (now.status === 200) {
      const data = await now.json();
      if (data.currently_playing_type === 'track' && data.item?.type === 'track') {
        // Paused counts as "last played": recently-played only updates after
        // a song finishes, so it would lag behind a song you just paused.
        res.setHeader('Cache-Control', 's-maxage=5, stale-while-revalidate=5');
        res.status(200).json(shape(data.item, !!data.is_playing));
        return;
      }
    }

    const recent = await fetch(`${API}/recently-played?limit=1`, { headers });
    const track = recent.ok ? (await recent.json()).items?.[0]?.track : null;
    res.setHeader('Cache-Control', 's-maxage=5, stale-while-revalidate=5');
    res.status(200).json(track ? shape(track, false) : { playing: false, title: null });
  } catch {
    res.status(502).json({ error: 'Spotify is unavailable right now.' });
  }
}
