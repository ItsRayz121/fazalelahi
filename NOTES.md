# NOTES — Stir pass on fazalelahi.xyz (started 2026-12-15)

## Handover (2026-12-16)

**Where it is.** The site root (`index.html`, `render.js`, `admin.html`), branch `stir-redesign`, not pushed yet. It must be served, not opened by double click (it reads `data.js` and Supabase with fetch): `python -m http.server 8137`, then http://127.0.0.1:8137/.

**Time.** Started 2026-12-15 19:17 PKT, handed over 2026-12-16 about 04:50 PKT (about 9½ hours, with breaks).

**What changed.** The proof of work (case figures that roll in), the services (cards with photos, bullet points and a "Not sure which fits?" card with WhatsApp and Email), the events (badges, X Space tickets), the experience table (descriptions, whole row clickable), the phone layout of each, the "pass" card in the first screen, the dock on phones, image sizes and YouTube thumbnails. The admin's section switches were updated to the new section list. Header, first-screen text, network, about, contact, footer, fonts and colours were kept.

**Provisional / for the client to supply.**
- A larger "about" photo (at least 1000 px wide; the current file is 853 px, a little soft on big Retina screens).
- A larger Bybit logo (96 px or more; the file is 48 px).
- The "CreatorX & CBS" event: reorder its photos in the admin so a room photo is the cover (the first one is a screenshot of a post).
- One YouTube video (AoEOZwi4HoI) has no HD thumbnail on YouTube's side; it shows the 640 px one.

**Not checked.** Safari and Firefox (only Chrome/Chromium); a real phone (emulated 390 px only); the live Supabase data after deploy (checked against the current cloud data locally); with a screen reader (keyboard only).

**Before it goes online.** Critical launch rules checked on the page and passing: doctype, charset, viewport, lang, alt text, names on every button/link/field, heading order, no duplicate IDs, skip link, no eval, no mixed content, canonical, description, structured data; security headers are in `vercel.json` (CSP, X-Frame-Options, nosniff, Referrer, Permissions). Settled only by the launch: HTTPS/HSTS (Vercel's), the domain, analytics. Lighthouse mobile (local, two runs each), main branch before → this version: performance 77/92 → 97/97, total blocking time 1020/330 ms → 180/190 ms, LCP 1.2/1.1 s → 1.4/1.4 s, CLS 0 → 0, accessibility, best practices and SEO 100 throughout.

**Last check-page verdict, as printed:** "4 mistake(s). Fix them, then run again." The four: 3 × "Photo or film drawn larger than its pixels" (about photo, the AoEOZwi4HoI thumbnail, the Bybit logo) and 1 × "Image or file that does not load" (YouTube's missing maxresdefault for AoEOZwi4HoI, which the page falls back from). All four need files only the client or YouTube can provide; everything else is clean.

**DESIGN.md** beside `index.html` describes the design (type, colours, spacing, motion, do's and don'ts) for whoever edits the site next. `.stir/`, `NOTES.md` and `DESIGN.md` are in `.vercelignore` and are not published.


## Trade research (step 2)
Searched: "Web3 KOL manager personal website portfolio", "crypto KOL agency Asia market entry case studies", Pakistan PVARA marketing rules.
- Personal Web3 growth / KOL portfolios: mostly Notion pages (Andrii Rudenko, Hasib Hassan), GitHub-pages templates (CryptoLord, AjeeCrypt), Lovable/Render one-pagers ("Onchain since day one · Open for new collabs", "Available for Collabs"), job-board profiles (cryptojobslist, web3.career).
  - First screen: handle + role stack ("KOL Manager · Community Builder · Growth"), avatar/PFP, "Open for collabs".
  - Main action: "DM on X / Telegram", "Work with me", email.
  - Price shape: none; quote.
  - Sections: role stack → about → projects/experience with metrics → KOL network size → contact.
  - Images: PFPs, project logos; almost never a real photo of the person at work.
  - Trust: project logos, claimed numbers (users, KOLs managed, views) — rarely backed by proof.
- KOL agencies selling Asia market entry (X10, Satoshi Consulting, theKOLLAB, ICODA, Hypersilk, AWISEE):
  - First screen: "launch in Asia" promise + client exchange logos (MEXC, Bybit…), "Book a call".
  - Sections: promise → clients → services (KOL, community, PR, market entry per country) → case studies with views/users → process → contact.
  - Price shape: quote; some state "from $3,500".
  - Trust: named clients, campaign figures, Clutch reviews.
- Conventions (6+ of 10): role/promise headline; logo row of projects worked with; metrics as the proof; services list; experience/project timeline; one contact action repeated (book a call / DM).
- Category does badly: (1) numbers with nothing behind them; (2) PFPs and logo walls, no real person, no real room; (3) Notion/template look — any name could be swapped in.
- Fazal's edge: he is physically there — 19 sets of event photos in Lahore, Multan, Sukkur, LUMS, Binance, MEXC; a real face; a YouTube channel with real videos. That is what the others cannot show.

## Trade lines (references/trade.md part 7)
1. Trade: a person sold as a portfolio — Web3 growth lead / KOL manager / regional lead in Pakistan, hired by projects and exchanges (quote-based B2B service) + crypto educator on YouTube (second audience). Main action: "Discuss your project" (form / WhatsApp / email). Second: learner channels (Telegram, WhatsApp, YouTube), one band near the end.
2. Conventions kept: role + region in the headline; partner logo row; case figures as proof (with photos as evidence); services with what each includes + the 4-step process; experience timeline; contact repeated. Broken: no "8 stats band" — the numbers live inside the cases that earned them.
3. First screen: headline "I grow Web3 communities across South Asia" (role, region, promise), his real photo on the event pass, "Discuss your project" visible on laptop AND phone.
4. Price: none (quote). Kept as quote; the 4 steps say how it runs.
5. Images: portrait (client), event photos (client), handshake photos (client), YouTube thumbnails (client's channel), partner logos (official files already in assets/logos).
6. Regulated: finance / crypto, Pakistan. Source: cryptoverselawyers.io guide (30 Aug 2026) on Virtual Assets Act 2026 + PVAS Regulations 2026 — secondary source, client must confirm. Rules that change the page: never imply PVARA approval or licence; promotions of exchanges carry risk wording; affiliate links disclosed. Page keeps "Not financial advice" + affiliate disclosure next to the exchange links; no return promises; testimonials stay hidden (current ones are not attributable to real named people — never shown as real).

## What is left, section by section (end of step 7, 2026-12-15)
- header: kept; links now one fixed width each so the font swap moves nothing.
- hero: kept; partner row on a 4-column grid; the pass hangs on a Verlet rope (idea of ref-290 #1, own code).
- cases (proof, ref-239 #3): done; figures roll once. Left: nothing.
- services (ref-239 #4): done; phone = sideways strip. Left: real photos per service are event photos of him, not shoot photos.
- events (badges + ref-233 #5 tickets): done. Left: X Space tickets have no dates (data has none).
- network: kept, 11 faces + "+53" tile. Left: check the 400px crops for cut faces.
- about + experience (ref-323 #10): done; role under company on phone only.
- learn band: regrouped. Left: one YouTube video (AoEOZwi4HoI) has no HD thumbnail (falls back to 480px); Bybit logo file is 48px.
- contact: kept; hover transitions added.
- footer: kept.
- Provisional: about photo source is 853px wide (soft on retina at 1728); a larger original from the client would fix it.
