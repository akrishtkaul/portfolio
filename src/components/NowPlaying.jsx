import { useEffect, useState } from 'react';
import { FaSpotify } from 'react-icons/fa';

// What the owner is listening to on Spotify (api/now-playing.js), shown in
// the About header. Polls every 30s while visible. Renders nothing if the
// API isn't reachable (plain `npm run dev`) or not configured, so it never
// leaves an empty box.
const POLL_MS = 30_000;

export default function NowPlaying() {
  const [track, setTrack] = useState(null);

  useEffect(() => {
    let alive = true;
    const load = async () => {
      if (document.hidden) return;
      try {
        const res = await fetch('/api/now-playing');
        if (!res.ok) return;
        const data = await res.json();
        if (alive && data?.title) setTrack(data);
      } catch {
        // Offline or no API locally: keep whatever we had.
      }
    };
    load();
    const id = setInterval(load, POLL_MS);
    document.addEventListener('visibilitychange', load);
    return () => {
      alive = false;
      clearInterval(id);
      document.removeEventListener('visibilitychange', load);
    };
  }, []);

  if (!track) return null;

  return (
    <a
      href={track.url || 'https://open.spotify.com'}
      target="_blank"
      rel="noreferrer"
      className="np-card"
      title={`${track.title} by ${track.artist} on Spotify`}
    >
      {track.image && <img src={track.image} alt="" className="np-art" />}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div className="np-label">
          {track.playing ? (
            <span className="np-eq" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          ) : (
            <FaSpotify style={{ flex: 'none' }} />
          )}
          {track.playing ? 'listening to' : 'last played'}
        </div>
        <div className="np-title">{track.title}</div>
        <div className="np-artist">{track.artist}</div>
      </div>
    </a>
  );
}
