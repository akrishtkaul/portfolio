// One-time helper: gets a Spotify refresh token for the "now playing" widget.
//
// Run it in your own terminal (not through Claude), so the secret and token
// never pass through a chat:
//   SPOTIFY_CLIENT_ID=xxx SPOTIFY_CLIENT_SECRET=yyy node scripts/spotify-token.mjs
//
// It opens Spotify's "allow access" page, catches the redirect on
// http://127.0.0.1:8888/callback (add that exact URI to your Spotify app),
// and prints the refresh token. Put it in Vercel as SPOTIFY_REFRESH_TOKEN.
// Scopes are read-only: what's playing now and what played recently.
import http from 'node:http';
import { exec } from 'node:child_process';
import crypto from 'node:crypto';

const CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const REDIRECT_URI = 'http://127.0.0.1:8888/callback';
const SCOPES = 'user-read-currently-playing user-read-recently-played';

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error('Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET first (see the comment at the top of this file).');
  process.exit(1);
}

const state = crypto.randomBytes(12).toString('hex');
const authUrl =
  'https://accounts.spotify.com/authorize?' +
  new URLSearchParams({ client_id: CLIENT_ID, response_type: 'code', redirect_uri: REDIRECT_URI, scope: SCOPES, state });

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, REDIRECT_URI);
  if (url.pathname !== '/callback') {
    res.writeHead(404).end();
    return;
  }
  const code = url.searchParams.get('code');
  if (url.searchParams.get('state') !== state || !code) {
    res.writeHead(400).end('Authorization failed. Close this tab and run the script again.');
    console.error('Authorization failed:', url.searchParams.get('error') || 'state mismatch');
    server.close();
    return;
  }
  try {
    const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: 'Basic ' + Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64'),
      },
      body: new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: REDIRECT_URI }),
    });
    const data = await tokenRes.json();
    if (!data.refresh_token) throw new Error(JSON.stringify(data));
    res.writeHead(200, { 'Content-Type': 'text/plain' }).end('Done! Go back to your terminal. You can close this tab.');
    console.log('\nSPOTIFY_REFRESH_TOKEN=' + data.refresh_token + '\n');
    console.log('Add that to Vercel (Settings → Environment Variables). Keep it private.');
  } catch (err) {
    res.writeHead(500).end('Token exchange failed. Check your terminal.');
    console.error('Token exchange failed:', err.message);
  }
  server.close();
});

server.listen(8888, '127.0.0.1', () => {
  console.log('Opening Spotify in your browser. If it does not open, visit:\n' + authUrl);
  exec(`open "${authUrl}"`);
});
