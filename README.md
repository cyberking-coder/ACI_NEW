# 9D Wellness Audit: 3D website

A static website with no build step. Serve the folder with any web host (Vercel: framework preset "Other").
It must be served over http; opening `index.html` directly from disk shows the still version without 3D.
To run it locally: `python3 -m http.server 5177`, then open http://localhost:5177

| File | Purpose |
| --- | --- |
| `js/stage.js` | The 3D scene: glass figure, meridians, lotus, water, night sky, camera moves |
| `js/app.js` | Pages, audit flow, dashboard, and `SCENES`, which tells the stage what each section shows |
| `js/data.js` | The 9 dimensions, 2 additional assessments, all questions and guidance (English, Hindi, Marathi) |
| `js/i18n.js` | Interface text in the three languages |
| `js/engine.js` | Scoring. Replace `Engine.analyse()` with a call to your backend to use a real AI service |
| `js/art.js`, `js/pdf.js` | Icons and flat lotus chart; PDF report |
| `js/sound.js` | Optional ambient sound, off by default |
| `assets/3d/` | The figure (female and male), built by `tools/build-body.py` |
| `vendor/three.min.js` | three.js, bundled from `tools/three-exports.js` with esbuild |

If WebGL is unavailable the site shows a still image and the flat lotus chart. Visitors who ask for reduced motion get no animation.

## Before launch

- Questions, scoring, referral rules and Hindi/Marathi text need professional review.
- Analysis is rule-based and runs in the browser; it is not yet connected to an AI service.
- Data, including consultation requests, stays in the visitor's browser. Accounts and bookings need a backend.

## Credits

Figure: MakeHuman base mesh (CC0). three.js (MIT). Anek typeface by Ek Type (SIL Open Font License, `assets/fonts/OFL.txt`).
