/* =====================================================================
   FAZAL ELAHI — Shared Data Layer
   Single source of truth for both index.html (public) and admin.html (CMS).
   All data lives in localStorage under the `fazal_*` namespace.
   The public site reads on load; the admin writes. Defaults below are
   used when a key is missing (first load / fresh browser).
   ===================================================================== */
(function (global) {
  'use strict';

  /* =====================================================================
     SUPABASE CONFIG
     The anon key is PUBLIC-SAFE — it is meant to live in frontend code and
     is protected by Row Level Security (see schema.sql). NEVER put the
     `service_role` or `sb_secret_` key here.
     To disable cloud and run pure-localStorage, blank out SUPABASE_URL.
     ===================================================================== */
  // Supabase runs as a NON-BLOCKING backup/overlay only. The site always renders
  // instantly from the static DEFAULTS below; the cloud read is capped at 2s (see
  // Store.bootstrap) so a slow/asleep project can never delay the page. Admin edits
  // (incl. show/hide toggles) save to cloud and become the live overlay.
  var SUPABASE_URL = 'https://dnprmvvjxbbxbnixjfye.supabase.co';
  var SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRucHJtdnZqeGJieGJuaXhqZnllIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2NjQyNzEsImV4cCI6MjA5NjI0MDI3MX0.eKFF69rTGa2nRiRgP0XijITaPEcCjvaSMWOuhBrxbAo';

  // Contact form delivery. Paste a Formspree endpoint (free, https://formspree.io)
  // to receive submissions by email, e.g. 'https://formspree.io/f/abcdwxyz'.
  // Leave blank to open the visitor's own email app via mailto instead.
  var CONTACT_ENDPOINT = '';

  /* =====================================================================
     CONTENT VERSION
     localStorage is a per-browser cache of the content below. Because
     Store.get() reads that cache first and Store.init() never overwrites an
     existing key, a returning visitor keeps whatever they cached on their
     FIRST visit — new content shipped in DEFAULTS (e.g. added event videos)
     would otherwise never reach them. BUMP THIS STRING whenever DEFAULTS
     content changes; on load, a version mismatch re-seeds the cached content
     keys from DEFAULTS so everyone picks up the update. Format: date + note.
     ===================================================================== */
  var DATA_VERSION = '2026-11-29a-cloud-cutoff';

  /* Cloud rows saved BEFORE this moment are ignored, so an old Supabase copy
     can't overwrite newer DEFAULTS. This matters when the project comes back
     from a pause: on 2026-11-29 its rows dated from July 2026 and would have
     rolled the site back four months. Admin edits saved after this time still
     apply. When you ship new DEFAULTS content and want it to beat existing
     cloud rows, move this forward along with DATA_VERSION, or re-sync the cloud
     from admin. */
  var CLOUD_MIN_UPDATED_AT = '2026-11-29T00:00:00Z';

  var sb = null, cloudEnabled = false;
  try {
    if (global.supabase && /^https?:\/\//.test(SUPABASE_URL) && SUPABASE_ANON_KEY) {
      sb = global.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true }
      });
      cloudEnabled = true;
    }
  } catch (e) { console.warn('Supabase init failed — running local only', e); }

  /* ---------- Default dataset (REAL client data pre-filled) ---------- */
  const DEFAULTS = {
    fazal_profile: {
      name: 'Fazal Elahi',
      tagline: 'YOUR CRYPTO EDUCATION STARTS HERE.',
      subTagline: 'Crypto Educator. Content Creator. Community Builder. Ambassador. BD. KOL Manager. Pakistan Regional Lead.',
      mission: "I help thousands of people earn from crypto through airdrops, testnets, and Web3 opportunities — with zero investment required. From educating beginners to building ecosystems for global Web3 projects, I operate at every level of the crypto space.",
      photo: 'fazal.jpg',
      email: 'fazalelahi5577@gmail.com',
      phone: '+92 309 8336810',
      whatsapp: 'https://wa.me/923098336810',
      linkedin: 'https://www.linkedin.com/in/fazal-elahi-bb59a8212',
      location: 'Pakistan (UTC+5)',
      availability: '50–60 hrs/week',
      cvUrl: '[CV_DOWNLOAD_URL]',
      bio1: "My journey started as an airdrop hunter — not an investor, not a trader. I learned the mechanics of token distribution, community incentives, and what actually makes users stick around when the hype fades. That ground-level experience became the foundation of everything I do today.",
      bio2: "I realized early that most crypto content either targets experienced traders or tries to sell something. I built Learning Hub By Fazal to fill the gap — a place where beginners can learn about airdrops, testnets, and Web3 opportunities without risking a single dollar. Real education. Real opportunities. No investment required.",
      bio3: "That educational credibility opened doors. Web3 projects started approaching me — not just as an educator, but as a community builder, ambassador, and growth partner. Today, I operate across the full Web3 stack: from teaching a beginner their first airdrop, to scaling project ecosystems to 310,000+ active users, to organizing Pakistan's first Web3 physical event.",
      stats: [
        { value: '460,000+', label: 'Users Educated & Scaled', accent: 'gold' },
        { value: '150,000', label: 'Community Built in 6 Months', accent: 'emerald' },
        { value: '310,000+', label: 'Active Users at CreatorX', accent: 'emerald' },
        { value: '20,000+', label: 'Personal Followers', accent: 'gold' },
        { value: '117,000+', label: 'Referral Network Built', accent: 'emerald' },
        { value: '5', label: 'Global Markets', accent: 'blue' },
        { value: '17+', label: 'Events Attended & Organized', accent: 'gold' },
        { value: '60+', label: 'Hours/Week in Web3', accent: 'gold' }
      ],
      expertise: ['Crypto Education','Airdrops','Testnets','DeFi','Community Building','Ambassador Management','KOL Management','Business Development','Web3 Marketing','Airdrop Farming','Growth Strategy','Pakistan Web3','Telegram Communities','Content Strategy','GTM Planning','Tokenomics','Scam Awareness','Zero Investment Crypto']
    },

    fazal_roles: [
      { icon: '📚', title: 'Crypto Educator', color: 'blue', desc: 'Teaching airdrops, testnets, DeFi, and Web3 basics. Zero investment required. Step-by-step for beginners and pros.', visible: true },
      { icon: '🎬', title: 'Content Creator', color: 'red', desc: 'YouTube educator with 20,000+ followers. Two channels. Consistent, research-backed crypto content.', visible: true },
      { icon: '🏘️', title: 'Community Builder', color: 'emerald', desc: 'Built and manages communities of 460,000+ users across Telegram, YouTube, and WhatsApp.', visible: true },
      { icon: '🏅', title: 'Ambassador Program Manager', color: 'gold', desc: 'Designs and runs ambassador programs for Web3 projects. Recruits, trains, and scales regional advocates.', visible: true },
      { icon: '💼', title: 'Business Developer (BD)', color: 'purple', desc: 'Connects Web3 projects with South Asian markets. GTM strategy. Partnership deal-making. Market entry.', visible: true },
      { icon: '🎯', title: 'KOL Manager', color: 'orange', desc: 'Identifies, vets, manages, and tracks high-ROI crypto content creators. Multi-tiered influencer campaigns.', visible: true },
      { icon: '🇵🇰', title: 'Pakistan Ambassador & Regional Manager', color: 'pkgreen', desc: 'Official representative for Web3 projects in Pakistan. Local team building. Regional event organization.', visible: true }
    ],

    fazal_experience: [
      {
        company: 'Elyon Chain', role: 'Community Manager + KOL Manager, South Asia', status: 'Active',
        start: 'Sep 2026', end: 'Present', accent: 'gold', url: 'https://x.com/Elyon_Chain',
        desc: "Running Elyon Chain's community and its KOL program across South Asia.",
        metrics: [], skills: ['Community Management', 'KOL Management', 'South Asia'],
        featured: true
      },
      {
        company: 'Syndicate', role: 'Inner Circle Team', status: 'Completed',
        start: 'Jun 2026', end: 'Aug 2026', accent: 'emerald', url: 'https://x.com/sndcapp',
        desc: "Three months on Syndicate's Inner Circle team.",
        metrics: [], skills: [],
        featured: false
      },
      {
        company: 'CreatorX', role: 'KOL Manager + Pakistan Regional Lead', status: 'Active',
        start: 'Jun 2025', end: 'Present', accent: 'gold',
        desc: "Managing top-tier Web3 KOLs and serving as Pakistan's Regional Lead for CreatorX. Scaled the community from 10,000 to 310,000+ active members through strategic KOL campaigns, ambassador programs, organic content, and regional Pakistan operations.",
        metrics: ['310K+ Active Users','30K Peak DAU','5K Daily Active','🇵🇰 Pakistan Regional Lead'],
        skills: ['KOL Management','Community Scaling','Ambassador Programs','GTM','Content Strategy','Regional Operations'],
        featured: true
      },
      {
        company: 'Efsane Project', role: 'Airdrop & Growth Manager', status: 'Completed',
        start: 'Feb 2025', end: 'Aug 2025', accent: 'emerald',
        desc: "Architected the complete growth strategy for Efsane from zero. Built airdrop mechanics that rewarded actual engagement — not Sybil farming — bootstrapping 150,000 real community members in exactly 6 months with a 117,000+ referral network.",
        metrics: ['150K Community','6 Month Timeline','117K+ Referral Team','0→Full Launch'],
        skills: ['Airdrop Design','Campaign Phasing','Growth Strategy','Community Building','Analytics','BD'],
        featured: true
      }
    ],

    fazal_casestudies: [
      {
        title: 'CreatorX — 10K → 310K+ Users', badge: 'KOL Management + Regional Lead',
        challenge: 'Scale a promising platform past its early-adopter plateau into mainstream Web3 consciousness across South Asian markets.',
        strategy: 'Deployed multi-tiered KOL campaigns targeting highly engaged sub-communities. YouTube creators for long-form education, Telegram alpha groups for immediate momentum, and Pakistan-specific community operations for regional depth.',
        results: 'Grew active user base to 310,000+. Established CreatorX as a dominant player in its niche. Built Pakistan\'s most active CreatorX community.',
        metrics: ['310K+ Active Users','30K Peak DAU','5K Current DAU','Pakistan Regional Operations'],
        tags: ['KOL Management','Community Scaling','Ambassador Programs','GTM','Pakistan Market'],
        proofUrl: '[CREATORX_PROOF_URL]'
      },
      {
        title: 'Efsane — 0 → 150K Community in 6 Months', badge: 'Airdrop & Growth Management',
        challenge: 'Bootstrap a brand-new project from absolute zero to critical mass without burning budget on ineffective paid ads.',
        strategy: 'Architected precision airdrop mechanics rewarding real engagement over Sybil behavior. Leveraged the KOL network and South Asian communities for organic growth loops.',
        results: '150,000 genuine community members in 6 months. 117,000+ referral team built organically. Self-sustaining growth loop established.',
        metrics: ['150K Members','6 Months','117K+ Referral Team','0 to Self-Sustaining'],
        tags: ['Airdrop Design','Community Building','Growth Strategy','BD','Analytics'],
        proofUrl: '[EFSANE_PROOF_URL]'
      }
    ],

    fazal_events: [
      { name: 'First Web3 Physical Event in Pakistan — Lahore', category: 'Milestone', role: 'Organizer & Host', mode: 'In-Person', date: '[EVENT_DATE]', location: 'Lahore, Pakistan', milestone: true, url: '', image: '' },
      { name: 'Money Matters Wealth Expo 2026', category: 'Industry Event', role: 'Attendee/Representative', mode: 'In-Person', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'OKX Booth — Regional Web3 Summit', category: 'Exchange Partner', role: 'Regional Representative', mode: 'In-Person', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'Crypto Fundamentals Expo — Community', category: 'Education', role: 'Educator/Speaker', mode: 'In-Person', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'CreatorX Pakistan Community Meet', category: 'Network', role: 'Organizer', mode: 'In-Person', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'CreatorX Pakistan Launch Event', category: 'Network', role: 'Regional Lead', mode: 'In-Person', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'CreatorX Team — Community Leaders', category: 'Network', role: 'Team Lead', mode: 'Virtual', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'KOL Partner Onboarding — CreatorX', category: 'Partnership', role: 'KOL Manager', mode: 'Virtual', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'KOL Partner — CreatorX Campaign', category: 'Partnership', role: 'KOL Manager', mode: 'Virtual', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'AMA Speaker — The Reign of SocialFi', category: 'Speaker', role: 'AMA Host/Speaker', mode: 'Virtual', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'Bitget Wallet x CreatorX — Task2get', category: 'Campaign', role: 'Campaign Manager', mode: 'Virtual', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'Gate Web3 x CreatorX — BountyDrop', category: 'Campaign', role: 'Campaign Manager', mode: 'Virtual', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'Presenting CreatorX — Live Pitch Event', category: 'Speaker', role: 'Presenter', mode: 'Virtual', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'KOL Partner — CreatorX Event', category: 'Partnership', role: 'KOL Manager', mode: 'Virtual', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'CreatorX Event — KOL Onboarding', category: 'Network', role: 'KOL Manager', mode: 'Virtual', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'CreatorX — Content Creator Meet', category: 'Network', role: 'Educator/Host', mode: 'Virtual', date: '[EVENT_DATE]', location: '', milestone: false, url: '', image: '' },
      { name: 'CreatorX Community — Pakistan Team', category: 'Network', role: 'Regional Manager', mode: 'In-Person', date: '[EVENT_DATE]', location: 'Pakistan', milestone: false, url: '', image: '' }
    ],

    /* ---- Event Gallery (real events with curated photos + optional videos) ----
       Each item: { title, category, role, location, date, milestone, media:[ {type:'image'|'video', src, caption} ] }
       Managed in admin → "Events & Gallery". `date` (e.g. 'Mar 2026') powers the timeline order. */
    fazal_gallery: [
      {
        title: "Organized Pakistan's First Web3 Physical Event — Lahore", category: 'Milestone', role: 'Organizer & Host', location: 'Lahore, Pakistan', date: '', milestone: true,
        bannerVideo: true, bannerLabel: 'First Web3 — Lahore', hideCard: true,
        media: [
        { type: 'video', src: 'https://drive.google.com/file/d/1gFsqBR4O1W8FJYmVLuNrufD0jyQANsG9/view?usp=sharing', orient: 'landscape', caption: '' }
        ]
      },
      {
        title: 'CreatorX Third Event — Multan', category: 'CreatorX', role: 'Organizer & Host', location: 'Multan, Pakistan', date: '', milestone: false,
        bannerVideo: true, bannerLabel: 'CreatorX Multan',
        media: [
        { type: 'video', src: 'https://drive.google.com/file/d/1_OD30Rj_7VRh0wnRMjiWVHiSYJm3rMbK/view?usp=sharing', orient: 'landscape', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-multan/creatorx-multan-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-multan/creatorx-multan-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-multan/creatorx-multan-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-multan/creatorx-multan-4.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-multan/creatorx-multan-5.jpg', caption: '' }
        ]
      },
      {
        title: 'CreatorX Second Event — Sukkur', category: 'CreatorX', role: 'Organizer & Host', location: 'Sukkur, Pakistan', date: '', milestone: false,
        bannerVideo: true, bannerLabel: 'CreatorX Sukkur',
        media: [
        { type: 'video', src: 'https://drive.google.com/file/d/1ucERO5DvapdEHHkk5am_JuZgiGvLv8nr/view?usp=sharing', orient: 'landscape', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-sukkur/creatorx-sukkur-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-sukkur/creatorx-sukkur-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-sukkur/creatorx-sukkur-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-sukkur/creatorx-sukkur-4.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-sukkur/creatorx-sukkur-5.jpg', caption: '' }
        ]
      },
      {
        title: 'CreatorX First Event — Lahore', category: 'CreatorX', role: 'Organizer & Host', location: 'Lahore, Pakistan', date: '', milestone: false,
        media: [
        { type: 'video', src: 'https://drive.google.com/file/d/1gFsqBR4O1W8FJYmVLuNrufD0jyQANsG9/view?usp=sharing', orient: 'landscape', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-lahore/creatorx-lahore-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-lahore/creatorx-lahore-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-lahore/creatorx-lahore-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-lahore/creatorx-lahore-4.jpg', caption: '' }
        ]
      },
      {
        title: 'CreatorX & CBS', category: 'CreatorX', role: 'Partner / Host', location: 'Pakistan', date: '', milestone: false,
        bannerVideo: true, bannerLabel: 'CreatorX & CBS',
        media: [
        { type: 'video', src: 'https://drive.google.com/file/d/1LoKL07Wy6x6sTvW2rIJwCXV2qDF1BDGN/view?usp=sharing', orient: 'landscape', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-cbs/creatorx-cbs-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-cbs/creatorx-cbs-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-cbs/creatorx-cbs-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-cbs/creatorx-cbs-4.jpg', caption: '' },
        { type: 'image', src: 'assets/events/creatorx-cbs/creatorx-cbs-5.jpg', caption: '' }
        ]
      },
      {
        title: 'Binance January Event', category: 'Exchange', role: 'Attendee / Representative', location: '', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/binance-january/binance-january-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/binance-january/binance-january-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/binance-january/binance-january-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/binance-january/binance-january-4.jpg', caption: '' },
        { type: 'image', src: 'assets/events/binance-january/binance-january-5.jpg', caption: '' }
        ]
      },
      {
        title: 'Binance Pizza Day Event', category: 'Exchange', role: 'Attendee / Representative', location: '', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/binance-pizza-day/binance-pizza-day-1.png', caption: '' },
        { type: 'image', src: 'assets/events/binance-pizza-day/binance-pizza-day-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/binance-pizza-day/binance-pizza-day-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/binance-pizza-day/binance-pizza-day-4.jpg', caption: '' },
        { type: 'image', src: 'assets/events/binance-pizza-day/binance-pizza-day-5.jpg', caption: '' }
        ]
      },
      {
        title: 'LUMS Event', category: 'University', role: 'Speaker', location: 'LUMS, Lahore', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/lums/lums-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/lums/lums-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/lums/lums-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/lums/lums-4.jpg', caption: '' },
        { type: 'image', src: 'assets/events/lums/lums-5.jpg', caption: '' }
        ]
      },
      {
        title: 'Money Matters', category: 'Industry Event', role: 'Attendee / Representative', location: '', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/money-matters/money-matters-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/money-matters/money-matters-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/money-matters/money-matters-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/money-matters/money-matters-4.jpg', caption: '' },
        { type: 'image', src: 'assets/events/money-matters/money-matters-5.jpg', caption: '' }
        ]
      },
      {
        title: 'Edversity, OKX & BingX', category: 'Exchange', role: 'Representative', location: '', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/edversity-okx-bingx/edversity-okx-bingx-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/edversity-okx-bingx/edversity-okx-bingx-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/edversity-okx-bingx/edversity-okx-bingx-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/edversity-okx-bingx/edversity-okx-bingx-4.jpg', caption: '' },
        { type: 'image', src: 'assets/events/edversity-okx-bingx/edversity-okx-bingx-5.jpg', caption: '' }
        ]
      },
      {
        title: 'MEXC Event — Lahore', category: 'Exchange', role: 'Representative', location: 'Lahore, Pakistan', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/mexc-lahore/mexc-lahore-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/mexc-lahore/mexc-lahore-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/mexc-lahore/mexc-lahore-3.jpg', caption: '' }
        ]
      },
      {
        title: 'OPCat Layer', category: 'Speaker', role: 'Speaker', location: '', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/opcat-layer/opcat-layer-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/opcat-layer/opcat-layer-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/opcat-layer/opcat-layer-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/opcat-layer/opcat-layer-4.jpg', caption: '' }
        ]
      },
      {
        title: 'Tilted', category: 'Speaker', role: 'Speaker', location: '', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/tilted/tilted-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/tilted/tilted-2.jpg', caption: '' },
        { type: 'image', src: 'assets/events/tilted/tilted-3.jpg', caption: '' },
        { type: 'image', src: 'assets/events/tilted/tilted-4.jpg', caption: '' },
        { type: 'image', src: 'assets/events/tilted/tilted-5.jpg', caption: '' }
        ]
      },
      {
        title: 'Wealth Season', category: 'Speaker', role: 'Speaker', location: '', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/wealth-season/wealth-season-1.jpg', caption: '' },
        { type: 'image', src: 'assets/events/wealth-season/wealth-season-2.jpg', caption: '' }
        ]
      },
      {
        title: 'Emergence Marketing', category: 'Speaker', role: 'Speaker', location: '', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/emergence-marketing/emergence-marketing-1.jpg', caption: '' }
        ]
      },
      {
        title: 'Stand in Gold', category: 'Speaker', role: 'Speaker', location: '', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/stand-in-gold/stand-in-gold-1.jpg', caption: '' }
        ]
      },
      {
        title: 'Dev3Pack', category: 'Speaker', role: 'Speaker', location: '', date: '', milestone: false,
        media: [
        { type: 'image', src: 'assets/events/dev3pack/dev3pack-1.jpg', caption: '' }
        ]
      }
    ],

    fazal_projects: [],

    fazal_kol_network: {
      intro: "My KOL management goes beyond just connecting projects with influencers. I engineer growth loops — matching the right creator with the right audience, at the right time, with the right incentive structure. The result: sticky users who care about the tech, not just the airdrop.",
      partners: [
        { name: '@tabraizshams', platform: 'YouTube Partner', url: 'https://youtube.com/@tabraizshams', followers: '', country: '🇵🇰 Pakistan', avatar: '' },
        { name: '@imroztricks', platform: 'YouTube Partner', url: 'https://youtube.com/@imroztricks', followers: '', country: '🇵🇰 Pakistan', avatar: '' },
        { name: '@shahidbaloch2.0', platform: 'YouTube Partner', url: 'https://youtube.com/@shahidbaloch2.0', followers: '', country: '🇵🇰 Pakistan', avatar: '' }
      ],
      markets: [
        { flag: '🇵🇰', name: 'Pakistan' }, { flag: '🇮🇳', name: 'India' }, { flag: '🇧🇩', name: 'Bangladesh' },
        { flag: '🇮🇩', name: 'Indonesia' }, { flag: '🇳🇬', name: 'Nigeria' }
      ],
      syndicates: 'Direct access to Telegram alpha groups, trading communities, and airdrop syndicates totaling hundreds of thousands of highly active users.',
      services: [
        { icon: '🔍', title: 'Creator Vetting', desc: 'Audience authenticity checks, engagement quality analysis, niche alignment scoring' },
        { icon: '📋', title: 'Campaign Management', desc: 'Brief creation, delivery tracking, content review, reporting dashboards' },
        { icon: '💰', title: 'Deal Negotiation', desc: 'Fair pricing, performance clauses, deliverable structuring' },
        { icon: '📊', title: 'Analytics Tracking', desc: 'Views, clicks, conversions, community growth attribution' },
        { icon: '🤝', title: 'Long-term Partnerships', desc: 'Recurring ambassador relationships, retainer-based creator management' },
        { icon: '🌐', title: 'Multi-Platform Campaigns', desc: 'YouTube + Telegram + Twitter coordinated drops for maximum reach' }
      ]
    },

    fazal_community: {
      cards: [
        { platform: 'telegram', name: 'Crypto With Fazal', url: 'https://t.me/cryptowithfazal', count: '[TG_CHANNEL_MEMBERS]', desc: 'Daily airdrop alerts, testnet drops, Web3 alpha and scam warnings.', cta: 'Join Channel', visible: true },
        { platform: 'telegram', name: 'Community Discussion Group', url: 'https://t.me/cryptowithfazaldiscussion', count: '[TG_GROUP_MEMBERS]', desc: 'Ask questions, share finds and talk through projects with other Pakistani crypto learners.', cta: 'Join Discussion', visible: true },
        { platform: 'whatsapp', name: 'Fazal Crypto Lab', url: 'https://whatsapp.com/channel/0029VbBen9b6rsQjOXrL1a18', count: '[WA_CHANNEL_FOLLOWERS]', desc: 'Safe crypto airdrops, testnets and scam alerts, sent straight to WhatsApp.', cta: 'Follow Channel', visible: true }
      ],
      features: ['🌍 Active in 5 Countries', '🛡️ Scam Alert System', '📅 Daily Updates', '🤝 Real Engagement Only']
    },

    /* ---- Regional Leadership cards (premium region grid) ----
       Primary focus: Pakistan, India, Bangladesh · Secondary: Indonesia, Nigeria.
       Managed in admin → "Regional Leadership". */
    fazal_regions: [
      { flag: '🇵🇰', name: 'Pakistan', tier: 'Primary Market', reach: '460K+ users reached', communities: 'Telegram · YouTube · WhatsApp', languages: 'Urdu · English', activity: 'Live events, meetups & regional ops', visible: true },
      { flag: '🇮🇳', name: 'India', tier: 'Primary Market', reach: 'High-engagement Web3 audience', communities: 'Telegram · YouTube', languages: 'Hindi · English', activity: 'KOL campaigns & community growth', visible: true },
      { flag: '🇧🇩', name: 'Bangladesh', tier: 'Primary Market', reach: 'Fast-growing crypto community', communities: 'Telegram · YouTube', languages: 'Bangla · English', activity: 'Creator partnerships & onboarding', visible: true },
      { flag: '🇮🇩', name: 'Indonesia', tier: 'Secondary Market', reach: 'Emerging SEA market', communities: 'Telegram', languages: 'Bahasa · English', activity: 'KOL network expansion', visible: true },
      { flag: '🇳🇬', name: 'Nigeria', tier: 'Secondary Market', reach: 'West Africa gateway', communities: 'Telegram · Twitter/X', languages: 'English', activity: 'Creator partnerships', visible: true }
    ],

    /* ---- Work With Me (services / engagement offerings) ----
       The conversion bridge between proof-of-work and the contact form.
       Managed in admin → "Work With Me". icon = kol|growth|region|ambassador. */
    fazal_services: {
      intro: "Whether you're launching a token, entering the South Asian market, or scaling a Web3 community — here's how we can work together. Every engagement starts with your goals, not a template.",
      items: [
        { icon: 'video', short: 'Sponsored videos', title: 'Sponsored Videos for Pakistan', tagline: 'Reach Pakistani crypto users through my YouTube channels and community, in Urdu and English.', points: ['Dedicated or integrated YouTube video', 'Telegram and WhatsApp community push', 'Step-by-step guides that drive real sign-ups'], ideal: 'Exchanges, wallets and projects that want a trusted Pakistani voice.', cta: 'Book a video', visible: true },
        { icon: 'kol', short: 'KOL campaigns', title: 'KOL Campaign Management', tagline: 'Creator campaigns run from vetting to reporting, aimed at users who stay after launch.', points: ['Creator vetting & deal negotiation', 'Multi-platform briefs & delivery tracking', 'Full analytics & conversion attribution'], ideal: 'Projects launching a token, airdrop or testnet that need real users and want Sybil farmers filtered out.', cta: 'Start a Campaign', visible: true },
        { icon: 'growth', short: 'Growth & GTM', title: 'Web3 Growth & GTM Strategy', tagline: 'Go-to-market planning, tokenomics input and growth loops.', points: ['Airdrop & incentive mechanics design', 'Community architecture & growth loops', 'GTM roadmap with measurable KPIs'], ideal: 'Early-stage protocols that want a growth plan from someone who has run airdrops and referral programs.', cta: 'Build a Growth Plan', visible: true },
        { icon: 'region', short: 'South Asia entry', title: 'Regional Market Entry: South Asia', tagline: 'Launch in Pakistan, India and Bangladesh with campaigns written for each market, in Urdu, Hindi and Bangla.', points: ['Localized community operations', 'Regional KOL & ambassador programs', 'Market-entry strategy across 5 markets'], ideal: 'Global projects that want real users in South Asia, one of the most active crypto regions.', cta: 'Plan a South Asia launch', visible: true },
        { icon: 'ambassador', short: 'Ambassador', title: 'Brand Ambassadorship & Education', tagline: 'A trusted regional face and educator for your protocol or exchange.', points: ['Long-term ambassador partnerships', 'Educational content & YouTube features', 'Event hosting & community AMAs'], ideal: 'Exchanges and protocols that want a credible, long-term voice in the region.', cta: 'Discuss a Partnership', visible: true }
      ],
      steps: [
        { step: '01', title: 'Discovery Call', desc: 'We go through your goals, timeline and target markets.' },
        { step: '02', title: 'Tailored Proposal', desc: 'A written scope with deliverables and KPIs for your launch.' },
        { step: '03', title: 'Execution', desc: 'I manage the campaign and send you a progress update every week.' },
        { step: '04', title: 'Report & Scale', desc: 'You get a full report, and we put more budget into what worked.' }
      ]
    },

    fazal_social: [
      { platform: 'YouTube (Main)', url: 'https://www.youtube.com/@LearningHubByFazal', handle: '@LearningHubByFazal', color: '#FF0000', count: '9.5K subscribers', visible: true },
      { platform: 'YouTube (Lab)', url: 'https://www.youtube.com/@fazalcryptolab', handle: '@fazalcryptolab', color: '#FF0000', count: '', visible: false } /* hidden: @fazalcryptolab returns 404 (Nov 2026) */,
      { platform: 'Telegram Channel', url: 'https://t.me/cryptowithfazal', handle: '@cryptowithfazal', color: '#2AABEE', count: '[TG_CHANNEL_MEMBERS]', visible: true },
      { platform: 'Telegram Group', url: 'https://t.me/cryptowithfazaldiscussion', handle: '@cryptowithfazaldiscussion', color: '#2AABEE', count: '[TG_GROUP_MEMBERS]', visible: true },
      { platform: 'Twitter / X', url: 'https://x.com/fazalelahi21', handle: '@fazalelahi21', color: '#FFFFFF', count: '', visible: true },
      { platform: 'Facebook', url: 'https://web.facebook.com/profile.php?id=61577253396008', handle: 'Fazal Elahi', color: '#1877F2', count: '', visible: true },
      { platform: 'WhatsApp Channel', url: 'https://whatsapp.com/channel/0029VbBen9b6rsQjOXrL1a18', handle: 'Fazal Crypto Lab', color: '#25D366', count: '[WA_CHANNEL_FOLLOWERS]', visible: true },
      { platform: 'Linktree', url: 'https://linktr.ee/LearningHubByFazal_1', handle: 'LearningHubByFazal_1', color: '#43E55E', count: '', visible: true },
      { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/fazal-elahi-bb59a8212', handle: 'fazal-elahi', color: '#0A66C2', count: '', visible: true }
    ],

    fazal_affiliates: [
      { name: 'Binance', logo: '', color: '#F3BA2F', desc: 'Spot, futures and P2P trading.', offer: 'Get up to 20% fee discount with my referral link.', url: '[BINANCE_AFFILIATE_URL]', cta: 'Open Free Account', visible: true },
      { name: 'OKX', logo: '', color: '#C9C9C9', desc: 'Spot and futures trading, plus the OKX Web3 wallet.', offer: 'Exclusive sign-up bonus with my partner link.', url: '[OKX_AFFILIATE_URL]', cta: 'Join OKX', visible: true },
      { name: 'Bitget', logo: '', color: '#00E5D0', desc: 'Copy trading: follow experienced traders and mirror their positions.', offer: 'Welcome bonus + fee rebate via my link.', url: '[BITGET_AFFILIATE_URL]', cta: 'Join Bitget', visible: true },
      { name: 'Bybit', logo: '', color: '#F7A600', desc: 'Spot and derivatives trading.', offer: 'Sign-up rewards with my partner link.', url: '[BYBIT_AFFILIATE_URL]', cta: 'Join Bybit', visible: true }
    ],

    fazal_testimonials: [
      { quote: "Fazal doesn't just bring numbers; he brings active, sticky users. His understanding of the South Asian Web3 market is unparalleled.", name: 'Founder', title: 'Efsane Project', avatar: '', featured: true },
      { quote: 'Working with him completely changed our trajectory. He manages KOLs like a military operation — precision, tracking, and massive ROI.', name: 'Lead Dev', title: 'CreatorX', avatar: '', featured: true },
      { quote: "Most 'growth guys' just spam Twitter. Fazal actually understands token mechanics and builds communities that care about the tech.", name: 'Tier 1 Web3 Creator', title: 'YouTube Partner', avatar: '', featured: true }
    ],

    fazal_content: {
      channels: [
        { name: 'Learning Hub By Fazal', url: 'https://www.youtube.com/@LearningHubByFazal', desc: 'The main channel: airdrop and testnet guides, crypto card reviews and project breakdowns for Pakistani viewers. Free, no investment needed.', subs: '9.5K' },
        { name: 'Fazal Crypto Lab', url: 'https://www.youtube.com/@fazalcryptolab', desc: 'Quick hits, alpha drops, scam alerts, and real-time Web3 updates. Stay ahead of the curve.', subs: '[YT_LAB_SUBSCRIBERS]', visible: false }
      ],
      videos: ['-jiVDItbKKs', 'AoEOZwi4HoI', 'Xr2vICC9sFI'],
      pillars: ['📦 Airdrops','🧪 Testnets','🏦 DeFi','🛡️ Scam Alerts','💱 Exchange Reviews','🌐 Web3 Tools','📊 Market Updates','🎓 Beginner Guides'],
      hashtags: ['#cryptoairdrops','#web3marketing','#testnetairdrops','#cryptocommunity','#LearningHubByFazal','#DeFi','#blockchain','#MarketAnalysis'],
      frequency: '1,400+ videos on airdrops, crypto cards, exchanges and project reviews, made for a Pakistani audience.'
    },

    fazal_keywords: [
      { text: '#cryptoairdrops', category: 'Hashtag', featured: true },
      { text: '#web3marketing', category: 'Hashtag', featured: true },
      { text: '#testnetairdrops', category: 'Hashtag', featured: true },
      { text: 'Crypto Education', category: 'SEO Keyword', featured: true },
      { text: 'Pakistan Web3 Ambassador', category: 'Primary KW', featured: true }
    ],

    fazal_inquiries: [],

    fazal_settings: {
      title: 'Fazal Elahi: Crypto Educator & Web3 Growth Lead, Pakistan',
      description: 'Pakistani crypto educator and Web3 growth lead, 460K+ users reached. KOL campaigns, ambassador programs and market entry in Pakistan, India and Bangladesh.',
      footerTagline: 'Crypto education and Web3 growth, from Pakistan.',
      maintenance: false,
      showDisclaimer: true,
      siteUrl: 'https://fazalelahi.xyz/',
      ogImage: 'https://fazalelahi.xyz/og.jpg'
    },

    fazal_customcss: '',

    /* "The Network Tree" — a constellation of people Fazal has connected with.
       Each entry = one connection (photo of Fazal + that person). `thumb` is the
       small square avatar shown as a node/bubble; `photo` is the full image shown
       in the click popup. Names/roles start blank — fill them in admin → Network
       Tree. New people can be added anytime; extras beyond the visible ring tuck
       into a "+N more" grid so the section never grows past one screen. */
    fazal_network_tree: {
      intro: 'Every handshake tells a story. This is the network I’ve built across Web3 — founders, creators, exchange teams and community leaders. Tap any face to see who they are.',
      people: [
      { name: '', role: '', thumb: 'assets/network/n01-t.jpg', photo: 'assets/network/n01.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n02-t.jpg', photo: 'assets/network/n02.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n03-t.jpg', photo: 'assets/network/n03.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n04-t.jpg', photo: 'assets/network/n04.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n05-t.jpg', photo: 'assets/network/n05.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n06-t.jpg', photo: 'assets/network/n06.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n07-t.jpg', photo: 'assets/network/n07.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n08-t.jpg', photo: 'assets/network/n08.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n09-t.jpg', photo: 'assets/network/n09.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n10-t.jpg', photo: 'assets/network/n10.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n11-t.jpg', photo: 'assets/network/n11.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n12-t.jpg', photo: 'assets/network/n12.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n13-t.jpg', photo: 'assets/network/n13.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n14-t.jpg', photo: 'assets/network/n14.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n15-t.jpg', photo: 'assets/network/n15.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n16-t.jpg', photo: 'assets/network/n16.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n17-t.jpg', photo: 'assets/network/n17.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n18-t.jpg', photo: 'assets/network/n18.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n19-t.jpg', photo: 'assets/network/n19.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n20-t.jpg', photo: 'assets/network/n20.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n21-t.jpg', photo: 'assets/network/n21.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n22-t.jpg', photo: 'assets/network/n22.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n23-t.jpg', photo: 'assets/network/n23.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n24-t.jpg', photo: 'assets/network/n24.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n25-t.jpg', photo: 'assets/network/n25.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n26-t.jpg', photo: 'assets/network/n26.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n27-t.jpg', photo: 'assets/network/n27.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n28-t.jpg', photo: 'assets/network/n28.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n29-t.jpg', photo: 'assets/network/n29.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n30-t.jpg', photo: 'assets/network/n30.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n31-t.jpg', photo: 'assets/network/n31.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n32-t.jpg', photo: 'assets/network/n32.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n33-t.jpg', photo: 'assets/network/n33.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n34-t.jpg', photo: 'assets/network/n34.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n35-t.jpg', photo: 'assets/network/n35.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n36-t.jpg', photo: 'assets/network/n36.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n37-t.jpg', photo: 'assets/network/n37.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n38-t.jpg', photo: 'assets/network/n38.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n39-t.jpg', photo: 'assets/network/n39.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n40-t.jpg', photo: 'assets/network/n40.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n41-t.jpg', photo: 'assets/network/n41.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n42-t.jpg', photo: 'assets/network/n42.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n43-t.jpg', photo: 'assets/network/n43.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n44-t.jpg', photo: 'assets/network/n44.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n45-t.jpg', photo: 'assets/network/n45.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n46-t.jpg', photo: 'assets/network/n46.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n47-t.jpg', photo: 'assets/network/n47.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n48-t.jpg', photo: 'assets/network/n48.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n49-t.jpg', photo: 'assets/network/n49.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n50-t.jpg', photo: 'assets/network/n50.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n51-t.jpg', photo: 'assets/network/n51.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n52-t.jpg', photo: 'assets/network/n52.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n53-t.jpg', photo: 'assets/network/n53.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n54-t.jpg', photo: 'assets/network/n54.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n55-t.jpg', photo: 'assets/network/n55.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n56-t.jpg', photo: 'assets/network/n56.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n57-t.jpg', photo: 'assets/network/n57.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n58-t.jpg', photo: 'assets/network/n58.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n59-t.jpg', photo: 'assets/network/n59.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n60-t.jpg', photo: 'assets/network/n60.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n61-t.jpg', photo: 'assets/network/n61.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n62-t.jpg', photo: 'assets/network/n62.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n63-t.jpg', photo: 'assets/network/n63.jpg', visible: true },
      { name: '', role: '', thumb: 'assets/network/n64-t.jpg', photo: 'assets/network/n64.jpg', visible: true }
      ]
    },

    /* Whole-section show/hide. Any id set to false hides that <section> on the
       public site (it collapses out of flow — the next section moves up, no gap).
       Missing / true = visible. Managed in admin → "Show / Hide Sections".
       Defaults below hide "Learn With Me" (content), "Reputation"
       (testimonials) per client request 2026-07-01, and "The KOL Network"
       (kol) per client request 2026-07-02 — flip back on in admin. */
    fazal_sections: { testimonials: false, kol: false },

    /* Part-level show/hide (pieces INSIDE a section). Map of block id → boolean.
       false = that piece is hidden on the public site. Managed in admin →
       "Show / Hide" (Section Parts). Defaults hide the pieces the client asked
       to remove 2026-07-01; flip back on anytime in admin. */
    fazal_blocks: { 'roles.intro': false, 'kol.network': false, 'cases.sub': false },

    /* Per-tag show/hide. Map of category → array of hidden tag VALUES, e.g.
       { expertise:['DeFi'], pillars:[], hashtags:['#blockchain'] }. A tag whose
       exact text is listed here is filtered out of the public site. Managed in
       admin → "Show / Hide" (Individual Tags). Missing category = all shown. */
    fazal_hidden: {},

    // Local-mode admin password hash. Empty means none is set yet: admin.html
    // asks for a new password on first visit. (Cloud mode uses Supabase Auth.)
    fazal_admin_hash: ''
  };

  /* ---------- Store API ---------- */
  const Store = {
    defaults: DEFAULTS,

    get(key) {
      try {
        const raw = localStorage.getItem(key);
        if (raw === null) return clone(DEFAULTS[key]);
        return JSON.parse(raw);
      } catch (e) {
        return clone(DEFAULTS[key]);
      }
    },

    set(key, value) {
      localStorage.setItem(key, JSON.stringify(value));
      logActivity('Updated ' + key);
      // Mirror content edits to Supabase (admin must be authenticated; RLS enforces it).
      if (cloudEnabled && CONTENT_KEYS.indexOf(key) > -1) {
        sb.from('site_content').upsert({ key: key, value: value, updated_at: new Date().toISOString() })
          .then(function (r) { if (r.error) console.warn('Cloud save failed for ' + key, r.error.message); });
      }
    },

    // Initialise any missing keys with defaults (call once on load).
    // When DATA_VERSION changed since the last visit, also re-seed the shared
    // content keys from DEFAULTS so returning visitors pick up new content
    // (added videos, edited events, etc.) instead of a stale cached copy.
    // Local-only keys (auth hash, inquiries) are never touched.
    init() {
      var storedVer = null;
      try { storedVer = localStorage.getItem('fazal_data_version'); } catch (e) {}
      var stale = storedVer !== DATA_VERSION;
      Object.keys(DEFAULTS).forEach(function (k) {
        var missing = localStorage.getItem(k) === null;
        if (missing || (stale && CONTENT_KEYS.indexOf(k) > -1)) {
          localStorage.setItem(k, JSON.stringify(DEFAULTS[k]));
        }
      });
      try { localStorage.setItem('fazal_data_version', DATA_VERSION); } catch (e) {}
    },

    resetAll() {
      Object.keys(DEFAULTS).forEach(function (k) {
        localStorage.setItem(k, JSON.stringify(DEFAULTS[k]));
      });
    },

    exportAll() {
      const out = {};
      // The admin password hash is never put in a backup file.
      Object.keys(DEFAULTS).forEach(function (k) { if (k !== 'fazal_admin_hash') out[k] = Store.get(k); });
      return out;
    },

    importAll(obj) {
      Object.keys(obj).forEach(function (k) {
        // Never let a backup overwrite the admin password hash.
        if (Object.prototype.hasOwnProperty.call(DEFAULTS, k) && k !== 'fazal_admin_hash') {
          localStorage.setItem(k, JSON.stringify(obj[k]));
        }
      });
    }
  };

  function clone(o) { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); }

  /* ---------- Activity log (last 20) ---------- */
  function logActivity(msg) {
    try {
      const log = JSON.parse(localStorage.getItem('fazal_activity') || '[]');
      log.unshift({ msg: msg, ts: new Date().toISOString() });
      localStorage.setItem('fazal_activity', JSON.stringify(log.slice(0, 20)));
    } catch (e) {}
  }
  Store.activity = function () {
    try { return JSON.parse(localStorage.getItem('fazal_activity') || '[]'); }
    catch (e) { return []; }
  };

  /* =====================================================================
     CLOUD LAYER (Supabase) — hybrid: localStorage is the live cache,
     Supabase is the shared source of truth across all visitors/devices.
     ===================================================================== */
  Store.cloudEnabled = cloudEnabled;
  // Keys synced to the shared `site_content` table (everything except
  // local-only auth/log keys and inquiries which have their own table).
  var CONTENT_KEYS = Object.keys(DEFAULTS).filter(function (k) {
    return k !== 'fazal_admin_hash' && k !== 'fazal_inquiries';
  });

  // Load shared content from the cloud into the local cache, then defaults fill gaps.
  // CRITICAL: this must NEVER block the first paint. The public site renders from
  // local defaults (data.js) instantly; the cloud read is a best-effort cache
  // refresh, capped by a short timeout so a slow/asleep Supabase project can never
  // hang the page (previously caused 20–30s blank loads).
  // One plain REST request instead of the supabase-js client: the client retries
  // network errors, so an unreachable project (DNS gone, paused) used to hold the
  // render for the full timeout on every visit. A plain fetch fails in milliseconds
  // when the host is gone, and still waits up to the cap for a slow-but-alive one.
  // The render waits at most 2s. A slower response is not thrown away: it keeps
  // loading in the background and is cached, so the next load shows it. (Aborting
  // at 2s meant a visitor whose round trip is always over 2s, common on mobile,
  // never received the admin's edits.) A hard cap still stops a hung request.
  // opts.wait (admin panel): wait for the full response instead, so the editor
  // starts from fresh cloud data and a late response can't overwrite a save.
  Store.bootstrap = async function (opts) {
    Store.init();
    if (!cloudEnabled) return;
    var ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    var hardCap = setTimeout(function () { if (ctrl) ctrl.abort(); }, 20000);
    var load = fetch(SUPABASE_URL + '/rest/v1/site_content?select=key,value&updated_at=gte.' +
        encodeURIComponent(CLOUD_MIN_UPDATED_AT), {
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: 'Bearer ' + SUPABASE_ANON_KEY },
      signal: ctrl ? ctrl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (rows) {
      (Array.isArray(rows) ? rows : []).forEach(function (row) {
        localStorage.setItem(row.key, JSON.stringify(row.value));
      });
    }).catch(function (e) {
      console.warn('Cloud read failed — using local cache', (e && e.message) || e);
    }).then(function () { clearTimeout(hardCap); });
    if (opts && opts.wait) { await load; return; }
    var slow = false, waitTimer;
    await Promise.race([load, new Promise(function (res) {
      waitTimer = setTimeout(function () { slow = true; res(); }, 2000);
    })]);
    clearTimeout(waitTimer);
    if (slow) console.info('Cloud slow — rendered from local cache; the cloud copy is cached for the next load');
  };

  // Upload every content key to the cloud (used to seed an empty project / manual resync).
  Store.syncAllToCloud = async function () {
    if (!cloudEnabled) return { ok: false, msg: 'Cloud disabled' };
    var rows = CONTENT_KEYS.map(function (k) {
      return { key: k, value: Store.get(k), updated_at: new Date().toISOString() };
    });
    var res = await sb.from('site_content').upsert(rows);
    return { ok: !res.error, msg: res.error ? res.error.message : ('Synced ' + rows.length + ' records to cloud') };
  };

  Store.cloudCount = async function () {
    if (!cloudEnabled) return 0;
    var res = await sb.from('site_content').select('key', { count: 'exact', head: true });
    return res.count || 0;
  };

  /* ---------- Inquiries (separate table; visitors insert anonymously) ---------- */
  Store.submitInquiry = async function (entry) {
    var local = Store.get('fazal_inquiries'); local.unshift(entry);
    localStorage.setItem('fazal_inquiries', JSON.stringify(local));
    if (!cloudEnabled) throw new Error('cloud disabled');
    // Let failures reach the caller: the local copy above lives only in the
    // VISITOR's browser, so a failed insert must not be reported as "sent".
    // The contact form then falls back to the visitor's email app.
    var res = await sb.from('inquiries').insert({
      name: entry.name, email: entry.email, company: entry.company,
      type: entry.type, message: entry.message, status: 'New'
    });
    if (res && res.error) { console.warn('Inquiry cloud insert failed', res.error.message || res.error); throw res.error; }
  };
  Store.getInquiries = async function () {
    if (cloudEnabled) {
      try {
        var res = await sb.from('inquiries').select('*').order('created_at', { ascending: false });
        if (res.error) throw res.error;
        return (res.data || []).map(function (r) {
          return { id: r.id, name: r.name, email: r.email, company: r.company,
            type: r.type, message: r.message, status: r.status, ts: r.created_at };
        });
      } catch (e) { console.warn('Inquiry cloud read failed', e.message || e); }
    }
    return Store.get('fazal_inquiries');
  };
  Store.updateInquiry = async function (id, status) {
    if (cloudEnabled && id != null) { try { await sb.from('inquiries').update({ status: status }).eq('id', id); } catch (e) {} }
  };
  Store.deleteInquiry = async function (id) {
    if (cloudEnabled && id != null) { try { await sb.from('inquiries').delete().eq('id', id); } catch (e) {} }
  };

  /* ---------- Supabase Auth (admin login) ---------- */
  Store.signIn = async function (email, password) {
    if (!cloudEnabled) return { ok: false, msg: 'Cloud disabled' };
    var res = await sb.auth.signInWithPassword({ email: email, password: password });
    return { ok: !res.error, msg: res.error ? res.error.message : 'ok' };
  };
  Store.signOut = async function () { if (cloudEnabled) { try { await sb.auth.signOut(); } catch (e) {} } };
  Store.updatePassword = async function (pw) {
    if (!cloudEnabled) return { ok: false, msg: 'Cloud disabled' };
    var res = await sb.auth.updateUser({ password: pw });
    return { ok: !res.error, msg: res.error ? res.error.message : 'ok' };
  };
  Store.cloudSession = async function () {
    if (!cloudEnabled) return null;
    var res = await sb.auth.getSession();
    return res.data ? res.data.session : null;
  };

  /* =====================================================================
     MEDIA UPLOADS (Supabase Storage `media` bucket)
     Direct-to-storage upload via XHR so we get a real progress bar
     (the supabase-js client does not expose upload progress).
     Returns { ok, url } on success — `url` is the public file URL.
     ===================================================================== */
  Store.uploadMedia = function (file, onProgress) {
    return new Promise(function (resolve) {
      if (!cloudEnabled) return resolve({ ok: false, msg: 'Cloud disabled — uploads need Supabase.' });
      sb.auth.getSession().then(function (r) {
        var token = r && r.data && r.data.session ? r.data.session.access_token : null;
        if (!token) return resolve({ ok: false, msg: 'Not signed in — log in again to upload.' });
        var safe = String(file.name || 'file').replace(/[^a-zA-Z0-9._-]/g, '_').slice(-60);
        var rand = Math.random().toString(36).slice(2, 8);
        var path = Date.now() + '_' + rand + '_' + safe;
        var base = SUPABASE_URL + '/storage/v1/object/media/' + path;
        var xhr = new XMLHttpRequest();
        xhr.open('POST', base, true);
        xhr.setRequestHeader('Authorization', 'Bearer ' + token);
        xhr.setRequestHeader('apikey', SUPABASE_ANON_KEY);
        xhr.setRequestHeader('x-upsert', 'true');
        if (file.type) xhr.setRequestHeader('Content-Type', file.type);
        xhr.upload.onprogress = function (e) {
          if (e.lengthComputable && onProgress) onProgress(Math.round(e.loaded / e.total * 100));
        };
        xhr.onload = function () {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve({ ok: true, url: SUPABASE_URL + '/storage/v1/object/public/media/' + path });
          } else {
            var m = 'Upload failed (' + xhr.status + ')';
            try { m = JSON.parse(xhr.responseText).message || m; } catch (e) {}
            resolve({ ok: false, msg: m });
          }
        };
        xhr.onerror = function () { resolve({ ok: false, msg: 'Network error during upload.' }); };
        xhr.send(file);
      });
    });
  };

  /* ---------- Helpers shared by both pages ---------- */
  const Util = {
    // Strip HTML tags from user input before persisting.
    sanitize: function (str) {
      return String(str == null ? '' : str).replace(/<[^>]*>/g, '').trim();
    },
    // Blank out unfilled placeholder tokens like "[TG_CHANNEL_MEMBERS]" so raw
    // tokens never reach the public DOM. Anything wrapped in [ ... ] is treated
    // as "not filled in yet" and collapses to an empty string.
    clean: function (str) {
      var s = String(str == null ? '' : str).trim();
      return /^\[.*\]$/.test(s) ? '' : s;
    },
    escape: function (str) {
      return String(str == null ? '' : str)
        .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    },
    async sha256(text) {
      const data = new TextEncoder().encode(text);
      const buf = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(buf)).map(function (b) {
        return b.toString(16).padStart(2, '0');
      }).join('');
    },

    /* ---------- Media link helpers (shared by admin + public site) ---------- */
    // Pull a Google Drive file id out of a share/view link.
    driveId: function (url) {
      var s = String(url || '');
      var m = s.match(/\/d\/([a-zA-Z0-9_-]+)/) || s.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      return m ? m[1] : null;
    },
    // Pull an 11-char YouTube id from a full URL (or accept a raw id).
    youtubeId: function (url) {
      var s = String(url || '').trim();
      if (/^[a-zA-Z0-9_-]{11}$/.test(s)) return s;
      var m = s.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|v\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
      return m ? m[1] : null;
    },
    // Normalise an image value the browser can load directly (handles Drive links).
    imageUrl: function (url) {
      var s = String(url || '').trim();
      if (s.indexOf('drive.google') > -1) {
        var id = Util.driveId(s);
        if (id) return 'https://drive.google.com/uc?export=view&id=' + id;
      }
      return s;
    },
    // Decide how to render a "video" value: { type:'iframe'|'video'|'none', src }.
    videoEmbed: function (url) {
      var s = String(url || '').trim();
      if (!s || s.indexOf('[') === 0) return { type: 'none', src: '' };
      var yt = Util.youtubeId(s);
      if (yt) return { type: 'iframe', src: 'https://www.youtube.com/embed/' + yt };
      if (s.indexOf('drive.google') > -1) {
        var id = Util.driveId(s);
        if (id) return { type: 'iframe', src: 'https://drive.google.com/file/d/' + id + '/preview' };
      }
      if (/\.(mp4|webm|ogg|ogv|mov|m4v)(\?|#|$)/i.test(s)) return { type: 'video', src: s };
      return { type: 'iframe', src: s };
    },
    // Best-effort cover thumbnail for a video embed (YouTube / Google Drive).
    videoPoster: function (embed) {
      if (!embed || embed.type !== 'iframe') return '';
      var s = embed.src || '';
      var yt = s.match(/youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/);
      if (yt) return 'https://img.youtube.com/vi/' + yt[1] + '/hqdefault.jpg';
      var dr = s.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)\/preview/);
      if (dr) return 'https://drive.google.com/thumbnail?id=' + dr[1] + '&sz=w1000';
      return '';
    }
  };

  global.FAZAL = { Store: Store, Util: Util, CONTACT_ENDPOINT: CONTACT_ENDPOINT };
})(window);
