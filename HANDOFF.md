# Personal site — parked 2026-11-28

Status: built, NOT published. Astro site in /workspace/stephen-site, domain set to scrjr.com (src/site.config.ts, public/CNAME).

Decisions made
- Site lives at scrjr.com (apex + www). Stephen will take down the Vercel "Bitcoin Risk Score" app (not moving it).
- Host: GitHub Pages via repo scraymondjr/scraymondjr.github.io (replaces old Jekyll placeholder).

Still needed from Stephen
- Explicit OK to replace the repo and publish.
- Bio, interests, optional photo for About page.
- Set showDrafts=false before launch (3 draft posts).

DNS (Namecheap), after removing Vercel records
- A @ -> 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
- (optional) AAAA @ -> 2606:50c0:8000::153 ... 2606:50c0:8003::153
- CNAME www -> scraymondjr.github.io
- Then enable Enforce HTTPS in Pages settings.
