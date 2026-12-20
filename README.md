# Akrisht's Desk

My personal portfolio — reimagined as a pixel-art desktop, sitting on a desk, looking out over the New York City skyline.

**[akrishtkaul.com](https://akrishtkaul.com)**

## The idea

Portfolio sites tend to look the same: a hero section, a scroll, some cards. I wanted mine to feel like something you'd actually want to poke around in: a little pixel-art desktop booting up in your browser, icons you click, windows you open and close, and a laptop glowing on a desk in front of the NYC skyline. The "desk" framing is just an honest one, since this is where the work actually happens.

It's also an experiment in letting a visitor *ask* instead of just read. There's a small AI assistant living on the laptop screen, grounded only in the content of this site, so you can ask "what's he working on right now?" instead of hunting for it.

## What's here

- **A boot screen with personality.** A pixel progress bar fills up while a random handful of boot messages tick by (brewing iced milo, flashing dashboard firmware, queueing up Daniel Caesar…), then the desk loads.
- **Three scenes.** Morning, evening, and night versions of the desk, picked from your local time on first visit, with a toggle in the corner to cycle through them.
- **A laptop desktop.** Five apps (about, edu, exp, projects, gallery), each opening a window of card-style content pulled from real data, no lorem ipsum.
- **A photo gallery.** Shots from my travels through Singapore, Taiwan, Malaysia, and NYC, with location captions and a full-screen viewer.
- **A live assistant.** A terminal-style chat window backed by the real Claude API, scoped to only answer questions about this site's content.
- **A recruiter-friendly view.** Click the logo (or, on mobile, a small link) and the desk gives way to a cleaner, more traditional page: photo, bio, experience cards, flip-card projects, and a photo strip. Same information, different pace.
- **One source of truth.** Every word of content (bio, projects, experience, education) lives in `src/data/content.json`. Update the JSON and the whole site updates, assistant included.

## Stack

- **Vite + React 19**, no router — it's a single scene, not a set of pages.
- **Tailwind v4**, via the Vite plugin.
- **Vercel Analytics** for privacy-friendly page view counts.
- **Vercel serverless functions** (`api/ask.js`) so the Anthropic API key never touches the browser. Rate-limited per IP and locked to the deployed origin.
- Content, assistant prompt, and every visible section all read from the same `content.json`.

## Running it locally

```bash
npm install
npm run dev
```

To add photos to the gallery (macOS), point the script at a folder or files. It resizes them, strips metadata like GPS, makes thumbnails, and adds them to `src/photos/portfolio/photos.json` for captioning:

```bash
npm run photos -- ~/Desktop/new-pics
```

The assistant needs a real backend to answer, so plain `vite dev` will show a graceful "unavailable" error for it — that's expected. To exercise the full thing, including `/api/ask`:

```bash
npm install -g vercel
vercel link
vercel dev
```

Copy `.env.example` to `.env` and fill in `ANTHROPIC_API_KEY` (get one at [console.anthropic.com](https://console.anthropic.com)). `ALLOWED_ORIGIN` can stay unset locally — it only matters in production, where it's set in Vercel's project settings alongside the API key.

## Structure

```
src/data/content.json     — every piece of content on the site
src/components/Scene.jsx  — the desk, the scaling/scene logic, entry point
src/components/DeskTop.jsx, PanelBody.jsx — icons, windows, content views
src/components/Gallery.jsx — photo grid and full-screen viewer
src/components/BootSequence.jsx — the loading screen
src/photos/portfolio/     — gallery photos, thumbnails, and photos.json captions
scripts/add-photos.mjs    — the `npm run photos` helper
src/components/Assistant.jsx, AssistantContext.jsx — the chat feature
src/components/ProfessionalView.jsx — the recruiter-friendly alternate view
api/ask.js                — the serverless function behind the assistant
```
