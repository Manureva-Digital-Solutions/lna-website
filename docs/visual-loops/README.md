# Home-page visual loops (8 Dec 2026)

Four short loops that replace home-page visuals, in the same look as the hero video (LNAW-157).
Fictional issuers and sample values only, matching the hero.

| Slot                 | Replaces                                                        | Files in `public/media/loops/`                                  | Desktop / mobile               | Length |
| -------------------- | --------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------ | ------ |
| P1 Three steps       | `ThreeStepsVisuals` (home "Trois étapes" + About)               | `lna-steps-{fr,en}[-mobile].{webm,mp4}` + `-poster.webp`        | 1920×608 / 720×750             | 12 s   |
| P2 Today vs with LNA | `FilledComparisonSheet` ("Chaque champ à sa place")             | `lna-before-after-{fr,en}[-mobile].{webm,mp4}` + `-poster.webp` | 1840×1000 / 720×1410           | 12 s   |
| P3 Mixed batch       | `RoleClassification` tile ("Déposez le paquet entier, mélangé") | `lna-mixed-batch-{fr,en}.{webm,mp4}` + `-poster.webp`           | 1280×600 (same file on mobile) | 8 s    |
| P4 Your own template | `BeforeAfterExcel` tile ("Votre modèle Excel, pas le nôtre")    | `lna-your-template-{fr,en}.{webm,mp4}` + `-poster.webp`         | 1280×600 (same file on mobile) | 8 s    |

Desktop files are 2× the CSS size: P1 displays at 1360×430, P2 at 920×500, P3/P4 at 640×300.
Largest file: 286 KB (WebM). Mobile files: under 190 KB. Posters: under 55 KB.

Integration, same pattern as `HeroLoopVisual`:

- `preload="none"`, muted, `playsInline`, loop; play only when on screen (IntersectionObserver), pause off screen.
- WebM first, MP4 fallback. No GIF.
- `prefers-reduced-motion: reduce` → poster only.
- Fixed `aspect-ratio` box to avoid layout shift; mobile sources via `<source media="(max-width: 671px)">` for P1 and P2.
- Pause/play control (WCAG 2.2.2), FR/EN labels from `common.productLoop`.
- Keep the step titles and descriptions as HTML text above the P1 video (SEO); the video has its own small step labels.

Source scenes: `source/` (HTML scenes with a `render(t)` clock and the Playwright frame-capture script `cap.js`).
Scenes load fonts from `fonts/` (copy `src/fonts/*.woff2` beside them). Re-render: `node cap.js p1 fr 0 24 out/` then encode with ffmpeg (VP9 CRF 42–48, x264 CRF 30–33).
