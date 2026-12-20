# CLAUDE.md

Context for future Claude sessions on Akrisht's portfolio site (akrishtkaul.com). Read this first.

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
- **Laptop panels (about, edu, exp, projects, status):** `src/components/PanelBody.jsx`
- **Write-ups (case studies):** an item's optional `caseStudy` ({ title, sections: [{ heading, body }] }) in content.json shows a "read the write-up" button on the laptop card (when expanded) and in the professional view; rendered by `src/components/CaseStudy.jsx`. Written: FSAE BMS, StonksGPT. Only use facts the owner confirmed (open questions: what the 500 ms timeout triggers and how it relates to 10 ms contactor response; StonksGPT trade count and who built the MCP server).
- **Gallery app + photo viewer:** `src/components/Gallery.jsx` (exports `PHOTOS` and `Lightbox`, also used by the professional view's Photos strip)
- **Professional view:** `src/components/ProfessionalView.jsx`
- **Chat bot:** `src/components/Assistant.jsx` (UI) and `api/ask.js` (prompt built from content.json, including each item's role)
- **Styles / animations:** `src/index.css` (desk icons, panel cards, chips, gallery, hints)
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

## Gallery

Photos are in `src/photos/portfolio/` (full size, ~1600px) with copies in `thumbs/` (~720px). `photos.json` controls order and captions (`location`, `date`). Order is by aesthetics, not date: Singapore (Jewel Changi), Jiufen at night (red lanterns), Morningside Heights first.

To add photos: `npm run photos -- <path>`. It resizes, strips all metadata (GPS etc.) via a BMP round trip, makes thumbnails, and appends entries with `location: null`. Then fill in captions and reorder in `photos.json`. Use city/landmark-level captions only, never exact coordinates. The original album is "portfolio" in the macOS Photos app.

## Open ideas / possible next steps

- **Glug App Store link:** Glug (Beli-style iOS wine app, launched Dec 2026, 200+ users) has no `url` yet. It wasn't findable on the App Store by search; get the link from the owner (Share → Copy Link in the App Store app) and set `items[glug].url`.
- **Project links:** FitBro, StonksGPT (`Tobbs2005/StonksGPT`, a teammate's repo), Add Up Cafe, and What Makes Songs Pop link to GitHub. WasteWise and Glug repos are private (don't link). Minishell and Tire Model Surrogate have no repo on GitHub yet.
- **WasteWise** has no result/metric yet, so it was un-featured and moved below the other projects. FitBro and StonksGPT are the featured projects. WasteWise and FitBro were finished in Aug 2026.
- **Minishell date** is a guess ("2026").
- **Mobile:** layout changes this session (5 icons, card panels, photo viewer arrows below the photo on phones) haven't been checked on a real phone.

## Session history (Dec 19–20, 2026)

- Added incoming Amazon SDE internship (Orders team, Seattle, Summer 2027; role "Incoming SDE Intern").
- Refreshed content from the latest resume: Eulerity (Java 25, Jira triage agent, Twilio/Deepgram APIs), FSAE (PCB-to-UI dashboard, Claude review skills), Glug launch, Minishell project, skills, Spring 2027 courses (Computer Networks, Embedded Systems), Class of 2021 Scholarship.
- Rewrote the bio in the owner's voice; kept job names out of the bio. Updated the chat bot's background notes (travel, photography, iced Milo, hobbies).
- Updated the GitHub profile README (separate repo `akrishtkaul/akrishtkaul`).
- Replaced scenes with three new ones (morning / evening / night), re-fit the laptop screen, replaced desk icons, added the gallery app + photo viewer + professional-view Photos strip, switched accent from orange to blue, redesigned about / edu / exp / projects panels as cards, added keyboard support (Tab + Enter/Space) to icons and cards, added a "check out my gallery" tip.
- Professional view: new headshot (`src/assets/akrisht_professional.jpg`, also used on the laptop), added Add Up Cafe + Tire Model Surrogate, removed BU Rocket Propulsion.
- Later the same day: WebP scenes, pixel progress-bar loading screen, GitHub links on projects (also shown on professional-view project cards), Vercel Analytics, README refresh.
