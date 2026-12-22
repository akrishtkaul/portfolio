# CLAUDE.md

Context for future Claude sessions on Akrisht's portfolio site (akrishtkaul.com). Read this first.

> **Source photos backup:** the original photos (full size, with GPS) are in the owner's Google Drive in a folder named `portfolio-photos`, with subfolders `portfolio/`, `columbia/`, `projects/` matching the Photos albums (backed up Dec 20, 2026). It's in their personal Google account (folder id `1isOtl5qy43tJpOmp5b6RWlU11LhL92zE`). The Drive connector usually points at the Eulerity work account; the owner switches it to the personal account (claude.ai → Settings → Connectors) when photos are needed, and was confirmed able to see the folder that way on Dec 20, 2026. If a search finds nothing, the connector is probably back on the work account. Mention this backup at the start of a session that needs source photos.
>
> **Adding photos later (owner's chosen workflow):** the owner adds new photos to the matching subfolder of `portfolio-photos` in Drive, connects the Drive connector to the personal account, and asks Claude to add them. Nothing is automatic: the site never reads from Drive. Download the new files, run them through `npm run photos` (gallery) or the same sips pipeline (columbia/projects), ask the owner for city-level captions, then commit and push when asked. Large HEIC originals are clunky through the connector; if that's a problem, suggest Google Drive for desktop, which syncs the folder locally under `~/Library/CloudStorage/`.

## What this is

A personal portfolio presented as a pixel-art desk: a laptop sits in front of a NYC skyline window, its screen is a small desktop with app icons, and a "professional view" (opened via the AK logo) shows a conventional recruiter page with the same content. Vite + React 19 + Tailwind v4, deployed on Vercel. `api/ask.js` is a serverless function that powers the on-screen AI chat (Claude API); it only runs under `vercel dev` or in production, not plain `npm run dev`.

## Commands

- `npm run dev`: local dev server at http://localhost:5173/
- `npm run photos -- <folder or files>`: add gallery photos (see Gallery below)
- `npx eslint src scripts`: lint (run before committing)
- `npx vite build`: production build check

Pushing to `main` deploys. The owner usually asks to "commit and push" explicitly; don't push unprompted.

## Where things live

- **All site content:** `src/data/content.json`. Bio, items (experience + projects), education, skills, status bar, and the chat bot's background notes (`about.assistantContext`). Components read from it; don't hardcode content.
  - `items[].professional: true` makes an item show in the professional view. Items without it only show on the laptop.
  - `education[].professionalHonors` overrides `honors` in the professional view only (Columbia shows Dean's List + GPA there; the scholarship shows on the laptop and in the bot).
- **Desk scene + laptop placement:** `src/components/Scene.jsx`. Three scenes (morning / evening / night) in `public/*_scene_v3.webp`, 1344x756 drawn at 1440x810. `SCREEN_RECT` is the measured laptop screen; if the scene art changes, re-measure it (inner screen was x 425–918, y 268–566 in source px).
- **Laptop desktop (icons, windows, assistant box):** `src/components/DeskTop.jsx`
- **Laptop panels:** `src/components/PanelBody.jsx` routes each panel. Each laptop panel has its own look; the professional view keeps the plain version of everything.
  - **About** (in PanelBody): header = suit headshot (the owner tried the bar photo here and went back; status dot removed Dec 22, 2026), name, location (pin icon) and `about.quickFacts` (grad-cap icon) on separate lines, then compact labeled email/github/linkedin buttons left-aligned under them. Layout: left column = header + bio + hint; right column = Spotify card, hobbies, stack. No roles line on the laptop (owner disliked the dot-separated list; `about.taglineWords` still feeds the professional view's typewriter). Below: two columns that wrap on narrow panels: bio paragraphs (all the same color) on the left, with an italic `about.bioHint` as a full-width line under both columns; the stack card stretches to line up with the end of the bio; `about.hobbies` chips ("off the clock") and the tabbed "stack" card on the right. Avoid "·"-separated lists that wrap. Tried and reverted: an "About This Mac" layout. The owner removed a "currently" card; `about.currentlyWorkingOn` now only feeds the chat bot.
  - **Spotify "now playing":** `src/components/NowPlaying.jsx` (card at the top of the About right column, above off the clock + stack) polls `api/now-playing.js` every 10s (edge cache 5s). Music only (podcasts ignored), falls back to last played; Private Session hides plays. Needs `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN` in Vercel (set Dec 21, 2026; refresh token from `scripts/spotify-token.mjs`, run in the owner's own terminal so secrets stay out of chat; redirect URI `http://127.0.0.1:8888/callback`). Renders nothing when the API is unreachable (plain `npm run dev`). Spotify green `#1DB954` is used only on this card.
  - **Bio voice:** casual and short ("Hey there!"), no job titles or company names, no repeating the name/school shown in the header. Owner rejected "kinda doing a lot".
  - **Education:** `src/components/EducationScrapbook.jsx`, a scrapbook page: taped polaroids, honor stamps, sticky notes for Columbia roles (items whose `org` contains the school name), club polaroids/tags, classes on a notebook page. Handwriting font (Caveat) is used only here. Club photos and labels come from the clubs entry in `education` (`photos` keyed by club name, `roles` for labels like "SUITS team"). Everything is centered.
  - **Experience:** `src/components/ExperienceGraph.jsx`, drawn as `git log --graph`: main trunk, one branch per role (forks at start, merges back at end), `HEAD -> main` at today, future roles as dashed `tag: next` commits. Dates are parsed from `items[].dates`. Click a commit for its "diff" (description as a `#` line, bullets as `+` lines, tags, link, write-up). Keep rows compact: the owner pushed back on scrolling.
  - **Projects** (in PanelBody, window title `projects/`): a home screen of pixel app icons; clicking one opens that project's "app page" (big icon, name, link, description, App Store-style sideways row of large screenshots, tags, bullets, write-up) with a "← apps" back button. Icons are `public/icons/apps/<item id>.png`, 32x32 sprites made by Gemini (owner's choice over hand-drawn ones), downscaled by nearest-neighbour sampling of each grid cell; shown at 64px with `image-rendering: pixelated`. Optional `items[].appName` is the short label under the icon. Order: has screenshots, then has a link, then the rest. A screenshot with `"cover": true` (Glug's composed image) is only for the professional view's wide frames and is skipped on the app page.
- **Write-ups (case studies):** an item's optional `caseStudy` ({ title, sections: [{ heading, body }] }) in content.json shows a "read the write-up" button on the laptop card (when expanded) and in the professional view; rendered by `src/components/CaseStudy.jsx`. Written: FSAE BMS, StonksGPT. Only use facts the owner confirmed (open questions: what the 500 ms timeout triggers and how it relates to 10 ms contactor response; StonksGPT trade count and who built the MCP server).
- **Gallery app + photo viewer:** `src/components/Gallery.jsx` (exports `PHOTOS` and `Lightbox`, also used by the professional view's Photos strip). `Lightbox` takes an optional `photos` set (each with `src`, optional `caption`/`location`/`date`), so Education and Projects reuse it.
- **Professional view:** `src/components/ProfessionalView.jsx`, an immersive scroll page (redesigned Dec 22, 2026). Scroll effects come from `src/hooks/useScrollFx.js`, which writes a `--p` (0..1) CSS variable to every `data-fx` element each frame (modes: pin, pass, center, focus, cover); the animation itself is CSS (`.pv-*` in index.css), and everything is turned down under prefers-reduced-motion. Sections: pinned hero (bar photo `src/photos/me/bar.jpg`, AKRISHT / KAUL split apart on scroll; letters rise in on open and KAUL fills blue), About (location + quick facts, bio, education, social buttons; right column = photo collage of headshot/market/pool from `src/photos/me/`, no captions, and the `akrisht.desk` box bottom-aligned with the socials), tagline band, Experience (sticky big company name on desktop; entries fade in/out around the screen centre), Projects (the 3 screenshot projects as stacked sticky cards; the rest in an "Also built" expandable list), Photos (pinned sideways strip of the first 7 gallery photos + "see all"), "Let's talk" outro. Typewriter roles only appear here. Opening fades in; closing fades out. Phones skip the boot countdown and open this view first (LoadingScreen); the desk's AK logo has a "resume view →" label. Screenshot loading is shared via `src/utils/screenshots.js`.
- **Chat bot:** `src/components/Assistant.jsx` (UI) and `api/ask.js` (prompt built from content.json, including each item's role)
- **Styles / animations:** `src/index.css` (desk icons, panel cards, chips, gallery, hints; `.sb-*` scrapbook, `.xp-*` git graph, `.about-*` about panel)
- **Loading screen:** `src/components/BootSequence.jsx` (pixel progress bar + a random 7 of 12 personal boot messages) and `LoadingScreen.jsx`
- **Analytics:** Vercel Analytics, mounted in `src/main.jsx` (`@vercel/analytics`); must be enabled in the Vercel project dashboard
- **Tips that pop up:** `src/hooks/useHint.js` + Scene.jsx (expand tip, gallery tip) and ProfessionalView.jsx (logo tip)

## Design rules (from the owner)

- **Accent color:** blue `#60A5FA` (lighter `#93C5FD` / `#7FAEE8` for secondary bits, `#2B4A75` for hover borders). The old orange `#F0854A` was removed everywhere on purpose; don't bring it back.
- **Laptop body text and desk icon glow stay white/neutral**, not blue.
- **Don't recolor art the owner provides.** Icons in `public/icons/` keep their original colors (blue person, pink folder, green briefcase, orange grad cap, purple camera). Cleaning them up (removing baked-in backgrounds, downscaling to 32x32 sprites) is fine.
- Panels use a "card" style: bordered tiles (`.panel-card`), chips (`.about-chip`), small uppercase section labels, blue hover borders. Match it for anything new.
- Scenes are WebP (`public/*_scene_v3.webp`, ~60 KB each, made with `cwebp -q 82`). `evening_scene_v3.png` is kept only as the og:image link preview, since some apps don't show WebP previews.
- Keep changes scoped to what's asked; the owner has said "you're doing too much" when changes piled up. Ask before broad refactors.

## Photos

Four photo folders, each with full size (~1600px) and `thumbs/` (~720px), all metadata stripped (GPS etc.) via a BMP round trip with `sips`:

- `src/photos/portfolio/`: the Gallery app (see below). Photos app album "portfolio".
- `src/photos/columbia/`: Education scrapbook (campus, BJJ, Bach Society). Photos app album "columbia". Captions in content.json `education[].photos`.
- `src/photos/me/`: candid photos of the owner for the professional view (hero + About collage), from Drive `portfolio-photos/me/`. Owner said no captions.
- `src/photos/projects/`: project screenshots (FitBro, StonksGPT so far). Photos app album "projects". Listed per project in `items[].screenshots`.

To pull from a Photos album: export it with `osascript` (Photos `export ... with using originals`) to the scratchpad, look at each image, then convert with `sips` (BMP round trip, then JPEG at 1600 / 720). This terminal can't read ~/Desktop (macOS privacy), so screenshots saved there must go through Photos or be moved. The originals are backed up in the owner's personal Google Drive, folder `portfolio-photos` (see the note at the top); to use them, either reconnect the Drive connector to the personal account or have the owner download the folder. The originals are also in the Photos app; the processed copies are in git.

### Gallery

Gallery photos are in `src/photos/portfolio/` (full size, ~1600px) with copies in `thumbs/` (~720px). `photos.json` controls order and captions (`location`, `date`). Order is by aesthetics, not date: Singapore (Jewel Changi), Jiufen at night (red lanterns), Morningside Heights first.

To add photos: `npm run photos -- <path>`. It resizes, strips all metadata (GPS etc.) via a BMP round trip, makes thumbnails, and appends entries with `location: null`. Then fill in captions and reorder in `photos.json`. Use city/landmark-level captions only, never exact coordinates. The original album is "portfolio" in the macOS Photos app.

## Open ideas / possible next steps

- **Next steps (owner will tackle later, not urgent; listed Dec 22, 2026).** In order of impact:
  1. **Real FSAE dashboard photos:** once the board is built, the assembled PCB, the display running, the owner at the car. Add to `items[fsae-dash].screenshots` (first stacked card; the PCB, schematic, then CAD images are there now; the CAD is a teammate's, so it stays last; from the owner's LV Dash design doc `~/Downloads/LV Dash.docx`). Real BMS board photos would help too.
  2. **Screenshots for the three picture-less projects:** Add Up Cafe (app screenshots), Minishell (terminal screenshot or short recording), Tire Model Surrogate (model fit vs. real tire data, or the training/results chart). Any project with `screenshots` automatically becomes a stacked card in the professional view and moves up the laptop projects panel. Drop files in Drive `portfolio-photos/projects/`.
  3. **Dashboard write-up:** a `caseStudy` for `fsae-dash` from the LV Dash doc: dual SPI vs. quad SPI (kept the STM32L412, 30 MHz display clock), IDC vs. FFC display connector (chose IDC for connection stability), RS-485 link. Only use what the owner confirms. The project was a team of 3; the owner designed the MCU circuit and everything around it, and did the PCB layout (in Altium). Teammates' work, not the owner's: the COBS packet protocol, input protection/buck converter, Ethernet (RJ45) connector, and the steering wheel CAD.
  4. **Finish the BMS write-up:** the owner needs to answer what the 500 ms SPI timeout triggers (open contactors, retry, CAN fault?) and how it relates to the 10 ms contactor response.
  5. **New headshot:** the owner has a new look but no photos yet. When they do, swap the professional view hero (`src/photos/me/bar.jpg`, `HERO_PHOTO` in ProfessionalView.jsx) and possibly the laptop About photo (currently the suit headshot; the owner tried the bar photo there and disliked it).
- **Dashboard app icon:** `public/icons/apps/fsae-dash.png` is a Gemini F1-wheel sprite, cut to 32x32 by sampling each grid cell and keeping the PNG's own transparency (a small CoreGraphics Swift script; reuse that approach for future Gemini icons). `appName` "FSAE Dash".
- **Phone check passed** (owner, Dec 22, 2026) for the immersive professional view, including load speed; no performance work needed.
- **Bio fade** in the professional view's About was toned down (words never drop below half opacity); owner found the full fade too strong.

- **Glug link:** `items[glug].url` is the website, https://www.glug-wine.com/ (set Dec 20, 2026). No App Store link yet.
- **Project links:** FitBro, StonksGPT (`Tobbs2005/StonksGPT`, a teammate's repo), Add Up Cafe, and What Makes Songs Pop link to GitHub. The Glug repo is private (don't link). Minishell and Tire Model Surrogate have no repo on GitHub yet.
- **WasteWise was removed entirely** (Dec 20, 2026; owner: "bad project, we have stronger stuff"). Don't add it back. FitBro and StonksGPT are the featured projects.
- **Mobile:** the photo viewer was checked at phone sizes (portrait: arrows below, photo height capped so the caption is clear; landscape/short screens: arrows on the sides). The owner is testing the rest on a real phone (timeline, showcase cards, scrapbook, git graph).
- **Glug screenshots (added Dec 20, 2026):** from the Photos album "glug"; Glug is now `["experience", "project"]` with a showcase card titled "Wine Discovery iOS App (Glug)". `glug-cover.jpg` is a composed image (feed, profile, scanner side by side on Glug's cream background, made with `scripts/compose-cover.swift`; see its header for usage), because tall phone screenshots crop badly in 16:9 frames; the owner prefers it over the glug-wine.com hero. Everyone in the screenshots has a public beta-tester account, and two of them are Glug's founders (owner confirmed it's fine). Add Up Cafe screenshots still to come.
- **Laptop opens on About** after the boot screen (Scene.jsx `handleEnter`).
- **Storage Buddy:** card title stays "Full Stack Intern" (confirmed); the Build Lab club tag says "first full-stack engineer · Storage Buddy" on purpose.
- **Branch `og-2025`** (local only, not pushed): the first version of the site from Aug 17, 2025 (commit `030d198`), kept to compare progress.

## Session history (Dec 19–20, 2026)

- Added incoming Amazon SDE internship (Orders team, Seattle, Summer 2027; role "Incoming SDE Intern").
- Refreshed content from the latest resume: Eulerity (Java 25, Jira triage agent, Twilio/Deepgram APIs), FSAE (PCB-to-UI dashboard, Claude review skills), Glug launch, Minishell project, skills, Spring 2027 courses (Computer Networks, Embedded Systems), Class of 2021 Scholarship.
- Rewrote the bio in the owner's voice; kept job names out of the bio. Updated the chat bot's background notes (travel, photography, iced Milo, hobbies).
- Updated the GitHub profile README (separate repo `akrishtkaul/akrishtkaul`).
- Replaced scenes with three new ones (morning / evening / night), re-fit the laptop screen, replaced desk icons, added the gallery app + photo viewer + professional-view Photos strip, switched accent from orange to blue, redesigned about / edu / exp / projects panels as cards, added keyboard support (Tab + Enter/Space) to icons and cards, added a "check out my gallery" tip.
- Professional view: new headshot (`src/assets/akrisht_professional.jpg`, also used on the laptop), added Add Up Cafe + Tire Model Surrogate, removed BU Rocket Propulsion.
- Later the same day: WebP scenes, pixel progress-bar loading screen, GitHub links on projects (also shown on professional-view project cards), Vercel Analytics, README refresh.
- Dec 20, evening: fixed the LinkedIn link (`/in/akrishtkaul/`), linked Glug's website, removed Boston University and BU-era items from the site (owner's call: keep the story on Columbia; BU stays on the résumé/LinkedIn, and the chat bot's notes still mention the transfer). Redesigned Education (scrapbook), Experience (git graph), Projects (screenshots, new order, no dates), and About (status dot, roles line, quick facts, hobbies, tabbed stack).
- Dec 20, late: professional view made more premium (timeline, showcase cards, section headings, plain project cards, desk window), WasteWise removed, laptop panel text bumped ~0.5–1px, write-up reader scrollbar hidden (`.no-scrollbar`). Owner's premium rating was 8.5/10; remaining ideas: Glug screenshots, real-phone test.
