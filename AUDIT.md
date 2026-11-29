# Portfolio Audit — v2 overhaul

Date: 2026-11-29
Target audited: https://yosef-ibrahim.github.io/Portfolio/
Tool: Lighthouse 12 (headless Chrome, mobile emulation, default throttling)

## Lighthouse (before)

| Category | Score |
| --- | --- |
| Performance | **74** |
| Accessibility | **98** |
| Best Practices | **96** |
| SEO | **91** |

Core metrics: FCP 1.7 s · LCP 15.3 s · TBT 0 ms · CLS 0 · Speed Index 2.5 s · TTI 15.4 s

### Performance findings
- `MyPic.jpg` is 1.76 MB and is the hero image → LCP 15.3 s on mobile.
- `modern-image-formats` / `uses-responsive-images` / `image-delivery-insight` fail: JPEG and PNG served at full size.
- `render-blocking-resources`: Google Fonts stylesheet blocks first paint.
- `errors-in-console`: 6 × 404 from `cdn.simpleicons.org` (powerbi, microsoftexcel, matplotlib, seaborn, microsoftsqlserver, …).

### Accessibility findings
- `heading-order`: `<h4>` used under `<h2>` in the Skills section (skips `<h3>`).

### SEO / Best Practices findings
- No `<meta name="description">`.
- Console 404s count against Best Practices.
- Hero "Download CV" points to `Youssef_CV_Final.pdf`, which is **not in the repo** (404).

## Files in the repo

```
index.html                27 KB   page markup (sections 01–09)
style.css                 17 KB   all styling, light/dark tokens
script.js                  3 KB   theme toggle, nav, scroll reveal, back-to-top
MyPic.jpg               1.76 MB   hero portrait
StarAnalysis.jpg         116 KB   project thumb
Netflix.png               76 KB   project thumb
FCAIVisualizer.png       139 KB   project thumb
ImpactTracker.png        423 KB   project thumb
GenAI_Certificate.png    232 KB   certificate
HackthonCertificate.jpg   63 KB   certificate
ExcellenceWeb.jpg        103 KB   certificate
CyberSecurite.png        524 KB   certificate
README.md                 39 B
```

Workflow: `.github/workflows` static Pages deployment (GitHub Actions).
Remote: `https://github.com/Yosef-Ibrahim/Portfolio.git` (branch `main`, GitHub Pages).

## Content inventory to preserve (nothing may be deleted)

| Section | Content |
| --- | --- |
| Hero | Name, role, quote "I turn raw data into clear, confident decisions.", sub-quote, photo, CTAs, socials |
| 01 About | 4 paragraphs, NTI Top 2 %, Star Union Best Member, Hackathon 2nd, GPA 3.08 |
| 02 Experience | iSchool, DEPI, Star Union Data Analyst, FlyRank AI, CIB |
| 03 Education | B.Sc. CS, Cairo University FCAI, 2024–2028, courses |
| 04 Projects | 6 cards (Star Union, Netflix, FCAI, ATHATHI, Philanthropy Tracker, Sales & BI Excel) |
| 05 Volunteering | Children's University Initiative, 3 sessions, 20+ learners |
| 06 Skills | Data & Analytics, Programming, Soft Skills |
| 07 Tools | 14 tools (Python … MS SQL Server) |
| 08 Certifications | 5 certificates (CIB GenAI, DEPI, Hackathon 2nd, NTI Excellence, Cybersecurity) |
| 09 Contact | Email, phone, location, LinkedIn, GitHub, DataCamp, Codeforces, footer note |

## Planned fixes (v2)

1. Design system: dark "calm data terminal" by default with system-aware light mode, tokenised palette, Inter + JetBrains Mono, 12-col grid, 1100 px max width.
2. Performance: resize/compress hero and card images (target < 150 KB hero), width/height attributes, lazy loading below the fold, preconnect fonts, replace broken icon CDN calls with inline SVG, meta description.
3. Semantics: single `<h1>`, sequential `<h2>`/`<h3>`, skip link, focus-visible rings, `aria-current` scroll-spy, `<dialog>` lightbox and command palette, reduced-motion fallbacks.
4. Projects: keep all 6, add filters (All / Power BI / Python / Database / AI / Web), add DS-ML-Reference, CYBER_ARENA.SYS (repo `Mojo`), AVL & BST Visualizer, KOVA (private client card with screenshot placeholder).
5. Certificates: compact grid + accessible lightbox, every certificate kept.
6. Contact: action buttons (Email, LinkedIn, GitHub, WhatsApp/phone, CV pending `TODO(cv)`).
7. Motion: typed hero terminal, drifting sparkline canvas, count-up metrics, scroll reveals, card hover, timeline draw, Ctrl+K palette — all disabled under `prefers-reduced-motion` and paused when the tab is hidden.
