// Project screenshots: src/photos/projects/ (full ~1600px) + thumbs/ (~720px),
// listed per project in content.json (items[].screenshots). Used by the
// laptop's projects panel and the professional view.
const FULL = import.meta.glob('../photos/projects/*.jpg', { eager: true, import: 'default' });
const THUMBS = import.meta.glob('../photos/projects/thumbs/*.jpg', { eager: true, import: 'default' });

export function screenshotsOf(item) {
  return (item.screenshots || [])
    .map((m) => {
      const src = FULL[`../photos/projects/${m.file}`];
      return src ? { ...m, src, thumb: THUMBS[`../photos/projects/thumbs/${m.file}`] || src } : null;
    })
    .filter(Boolean);
}
