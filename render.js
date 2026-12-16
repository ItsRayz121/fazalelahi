/* =====================================================================
   FAZAL ELAHI — Public site renderer (v3 "Field pass")
   Reads from FAZAL.Store (data.js) and paints every dynamic section.
   Section ids and data-block hooks are unchanged, so admin show/hide works.
   ===================================================================== */
(async function () {
  'use strict';
  var Store = FAZAL.Store, Util = FAZAL.Util, esc = Util.escape, clean = Util.clean;
  function liveUrl(u) { return !!clean(u); }
  function $(id) { return document.getElementById(id); }
  // Menu and nav work immediately, before content loads from the cloud.
  function initChrome() {
    // Nav border + scroll spy
    var nav = $('nav'), navLinks = document.querySelectorAll('.nav-links a');
    var spy = Array.prototype.map.call(navLinks, function (a) { return $(a.getAttribute('href').slice(1)); }).filter(Boolean);
    initChrome.spy = onScroll;
    var ticking = false;
    function onScroll() {
      ticking = false;
      nav.classList.toggle('scrolled', window.scrollY > 8);
      var cur = '';
      spy.forEach(function (s) { if (s.offsetParent !== null && s.getBoundingClientRect().top <= 120) cur = s.id; });
      navLinks.forEach(function (a) { a.classList.toggle('active', a.getAttribute('href') === '#' + cur); });
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();

    // Mobile menu
    var mob = $('mobileNav'), burger = $('burger');
    function toggleMob(open) {
      mob.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); mob.setAttribute('aria-hidden', !open);
      document.body.style.overflow = open ? 'hidden' : '';
      if (open) $('mobileClose').focus(); else burger.focus({ preventScroll: true });
    }
    burger.addEventListener('click', function () { toggleMob(true); });
    $('mobileClose').addEventListener('click', function () { toggleMob(false); });
    mob.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { toggleMob(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mob.classList.contains('open')) toggleMob(false); });

    // Light / dark toggle. The choice is remembered; without one, the device setting decides.
    var root = document.documentElement, meta = document.querySelector('meta[name=theme-color]');
    function setTheme(t, save) {
      root.dataset.theme = t;
      if (meta) meta.content = t === 'dark' ? '#0D1310' : '#F3F4F1';
      document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
        b.setAttribute('aria-label', t === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      });
      if (save) { try { localStorage.setItem('fe-theme', t); } catch (e) {} }
    }
    setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (b) {
      b.addEventListener('click', function () { setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true); });
    });

  }
  initChrome();

  await Store.bootstrap();

  var HIDDEN = Store.get('fazal_hidden') || {};
  function shown(cat, arr) {
    var h = HIDDEN[cat] || [];
    return (arr || []).filter(function (t) { return h.indexOf(t) < 0; });
  }
  // Content in the CMS still carries emoji labels; the design uses line icons
  // instead, so strip decorative emoji (and flag pairs) from displayed text.
  function noEmoji(s) {
    return String(s == null ? '' : s)
      .replace(/[\u{1F1E6}-\u{1F1FF}]{2}/gu, '')
      .replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '')
      .replace(/\s{2,}/g, ' ').trim();
  }
  function visible(arr) { return (arr || []).filter(function (x) { return x && x.visible !== false; }); }
  var ext = 'target="_blank" rel="noopener noreferrer"';

  /* ---------- Icons: brand marks + one line set (1.5 stroke) ---------- */
  var ICON = {
    youtube: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.5 15.5v-7l6.3 3.5z"/></svg>',
    telegram: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0a12 12 0 1 0 0 24 12 12 0 0 0 0-24zm5.6 8.2-1.9 8.9c-.1.6-.5.8-1.1.5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3 5.5-5c.2-.2 0-.3-.4-.1L8 12.1l-2.9-.9c-.6-.2-.6-.6.1-.9l11.4-4.4c.5-.2 1 .1.8.9z"/></svg>',
    whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 0a11.9 11.9 0 0 0-10.2 18l-1.7 6.2 6.3-1.7A12 12 0 1 0 12 0zm0 2.2a9.8 9.8 0 0 1 8.3 15l-.2.3.9 3.3-3.4-.9-.3.2A9.8 9.8 0 1 1 12 2.2zm5.6 13c-.3-.2-1.8-.9-2.1-1s-.5-.1-.7.2-.8 1-.9 1.1-.4.2-.7 0a8 8 0 0 1-2.4-1.5 9 9 0 0 1-1.6-2c-.2-.3 0-.5.1-.6l.5-.6.3-.5v-.5l-1-2.3c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4a3.4 3.4 0 0 0-1 2.5 5.8 5.8 0 0 0 1.3 3.1 13.4 13.4 0 0 0 5.1 4.5c2.5 1 2.5.7 3 .6a3 3 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.2-.4-.3-.7-.4z"/></svg>',
    twitter: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.2 2H21l-6.5 7.4L22 22h-6l-4.7-6.1L5.9 22H3l7-8-7.3-12h6.1l4.3 5.7zm-1 18h1.6L7.1 3.7H5.4z"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.6 4.5-4.6 1.3 0 2.6.2 2.6.2v2.9h-1.5c-1.4 0-1.9.9-1.9 1.8V12h3.3l-.5 3.5h-2.8v8.4A12 12 0 0 0 24 12z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.4 20.4h-3.6v-5.6c0-1.3 0-3-1.9-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6h.1a3.8 3.8 0 0 1 3.4-1.9c3.6 0 4.3 2.4 4.3 5.5zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zm1.8 13H3.5V9h3.6zM22.2 0H1.8A1.8 1.8 0 0 0 0 1.8v20.4A1.8 1.8 0 0 0 1.8 24h20.4a1.8 1.8 0 0 0 1.8-1.8V1.8A1.8 1.8 0 0 0 22.2 0z"/></svg>',
    linktree: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11 2h2v6.3l4.5-4.5 1.4 1.4L14.4 9.7H21v2h-6.6l4.5 4.5-1.4 1.4L13 13.6V22h-2v-8.4l-4.5 4.5-1.4-1.4 4.5-4.5H3v-2h6.6L5.1 5.2l1.4-1.4L11 8.3z"/></svg>'
  };
  function line(d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  var LI = {
    book: line('<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/>'),
    video: line('<rect x="2.5" y="5" width="15" height="14" rx="3"/><path d="M17.5 10l4-2.5v9l-4-2.5"/>'),
    users: line('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18 14a6.5 6.5 0 0 1 3.5 6"/>'),
    award: line('<circle cx="12" cy="9" r="6"/><path d="M8.5 14l-1.5 8 5-3 5 3-1.5-8"/>'),
    briefcase: line('<rect x="2.5" y="7" width="19" height="13" rx="2.5"/><path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M2.5 12.5h19"/>'),
    megaphone: line('<path d="M3 10v4a1 1 0 0 0 1 1h3l7 5V4L7 9H4a1 1 0 0 0-1 1z"/><path d="M18 8.5a5 5 0 0 1 0 7"/>'),
    pin: line('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
    mail: line('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 6.5l8.5 6.5 8.5-6.5"/>'),
    image: line('<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-9 9"/>'),
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
    plus: line('<path d="M12 5v14M5 12h14"/>'),
    globe: line('<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5a14.5 14.5 0 0 1 0 19M12 2.5a14.5 14.5 0 0 0 0 19"/>'),
    link: line('<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>')
  };
  function iconFor(name) {
    var n = (name || '').toLowerCase();
    if (n.indexOf('youtube') > -1) return ICON.youtube;
    if (n.indexOf('telegram') > -1) return ICON.telegram;
    if (n.indexOf('whatsapp') > -1) return ICON.whatsapp;
    if (n.indexOf('twitter') > -1 || n === 'x') return ICON.twitter;
    if (n.indexOf('facebook') > -1) return ICON.facebook;
    if (n.indexOf('linkedin') > -1) return ICON.linkedin;
    if (n.indexOf('linktree') > -1) return ICON.linktree;
    return LI.link;
  }
  function roleIcon(title) {
    var t = (title || '').toLowerCase();
    if (/educat|teach/.test(t)) return LI.book;
    if (/content|creator|video/.test(t)) return LI.video;
    if (/community/.test(t)) return LI.users;
    if (/ambassador program/.test(t)) return LI.award;
    if (/business|bd/.test(t)) return LI.briefcase;
    if (/kol|influenc/.test(t)) return LI.megaphone;
    if (/pakistan|regional|ambassador/.test(t)) return LI.pin;
    return LI.globe;
  }
  // Local event photos have a pre-sized "-t.jpg" twin for covers; fall back to
  // the original if a new upload doesn't have one yet.
  function thumbSrc(src) {
    if (/^assets\/events\/.+\.(jpe?g|png)$/i.test(src) && !/-t\.jpg$/i.test(src)) return src.replace(/\.(jpe?g|png)$/i, '-t.jpg');
    return Util.imageUrl(src);
  }
  // Large slots use the "-m.jpg" twin (1100px); fall back to the original.
  function medSrc(src) {
    if (/^assets\/events\/.+\.(jpe?g|png)$/i.test(src) && !/-[tm]\.jpg$/i.test(src)) return src.replace(/\.(jpe?g|png)$/i, '-m.jpg');
    return Util.imageUrl(src);
  }
  function imgM(src, alt, extra) {
    var m = medSrc(src), full = Util.imageUrl(src);
    return '<img src="' + esc(m) + '"' + (m !== full ? ' data-full="' + esc(full) + '" onerror="this.onerror=null;this.src=this.dataset.full"' : '') +
      ' alt="' + esc(alt) + '" loading="lazy" decoding="async"' + (extra || '') + '>';
  }
  function imgTag(src, alt, extra) {
    var t = thumbSrc(src), full = Util.imageUrl(src);
    return '<img src="' + esc(t) + '"' + (t !== full ? ' data-full="' + esc(full) + '" onerror="this.onerror=null;this.src=this.dataset.full"' : '') +
      ' alt="' + esc(alt) + '" loading="lazy" decoding="async"' + (extra || '') + '>';
  }

  /* ---------- Settings & maintenance ---------- */
  var settings = Store.get('fazal_settings') || {};
  if (settings.maintenance) { $('maintenance').style.display = 'flex'; $('main').style.display = 'none'; }
  if (settings.title) document.title = settings.title;
  $('footTagline').textContent = settings.footerTagline || '';
  if (settings.showDisclaimer === false) $('disclaimerLine').style.display = 'none';
  var css = Store.get('fazal_customcss');
  if (css) { var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st); }

  /* ---------- Profile / about ---------- */
  var p = Store.get('fazal_profile') || {};
  if (p.photo && clean(p.photo) && p.photo !== 'fazal.jpg') { $('heroPhoto').removeAttribute('srcset'); $('heroPhoto').src = Util.imageUrl(p.photo); }
  // Keep the new hero copy unless the sub-tagline was edited in admin.
  var defSub = ((Store.defaults || {}).fazal_profile || {}).subTagline;
  if (clean(p.subTagline) && p.subTagline !== defSub) $('heroSub').textContent = p.subTagline;
  $('bio1').textContent = p.bio1 || '';
  $('bio2').textContent = p.bio2 || '';
  $('bio3').textContent = p.bio3 || '';
  var cvBtn = $('cvBtn');
  if (liveUrl(p.cvUrl)) cvBtn.href = clean(p.cvUrl); else cvBtn.style.display = 'none';
  // Raw email/number live only in hrefs (privacy), never as visible text.
  $('aboutCred').innerHTML = [
    ['Based in', esc(p.location || 'Pakistan')],
    ['In Web3', '2.5 years, every day'],
    ['Availability', esc(p.availability || '')],
    ['Contact', '<a class="link" href="mailto:' + esc(p.email) + '">Email me</a>']
  ].map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('');
  var tags = shown('expertise', p.expertise);
  if (tags.length) $('tagCloud').innerHTML = tags.map(function (t) { return '<span class="tag">' + esc(t) + '</span>'; }).join('');

  /* ---------- Stats ---------- */
  if ($('statsGrid')) $('statsGrid').innerHTML = visible(p.stats).map(function (s) {
    return '<div class="stat"><div class="stat-v" data-count="' + esc(s.value) + '">' + esc(s.value) + '</div><div class="stat-l">' + esc(s.label) + '</div></div>';
  }).join('');

  /* ---------- Contact links ---------- */
  function contactRow(href, icon, label, hd) {
    var isLink = /^https?:/.test(href);
    return '<a class="contact-icon" href="' + esc(href) + '" ' + (isLink ? ext : '') + '>' +
      '<span class="ci-ic">' + icon + '</span><span class="ci-tx"><span class="ci-nm">' + esc(label) + '</span><span class="ci-hd">' + esc(hd) + '</span></span></a>';
  }
  $('contactCards').innerHTML =
    contactRow('mailto:' + p.email, LI.mail, 'Email', 'Best for proposals and briefs') +
    contactRow(liveUrl(p.whatsapp) ? clean(p.whatsapp) : 'https://wa.me/923098336810', ICON.whatsapp, 'WhatsApp', 'Quick questions and calls') +
    contactRow(liveUrl(p.linkedin) ? clean(p.linkedin) : 'https://www.linkedin.com/in/fazal-elahi-bb59a8212', ICON.linkedin, 'LinkedIn', 'Connect and check references') +
    '<div class="contact-icon"><span class="ci-ic">' + LI.pin + '</span><span class="ci-tx"><span class="ci-nm">' + esc(p.location || 'Pakistan') +
      '</span><span class="ci-hd">' + esc(p.availability || '') + '</span></span></div>';
  var emailBtn = document.querySelector('.dock-mail'); if (emailBtn && p.email) emailBtn.href = 'mailto:' + p.email;

  /* ---------- Social ---------- */
  var social = visible(Store.get('fazal_social'));
  $('footSocial').innerHTML = social.map(function (s) {
    return '<a href="' + esc(s.url) + '" ' + ext + ' aria-label="' + esc(s.platform) + '" title="' + esc(s.platform) + '">' + iconFor(s.platform) + '</a>';
  }).join('');
  $('socialGrid').innerHTML = social.map(function (s) {
    var cnt = clean(s.count);
    return '<a class="social-card" href="' + esc(s.url) + '" ' + ext + '><span class="ic">' + iconFor(s.platform) + '</span>' +
      '<span class="tx"><span class="nm">' + esc(s.platform) + '</span><span class="hd">' + esc(s.handle) + (cnt ? ', ' + esc(cnt) : '') + '</span></span></a>';
  }).join('');

  /* ---------- Roles ---------- */
  if ($('rolesGrid')) $('rolesGrid').innerHTML = visible(Store.get('fazal_roles')).map(function (r) {
    return '<div class="role"><span class="role-ic">' + roleIcon(r.title) + '</span><div><h3>' + esc(noEmoji(r.title)) + '</h3><p>' + esc(r.desc) + '</p></div></div>';
  }).join('');

  /* ---------- Content / YouTube ---------- */
  var content = Store.get('fazal_content') || { channels: [], videos: [] };
  $('contentSub').textContent = content.frequency || '';
  $('channels').innerHTML = visible(content.channels).map(function (c) {
    var subs = clean(c.subs);
    return '<div class="channel-card"><span class="yt">' + ICON.youtube + '</span><h3>' + esc(c.name) + '</h3>' +
      (subs ? '<p class="subs num">' + esc(subs) + '<small>subscribers</small></p>' : '') + '<p>' + esc(c.desc) + '</p>' +
      '<a class="btn btn-secondary" href="' + esc(c.url) + '" ' + ext + '>Watch on YouTube</a></div>';
  }).join('');
  $('channels').classList.toggle('single', $('channels').children.length === 1);
  // Video cards: thumbnail + title, opening on YouTube (no heavy embeds on the page).
  // Admin can store a plain video ID or any YouTube link.
  var VIDEO_TITLES = {
    '-jiVDItbKKs': 'Bitget Wallet Card full guide: setup and ambassador program',
    'AoEOZwi4HoI': 'Open a USD Visa crypto card for $0 (SpendNet guide)',
    'Xr2vICC9sFI': 'Mypal crypto card review: spend USDT worldwide'
  };
  // Thumbnail fallback: the HD file first, then smaller ones YouTube may have.
  window.ytNext = function (img) { var l = (img.getAttribute('data-alt') || '').split(' ').filter(Boolean); if (!l.length) return; img.src = l.shift(); img.setAttribute('data-alt', l.join(' ')); };
  function ytId(v) {
    v = String(v || '').trim(); if (!v || /\[/.test(v)) return null;
    var m = v.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : (/^[A-Za-z0-9_-]{11}$/.test(v) ? v : null);
  }
  var vids = (content.videos || []).map(ytId).filter(Boolean);
  if (vids.length) {
    $('videos').innerHTML = vids.map(function (id) {
      var t = VIDEO_TITLES[id] || 'Watch on YouTube';
      return '<a class="video-card" href="https://www.youtube.com/watch?v=' + id + '" ' + ext + ' aria-label="' + esc(t) + ' (opens YouTube)">' +
        '<span class="frame"><img src="https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg" data-alt="https://i.ytimg.com/vi/' + id + '/sddefault.jpg https://i.ytimg.com/vi/' + id + '/hqdefault.jpg" alt="" loading="lazy" decoding="async" onload="if(this.naturalWidth<=120)ytNext(this)" onerror="ytNext(this)">' +
        '<span class="mv-play">' + LI.play + '</span></span><span class="vt">' + esc(t) + '</span></a>';
    }).join('');
  } else $('videos').style.display = 'none';
  $('pillars').innerHTML = shown('pillars', content.pillars).map(function (t) { return '<span class="chip">' + esc(noEmoji(t)) + '</span>'; }).join('');
  $('hashtags').innerHTML = shown('hashtags', content.hashtags).map(function (t) { return '<span class="chip">' + esc(t) + '</span>'; }).join('');

  /* ---------- Community ---------- */
  var comm = Store.get('fazal_community') || { cards: [], features: [] };
  $('commGrid').innerHTML = visible(comm.cards).map(function (c) {
    var wa = c.platform === 'whatsapp', cnt = clean(c.count);
    return '<div class="comm-card"><span class="comm-ic" style="background:' + (wa ? '#1F9D57' : '#229ED9') + '">' + (wa ? ICON.whatsapp : ICON.telegram) + '</span>' +
      '<h3>' + esc(c.name) + '</h3>' + (cnt ? '<p class="cnt">' + esc(cnt) + ' members</p>' : '') + '<p>' + esc(c.desc) + '</p>' +
      '<a class="btn btn-secondary" href="' + esc(c.url) + '" ' + ext + '>' + esc(c.cta) + '</a></div>';
  }).join('');
  $('featStrip').innerHTML = (comm.features || []).map(function (f) { return '<span>' + esc(noEmoji(f)) + '</span>'; }).join('');

  /* ---------- Regional markets ---------- */
  var CODES = { pakistan: 'PK', india: 'IN', bangladesh: 'BD', indonesia: 'ID', nigeria: 'NG', 'sri lanka': 'LK', nepal: 'NP', uae: 'AE', vietnam: 'VN', philippines: 'PH', turkey: 'TR' };
  function dots(s) { return esc(clean(s) || '').replace(/\s*·\s*/g, ', '); }
  $('regionGrid').innerHTML = visible(Store.get('fazal_regions')).map(function (r) {
    var code = CODES[(r.name || '').toLowerCase()] || (r.name || '??').slice(0, 2).toUpperCase();
    var primary = !/secondary/i.test(r.tier || '');
    return '<tr><td><span class="mk-name"><span class="mk-code">' + esc(code) + '</span>' + esc(r.name) + '</span></td>' +
      '<td><span class="mk-tier' + (primary ? ' primary' : '') + '">' + esc((clean(r.tier) || '').replace(/ market$/i, '')) + '</span></td>' +
      '<td>' + esc(clean(r.reach) || '') + '</td><td>' + dots(r.communities) + '</td><td>' + dots(r.languages) + '</td></tr>';
  }).join('');

  /* ---------- Company logos (official files in assets/logos) ---------- */
  var ORG_LOGO = { creatorx: 'creatorx.png', efsane: 'efsane.png', 'efsane project': 'efsane.png',
    syndicate: 'syndicate.png', 'elyon chain': 'elyon.png', elyon: 'elyon.png' };
  function orgLogo(name, cls) {
    var f = ORG_LOGO[String(name || '').toLowerCase().trim()];
    return f ? '<img class="' + (cls || 'org-logo') + (f === 'efsane.png' ? ' lg-round' : '') + '" src="assets/logos/' + f + '" alt="" width="40" height="40" loading="lazy">' : '';
  }

  /* ---------- Experience ---------- */
  var ARROW = '<svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M6 14 14 6M7.5 6H14v6.5" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  $('expList').innerHTML = visible(Store.get('fazal_experience')).map(function (e) {
    var on = /active/i.test(e.status);
    var when = clean(e.start) ? esc(e.start) + ' – ' + esc(clean(e.end) || 'Present') : (on ? 'Now' : 'Earlier');
    var url = liveUrl(e.url) ? clean(e.url) : '';
    return '<div class="trow' + (url ? ' trow--link' : '') + '" role="row"' + '><div class="ov" aria-hidden="true"></div>' +
      '<div class="c1" role="cell"><span>' + when + '</span></div>' +
      '<div class="c2" role="cell"><span class="exp-co">' + orgLogo(e.company, 'exp-logo') + esc(e.company) + '</span><span class="exp-r-ph">' + esc(e.role) + '</span></div>' +
      '<div class="c3" role="cell"><span>' + esc(e.role) + '</span>' + (clean(e.desc) ? '<span class="exp-desc">' + esc(clean(e.desc)) + '</span>' : '') + '</div>' +
      '<div class="c4" role="cell"><span class="status' + (on ? ' on' : '') + '"><i></i>' + esc(on ? 'Current' : e.status) + '</span></div>' +
      '<div class="c5" role="cell">' + (url ? '<a class="trow-a" href="' + esc(url) + '" ' + ext + ' aria-label="' + esc(e.company) + ' website">' + ARROW + '</a>' : '') + '</div>' +
      '</div>';
  }).join('');

  /* ---------- Case studies ---------- */
  var openEventByTitle = function () {};
  function caseEvents(name) {
    var key = String(name || '').toLowerCase().trim(); if (!key) return [];
    return visible(Store.get('fazal_gallery')).filter(function (g) {
      return String(g.title || '').toLowerCase().indexOf(key) > -1 && (g.media || []).some(function (m) { return m.type !== 'video'; });
    });
  }
  function photoBtn(g, cls) {
    var img = (g.media || []).filter(function (m) { return m.type !== 'video'; })[0];
    return '<button type="button" class="savoir__photo proof-ph' + (cls || '') + '" data-ev="' + esc(g.title) + '" aria-label="Photos: ' + esc(noEmoji(g.title).replace(/\s+—\s+/, ', ')) + '">' +
      imgM(img.src, '', ' width="720" height="720"') + '<span class="proof-cap">' + esc(noEmoji(g.title).replace(/^CreatorX\s+/, '').replace(/\s+—\s+/, ', ')) + '</span></button>';
  }
  // "10K" -> roller markup whose digits roll into place when seen
  function roller(v) {
    var m = String(v).trim().match(/^([\d.,]*\d)(.*)$/); if (!m) return esc(v);
    return '<span class="roller" data-check-ignore="digits outside the one-line mask are clipped" data-value="' + esc(m[1].replace(/[.,]/g, '')) + '" data-shown="' + esc(m[1]) + '" aria-hidden="true"><span class="suf">' + esc(m[2].trim()) + '</span></span>' +
      '<span class="sr-only">' + esc(v) + '</span>';
  }
  $('caseList').innerHTML = visible(Store.get('fazal_casestudies')).map(function (c) {
    var tp = String(c.title || '').split(/\s+[—–-]\s+/), cname = tp[0], cstat = tp.slice(1).join(' — ');
    var cm = cstat.match(/^([\d.,]+\s*[KMB]?\+?)\s*(?:→|->|to)\s*([\d.,]+\s*[KMB]?\+?)\s*(.*)$/i);
    var statHTML = cm ? '<span class="cs-fig">' + roller(cm[1].replace(/\s+/g, '')) + '<svg class="arr" viewBox="0 0 48 24" aria-hidden="true"><path d="M2 12h42M34 3l10 9-10 9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' + roller(cm[2].replace(/\s+/g, '')) + '</span>' +
      (cm[3] ? '<span class="cs-what">' + esc(cm[3]) + '</span>' : '') : '<span class="cs-what">' + esc(cstat) + '</span>';
    var tiles = (c.metrics || []).map(function (m) {
      m = noEmoji(m); var t = m.match(/^([\d.,]+\s*[KMB]?\+?)\s+(.+)$/);
      if (t && /^to\s/i.test(t[2])) return '<div class="chiffre chiffre--word"><b>' + esc(t[2].replace(/^to\s+/i, '')) + '</b><span>' + (parseFloat(t[1].replace(/,/g, '')) === 0 ? 'From zero' : 'From ' + esc(t[1])) + '</span></div>';
      return t ? '<div class="chiffre"><b>' + esc(t[1]) + '</b><span>' + esc(t[2]) + '</span></div>' : '<div class="chiffre chiffre--word"><b>' + esc(m.split(' ')[0]) + '</b><span>' + esc(m.split(' ').slice(1).join(' ')) + '</span></div>';
    }).join('');
    var evs = caseEvents(cname), photos = evs.slice(0, 2);
    var grille = '<div class="savoir__grille' + (photos.length === 0 ? ' no-photos' : photos.length === 1 ? ' one-photo' : '') + '" data-apparait style="--monte:34px;--duree:.8s;--attente:.13s">' +
      (photos[0] ? photoBtn(photos[0]) : '') + '<div class="savoir__chiffres">' + tiles + '</div>' + (photos[1] ? photoBtn(photos[1], ' savoir__photo--2') : '') + '</div>';
    var cities = evs.map(function (g) { return String(g.location || '').split(',')[0].trim(); }).filter(function (x, i, a) { return x && x !== 'Pakistan' && a.indexOf(x) === i; }).join(', ');
    var more = evs.length > 2 ? '<p class="proof-more">On the ground: ' + esc(cname) + ' events' + (cities ? ' in ' + esc(cities) : '') + '. <button type="button" class="link" data-ev="' + esc(evs[2].title) + '">See more photos</button></p>' : '';
    return '<article class="case"><div class="case-top" data-apparait style="--monte:30px;--duree:.72s"><p class="case-badge">' + esc(c.badge) + '</p>' +
      '<h3 class="exp-name">' + orgLogo(cname) + '<span>' + esc(cname) + '</span></h3><p class="case-stat">' + statHTML + '</p></div>' + grille +
      '<div class="case-foot"><details class="more"><summary>Challenge, strategy, results ' + LI.plus + '</summary>' +
      '<p class="case-block"><strong>Challenge.</strong> ' + esc(c.challenge) + '</p>' +
      '<p class="case-block"><strong>Strategy.</strong> ' + esc(c.strategy) + '</p>' +
      '<p class="case-block"><strong>Results.</strong> ' + esc(c.results) + '</p></details>' +
      (liveUrl(c.proofUrl) ? '<a class="link case-proof" href="' + esc(clean(c.proofUrl)) + '" ' + ext + '>See the proof</a>' : '') + more + '</div></article>';
  }).join('');
  $('caseList').addEventListener('click', function (e) { var b = e.target.closest('[data-ev]'); if (b) openEventByTitle(b.getAttribute('data-ev')); });
  // hero event prints open that event's photos; without JS they just jump to #events
  document.querySelectorAll('.print[data-ev]').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); openEventByTitle(a.getAttribute('data-ev')); });
  });

  /* ---------- KOL ---------- */
  var kol = Store.get('fazal_kol_network') || { services: [], partners: [], markets: [] };
  $('kolIntro').textContent = kol.intro || '';
  $('kolServices').innerHTML = (kol.services || []).map(function (s) {
    return '<div><h4>' + esc(s.title) + '</h4><p>' + esc(s.desc) + '</p></div>';
  }).join('');
  $('kolPartners').innerHTML = visible(kol.partners).map(function (k) {
    var initial = (String(k.name || '').replace(/^@/, '').charAt(0) || '?').toUpperCase();
    var av = clean(k.avatar) ? '<span class="kp-avatar"><img src="' + esc(Util.imageUrl(k.avatar)) + '" alt="" loading="lazy"></span>' : '<span class="kp-avatar">' + esc(initial) + '</span>';
    var meta = [clean(k.followers), noEmoji(clean(k.country))].filter(Boolean).join(', ');
    return '<a class="kol-partner" href="' + esc(k.url) + '" ' + ext + '>' + av + '<span class="kp-body"><span class="kp-name">' + esc(k.name) + '</span>' +
      '<span class="kp-plat">' + esc(k.platform) + (meta ? ', ' + esc(meta) : '') + '</span></span></a>';
  }).join('') + '<div class="kol-partner kp-more">And dozens more</div>';
  $('kolMarkets').textContent = visible(kol.markets).length ? 'Markets: ' + visible(kol.markets).map(function (m) { return m.name; }).join(', ') : '';
  $('kolSynd').textContent = kol.syndicates || '';

  /* ---------- Network wall ---------- */
  (function () {
    var nt = Store.get('fazal_network_tree'); var wall = $('ntWall');
    if (!nt || !wall) return;
    var people = visible(nt.people);
    if (!people.length) { $('network-tree').dataset.empty = '1'; return; }
    // Short default line; an intro edited in admin still wins.
    var ntDef = ((Store.defaults || {}).fazal_network_tree || {}).intro;
    $('ntIntro').textContent = (nt.intro && nt.intro !== ntDef) ? nt.intro : 'Founders, creators, exchange teams and community leaders. Tap a face to see who.';
    $('ntCount').textContent = people.length + ' people and counting';
    function thumbOf(x) { return Util.imageUrl(x.thumb || x.photo || ''); }
    function fullOf(x) { return Util.imageUrl(x.photo || x.thumb || ''); }
    function nameOf(x) { return clean(x.name) ? x.name : 'Network connection'; }
    var SHOW = 11;
    wall.innerHTML = people.slice(0, SHOW).map(function (x, i) {
      return '<button class="nt-chip" data-i="' + i + '" aria-label="' + esc(nameOf(x)) + '"><img src="' + esc(thumbOf(x)) + '" alt="" loading="lazy" decoding="async">' +
        (clean(x.name) ? '<span class="nt-tip">' + esc(x.name) + '</span>' : '') + '</button>';
    }).join('') + (people.length > SHOW ? '<button class="nt-chip nt-more" data-i="' + SHOW + '" aria-label="See ' + (people.length - SHOW) + ' more people">' +
      '<span class="nt-more-n">+' + (people.length - SHOW) + '</span><span class="nt-more-l">more</span></button>' : '');
    var modal = $('ntModal'), mPhoto = $('ntMPhoto'), mName = $('ntMName'), mRole = $('ntMRole'), mCount = $('ntMCount');
    var cur = 0, lastFocus = null;
    function show(i) {
      cur = (i + people.length) % people.length; var x = people[cur];
      mPhoto.src = fullOf(x); mPhoto.alt = nameOf(x);
      mName.textContent = nameOf(x);
      if (clean(x.role)) { mRole.textContent = x.role; mRole.classList.remove('empty'); }
      else { mRole.textContent = 'Part of Fazal’s Web3 network'; mRole.classList.add('empty'); }
      mCount.textContent = (cur + 1) + ' / ' + people.length;
    }
    function open(i) { lastFocus = document.activeElement; show(i); modal.classList.add('open'); document.body.style.overflow = 'hidden'; $('ntMClose').focus(); }
    function close() { modal.classList.remove('open'); document.body.style.overflow = ''; if (lastFocus) lastFocus.focus(); }
    wall.addEventListener('click', function (e) { var b = e.target.closest('.nt-chip'); if (b) open(+b.dataset.i); });
    $('ntMClose').addEventListener('click', close);
    $('ntMPrev').addEventListener('click', function () { show(cur - 1); });
    $('ntMNext').addEventListener('click', function () { show(cur + 1); });
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('open')) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(cur - 1); else if (e.key === 'ArrowRight') show(cur + 1);
    });
  })();

  /* ---------- Services ---------- */
  (function () {
    var svc = Store.get('fazal_services'); if (!svc) return;
    var svcDef = ((Store.defaults || {}).fazal_services || {}).intro;
    $('servicesIntro').textContent = (svc.intro && svc.intro !== svcDef) ? svc.intro : 'Two sides of my work: growing your project, and putting it in front of Pakistani crypto users.';
    renderServiceCards($('servicesGrid'), visible(svc.items));
    $('servicesSteps').innerHTML = (svc.steps || []).map(function (st) {
      return '<li class="svc-step"><span class="svc-step-n">Step ' + esc(String(st.step).replace(/^0/, '')) + '</span><h4>' + esc(st.title) + '</h4><p>' + esc(st.desc) + '</p></li>';
    }).join('');
  })();

  /* ---------- Service cards ----------
     Identical photo-top cards (one photo of Fazal doing that work), a fixed-height
     description so the links line up, one link that pre-selects the contact topic.
     A last card is the open door for anything that doesn't fit. */
  function renderServiceCards(host, items) {
    if (!host) return;
    var PHOTO = { video: 'assets/events/creatorx-cbs/creatorx-cbs-5.jpg', kol: 'assets/events/creatorx-multan/creatorx-multan-4.jpg',
      growth: 'assets/events/creatorx-cbs/creatorx-cbs-4.jpg', region: 'assets/events/creatorx-cbs/creatorx-cbs-3.jpg', ambassador: 'assets/events/lums/lums-1.jpg' };
    var ALT = { video: 'Fazal presenting on stage at a CreatorX event', kol: 'Creators at the CreatorX Global KOL Meetup in Pakistan',
      growth: 'A full room at a CreatorX community event', region: 'Group photo with the CreatorX Global KOL Meetup banner, Pakistan', ambassador: 'Fazal on a panel at LUMS, Lahore' };
    var TOPIC = { video: 'Content Collaboration', kol: 'KOL Management', growth: 'Business Development', region: 'Pakistan Regional Partnership', ambassador: 'Ambassador Program' };
    host.innerHTML = items.map(function (s) {
      var src = clean(s.photo) ? s.photo : (PHOTO[s.icon] || '');
      return '<article class="service">' + (src ? imgM(src, ALT[s.icon] || '', ' width="720" height="480"') : '') +
        '<div class="service__corps"><div class="service__haut"><h3>' + esc(s.title) + '</h3></div>' +
        '<div class="service__bas"><p>' + esc(s.tagline) + '</p>' + ((s.points || []).length ? '<ul class="svc-points">' + s.points.map(function (x) { return '<li>' + esc(noEmoji(x)) + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
        '<a href="#contact" data-topic="' + esc(TOPIC[s.icon] || '') + '">' + esc(s.cta || 'Get in touch') + '</a></div></article>';
    }).join('') +
      '<article class="service service--ask"><div class="service__corps"><div class="service__haut"><h3>Not sure which fits?</h3></div>' +
      '<div class="service__bas"><p>Tell me the goal and the market. I’ll suggest the mix that gets you there.</p>' +
      '<ul class="ask-ways">' +
        '<li><a href="' + esc(liveUrl(p.whatsapp) ? clean(p.whatsapp) : 'https://wa.me/923098336810') + '" ' + ext + '>' + ICON.whatsapp + '<span>WhatsApp<small>Quick questions and calls</small></span></a></li>' +
        (p.email ? '<li><a href="mailto:' + esc(p.email) + '">' + LI.mail + '<span>Email<small>Best for proposals and briefs</small></span></a></li>' : '') +
      '</ul></div>' +
      '<a href="#contact" data-topic="Other">Discuss your project</a></div></article>';
    host.addEventListener('click', function (e) {
      var a = e.target.closest('a[data-topic]'); if (!a) return;
      var sel = $('f-type'), t = a.getAttribute('data-topic');
      if (sel && t && Array.prototype.some.call(sel.options, function (o) { return o.text === t; })) sel.value = t;
    });
  }

  /* ---------- Milestone video player ---------- */
  (function () {
    var host = $('milestoneVideos'); if (!host) return;
    var allG = visible(Store.get('fazal_gallery'));
    function firstImg(g) { var m = (g.media || []).filter(function (x) { return x.type !== 'video'; })[0]; return m ? Util.imageUrl(m.src) : ''; }
    // Cover = a local photo from this event, or from another event sharing the same video.
    // The Google Drive thumbnail often fails to load, so it is only a last resort.
    function localPhotoFor(g, src) {
      var own = firstImg(g); if (own) return own;
      for (var i = 0; i < allG.length; i++) {
        if (allG[i] !== g && (allG[i].media || []).some(function (x) { return x.type === 'video' && x.src === src; })) { var o = firstImg(allG[i]); if (o) return o; }
      }
      return '';
    }
    var vids = allG.filter(function (g) { return g.bannerVideo; }).map(function (g) {
      var vm = (g.media || []).filter(function (m) { return m.type === 'video'; })[0]; if (!vm) return null;
      var embed = Util.videoEmbed(vm.src); if (embed.type === 'none') return null;
      return { label: noEmoji(g.bannerLabel || g.title).replace(/\s+—\s+/, ', '), title: g.title, embed: embed, poster: localPhotoFor(g, vm.src) || Util.videoPoster(embed) };
    }).filter(Boolean);
    if (!vids.length) { host.style.display = 'none'; return; }
    host.innerHTML = (vids.length > 1 ? '<div class="mv-tabs" role="tablist">' + vids.map(function (v, i) {
      return '<button class="mv-tab' + (i ? '' : ' active') + '" role="tab" aria-selected="' + (i ? 'false' : 'true') + '" data-i="' + i + '">' + esc(v.label) + '</button>';
    }).join('') + '</div>' : '') + '<div class="mv-stage" id="mvStage"></div>';
    var stage = $('mvStage'), active = 0;
    function facade(v) {
      return '<button class="mv-facade" aria-label="Play video: ' + esc(v.label) + '">' + (v.poster ? '<img src="' + esc(v.poster) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
        '<span class="mv-play">' + LI.play + '</span><span class="mv-cap">' + esc(v.label) + '</span></button>';
    }
    function playing(v) {
      return v.embed.type === 'iframe' ? '<iframe src="' + esc(v.embed.src) + '" title="' + esc(v.title) + '" allow="autoplay; fullscreen" allowfullscreen></iframe>'
        : '<video src="' + esc(v.embed.src) + '" controls autoplay playsinline></video>';
    }
    stage.addEventListener('click', function (e) { if (e.target.closest('.mv-facade')) stage.innerHTML = playing(vids[active]); });
    host.addEventListener('click', function (e) {
      var t = e.target.closest('.mv-tab'); if (!t) return;
      host.querySelectorAll('.mv-tab').forEach(function (b) { b.classList.toggle('active', b === t); b.setAttribute('aria-selected', b === t); });
      active = +t.dataset.i; stage.innerHTML = facade(vids[active]);
    });
    stage.innerHTML = facade(vids[0]);
  })();

  /* ---------- Events grid + lightbox ---------- */
  (function () {
    var gallery = visible(Store.get('fazal_gallery')).filter(function (g) { return g.media && g.media.length; });
    var grid = $('eventsGrid'), filtersEl = $('eventFilters');
    if (!grid) return;
    var rank = { Milestone: 0, CreatorX: 0, Exchange: 1, University: 2, 'Industry Event': 3, Speaker: 4 };
    gallery = gallery.map(function (g, i) { return { g: g, i: i }; }).sort(function (a, b) {
      var ra = rank[a.g.category] != null ? rank[a.g.category] : 9, rb = rank[b.g.category] != null ? rank[b.g.category] : 9;
      return ra - rb || a.i - b.i;
    }).map(function (o) { return o.g; });

    function mediaOf(g) {
      return (g.media || []).map(function (m) {
        if (m.type === 'video') return { kind: 'video', embed: Util.videoEmbed(m.src), orient: m.orient || '', caption: m.caption || '' };
        return { kind: 'image', src: m.src, caption: m.caption || '' };
      }).filter(function (m) { return m.kind === 'image' || (m.embed && m.embed.type !== 'none'); });
    }
    // What he was there as: the coloured band of his badge
    function roleOf(g) {
      var r = String(g.role || ''), first = r.split(/\s*[\/&,]\s*/)[0].trim();
      if (/organi|host/i.test(r)) return { k: 'org', t: 'Organizer' };
      if (/speak|presenter|panel|moderat|keynote|judge|mentor|guest/i.test(r)) return { k: 'spk', t: /speak/i.test(r) ? 'Speaker' : first };
      return { k: 'rep', t: /represent/i.test(r) || !first ? 'Representative' : first };
    }
    // X Space talks are screenshots, not rooms: they become ticket rows under "On air"
    // An X Space: marked so in the data (format "space"), or a Speaker entry with no place at all
    function onAir(g) { return g.format === 'space' || (g.category === 'Speaker' && !clean(g.location)); }
    var air = [];
    gallery.forEach(function (g, gi) { if (!g.hideCard && onAir(g)) air.push({ g: g, gi: gi }); });
    var airHost = $('onAir');
    if (airHost && air.length) {
      airHost.innerHTML = air.map(function (o, n) {
        var t = noEmoji(o.g.title).replace(/\s+—\s+/, ', ');
        return '<article class="ticket" data-reveal style="--ry:36px; --rt:.75s">' +
          '<div class="ticket__stub"><p class="ticket__month kicker">Space</p><p class="ticket__day">' + (n < 9 ? '0' : '') + (n + 1) + '</p></div>' +
          '<div class="ticket__main"><div class="ticket__place"><h4 class="ticket__city">' + esc(t) + '</h4>' +
          '<p class="ticket__venue body-text"><span>' + esc(o.g.role || 'Speaker') + '</span><i class="ticket__dot"></i><span>X Space</span></p></div>' +
          '<button type="button" class="pill pill--solid" data-gi="' + o.gi + '"><span class="pill__label">See the session</span><span class="chip">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span></button></div>' +
          '<i class="ticket__perf"></i><i class="ticket__notch ticket__notch--top"></i><i class="ticket__notch ticket__notch--bottom"></i></article>';
      }).join('');
    } else if ($('onAirWrap')) $('onAirWrap').style.display = 'none';

    grid.innerHTML = gallery.map(function (g, gi) {
      if (g.hideCard || onAir(g)) return '';
      var media = mediaOf(g), imgs = media.filter(function (m) { return m.kind === 'image'; }), nv = media.length - imgs.length;
      var cover = imgs.length ? imgTag(imgs[0].src, '') : '';
      if (!cover) { var v = media.filter(function (m) { return m.kind === 'video'; })[0]; var ps = v && Util.videoPoster(v.embed); if (ps) cover = '<img src="' + esc(ps) + '" alt="" loading="lazy" onerror="this.remove()">'; }
      var counts = (imgs.length ? '<span>' + LI.image + imgs.length + '</span>' : '') + (nv ? '<span>' + LI.play + nv + '</span>' : '');
      var meta = [g.category === 'Milestone' ? '' : g.category, clean(g.date)].filter(Boolean).join(', ');
      var ro = roleOf(g);
      return '<button type="button" class="ev ev--' + ro.k + '" data-gi="' + gi + '" data-cat="' + esc(g.category) + '" data-role="' + esc((g.role || '').toLowerCase()) + '">' +
        '<span class="ev-slot" aria-hidden="true"></span><span class="ev-band">' + ro.t + '</span>' +
        '<span class="ev-cover">' + cover + (g.milestone ? '<span class="ev-mile">Milestone</span>' : '') + '<span class="ev-count">' + counts + '</span></span>' +
        '<span class="ev-body">' + (meta ? '<span class="ev-meta">' + esc(meta) + '</span>' : '') +
        '<h3>' + esc(noEmoji(g.title).replace(/\s+—\s+/, ', ')) + '</h3>' +
        '<span class="ev-role">' + esc(clean(g.location) || 'Pakistan') + '</span></span></button>';
    }).join('');

    // Portrait phone screenshots (Spaces, AMAs) show whole instead of cropped.
    grid.querySelectorAll('.ev-cover img').forEach(function (img) {
      function check() { if (img.naturalHeight > img.naturalWidth * 1.55) img.parentNode.classList.add('tall'); }
      if (img.complete && img.naturalWidth) check(); else img.addEventListener('load', check, { once: true });
    });

    if (filtersEl) {
      var cats = ['All'];
      gallery.forEach(function (g) { if (!g.hideCard && !onAir(g) && g.category && cats.indexOf(g.category) < 0) cats.push(g.category); });
      if (cats.length < 3) filtersEl.style.display = 'none';
      filtersEl.innerHTML = cats.map(function (f, i) {
        return '<button class="filter-btn' + (i ? '' : ' active') + '" aria-pressed="' + (i ? 'false' : 'true') + '" data-filter="' + esc(f) + '">' + esc(f === 'All' ? 'All events' : f) + '</button>';
      }).join('');
      filtersEl.addEventListener('click', function (ev) {
        var btn = ev.target.closest('.filter-btn'); if (!btn || btn.classList.contains('active')) return;
        filtersEl.querySelectorAll('.filter-btn').forEach(function (b) { b.classList.toggle('active', b === btn); b.setAttribute('aria-pressed', b === btn); });
        var f = btn.dataset.filter.toLowerCase(), items = grid.querySelectorAll('.ev');
        var flip = window.Flip && !reduceMotion ? Flip.getState(items) : null;
        items.forEach(function (it) {
          var match = f === 'all' || (it.dataset.cat || '').toLowerCase() === f || (it.dataset.role || '').indexOf(f) > -1;
          it.style.display = match ? '' : 'none';
        });
        grid.scrollLeft = 0;
        if (flip) Flip.from(flip, { duration: 0.45, ease: 'power3.out', onEnter: function (els) { return gsap.fromTo(els, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' }); } });
      });
    }

    var lb = $('lightbox'), lbStage = $('lbStage'), lbThumbs = $('lbThumbs'), lbTitle = $('lbTitle'), lbCount = $('lbCount'), lbCaption = $('lbCaption');
    var curMedia = [], curIdx = 0, curTitle = '', lastFocus = null;
    function renderStage() {
      var item = curMedia[curIdx]; if (!item) return;
      var pc = item.orient === 'portrait' ? ' class="lb-portrait"' : '';
      lbStage.innerHTML = item.kind === 'image' ? '<img src="' + esc(Util.imageUrl(item.src)) + '" alt="' + esc(item.caption || curTitle) + '">'
        : item.embed.type === 'iframe' ? '<iframe' + pc + ' src="' + esc(item.embed.src) + '" title="' + esc(curTitle) + '" allow="autoplay; fullscreen" allowfullscreen></iframe>'
        : '<video' + pc + ' src="' + esc(item.embed.src) + '" controls autoplay playsinline></video>';
      lbCount.textContent = (curIdx + 1) + ' of ' + curMedia.length;
      lbCaption.textContent = item.caption || ''; lbCaption.style.display = item.caption ? '' : 'none';
      Array.prototype.forEach.call(lbThumbs.children, function (b, i) { b.classList.toggle('active', i === curIdx); });
      var a = lbThumbs.children[curIdx]; if (a && a.scrollIntoView) a.scrollIntoView({ block: 'nearest', inline: 'center' });
    }
    function openLightbox(gi) {
      var g = gallery[gi]; curMedia = mediaOf(g); if (!curMedia.length) return;
      // Photos first: most people open an event to see who was there.
      curMedia.sort(function (a, b) { return (a.kind === 'image' ? 0 : 1) - (b.kind === 'image' ? 0 : 1); });
      curIdx = 0; curTitle = g.title; lastFocus = document.activeElement;
      var t = noEmoji(g.title).replace(/\s+—\s+/, ', '), city = (g.location || '').split(',')[0].trim();
      lbTitle.textContent = t + (city && t.indexOf(city) < 0 ? ', ' + g.location : '');
      lbThumbs.innerHTML = curMedia.map(function (m, i) {
        return '<button data-i="' + i + '" aria-label="Item ' + (i + 1) + '">' + (m.kind === 'image' ? imgTag(m.src, '') : '<span class="vthumb">' + LI.play + '</span>') + '</button>';
      }).join('');
      lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); document.body.style.overflow = 'hidden';
      renderStage(); $('lbClose').focus();
    }
    function closeLightbox() {
      lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); lbStage.innerHTML = ''; document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    }
    function step(d) { if (curMedia.length) { curIdx = (curIdx + d + curMedia.length) % curMedia.length; renderStage(); } }
    grid.addEventListener('click', function (e) { var c = e.target.closest('.ev'); if (c) openLightbox(+c.dataset.gi); });
    if (airHost) airHost.addEventListener('click', function (e) { var c = e.target.closest('[data-gi]'); if (c) openLightbox(+c.dataset.gi); });
    openEventByTitle = function (title) {
      for (var i = 0; i < gallery.length; i++) if (gallery[i].title === title) { openLightbox(i); return; }
    };
    $('lbClose').addEventListener('click', closeLightbox);
    $('lbPrev').addEventListener('click', function () { step(-1); });
    $('lbNext').addEventListener('click', function () { step(1); });
    lbThumbs.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { curIdx = +b.dataset.i; renderStage(); } });
    lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox(); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1);
    });
    // swipe between photos on touch screens
    var sx = null;
    lbStage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lbStage.addEventListener('touchend', function (e) { if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) step(dx < 0 ? 1 : -1); sx = null; });
  })();

  /* ---------- Affiliates ---------- */
  function svgFrom(sel) { var el = document.querySelector(sel); return el ? el.innerHTML : ''; }
  var AFF_MARK = {
    binance: { bg: '#1E2026', fg: '#F0B90B', html: svgFrom('.lg-binance') },
    okx: { bg: '#000', fg: '#fff', html: svgFrom('.lg-okx') },
    bitget: { bg: '#00F0FF', fg: '#000', html: '<img src="assets/logos/bitget.png" alt="">' },
    bybit: { bg: '#17181E', fg: '#fff', html: '<img src="assets/logos/bybit.png" alt="">' },
    mexc: { bg: '#fff', fg: '#000', html: '<img src="assets/logos/mexc.png" alt="" style="width:70%;height:70%;object-fit:contain">' },
    bingx: { bg: '#2A54FF', fg: '#fff', html: '<img src="assets/logos/bingx.png" alt="">' }
  };
  $('affGrid').innerHTML = visible(Store.get('fazal_affiliates')).map(function (a) {
    var mark = AFF_MARK[(a.name || '').toLowerCase()];
    var logo = a.logo ? '<span class="aff-logo" style="background:' + esc(a.color) + '"><img src="' + esc(Util.imageUrl(a.logo)) + '" alt=""></span>'
      : mark ? '<span class="aff-logo" style="background:' + mark.bg + ';color:' + mark.fg + '">' + mark.html + '</span>'
      : '<span class="aff-logo" style="background:' + esc(a.color) + '">' + esc((a.name || '?')[0]) + '</span>';
    var live = liveUrl(a.url);
    return '<div class="aff-card">' + logo + '<h3>' + esc(a.name) + '</h3><p>' + esc(a.desc) + '</p>' +
      (live ? '<p class="aff-offer">' + esc(a.offer) + '</p><a class="btn btn-secondary" href="' + esc(clean(a.url)) + '" ' + ext + '>' + esc(a.cta) + '</a>' : '') + '</div>';
  }).join('');

  /* ---------- Testimonials ---------- */
  $('testGrid').innerHTML = visible(Store.get('fazal_testimonials')).map(function (t) {
    return '<figure class="test-card"><blockquote class="q">“' + esc(t.quote) + '”</blockquote><figcaption class="test-author"><span class="test-avatar">' +
      (t.avatar ? '<img src="' + esc(Util.imageUrl(t.avatar)) + '" alt="">' : esc((t.name || '?')[0])) + '</span>' +
      '<span><span class="n">' + esc(t.name) + '</span><br><span class="t">' + esc(t.title) + '</span></span></figcaption></figure>';
  }).join('');

  /* ---------- Contact form → inquiries ----------
     1) Save to the admin "Inquiries" panel (Supabase).
     2) Also ping FAZAL.CONTACT_ENDPOINT (e.g. Formspree) when configured.
     3) If neither is available, open the visitor's mail app. */
  $('contactForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var form = e.target, fd = new FormData(form), san = FAZAL.Util.sanitize;
    var entry = { name: san(fd.get('name')), email: san(fd.get('email')), company: san(fd.get('company')),
      type: san(fd.get('type')), message: san(fd.get('message')), status: 'New', ts: new Date().toISOString() };
    var msg = $('formMsg'), endpoint = (FAZAL.CONTACT_ENDPOINT || '').trim(), btn = form.querySelector('button[type=submit]');
    function openMail() {
      var body = encodeURIComponent('Name: ' + entry.name + '\nEmail: ' + entry.email + '\nCompany: ' + entry.company + '\nType: ' + entry.type + '\n\n' + entry.message);
      window.location.href = 'mailto:' + p.email + '?subject=' + encodeURIComponent('Website inquiry: ' + entry.type) + '&body=' + body;
    }
    function done(text) { msg.textContent = text; form.reset(); btn.disabled = false; btn.textContent = 'Send message'; }
    if (Store.cloudEnabled || endpoint) {
      btn.disabled = true; btn.textContent = 'Sending'; msg.textContent = '';
      var jobs = [];
      if (Store.cloudEnabled) jobs.push(Promise.resolve(Store.submitInquiry(entry)));
      if (endpoint) {
        var body = new FormData();
        Object.keys(entry).forEach(function (k) { if (k !== 'status' && k !== 'ts') body.append(k, entry[k]); });
        jobs.push(fetch(endpoint, { method: 'POST', headers: { Accept: 'application/json' }, body: body }).then(function (r) { if (!r.ok) throw new Error('bad status'); }));
      }
      Promise.allSettled(jobs).then(function (res) {
        if (res.some(function (r) { return r.status === 'fulfilled'; })) done('Message sent. Fazal will reply to ' + entry.email + '.');
        else { done('Opening your email app to send it instead.'); openMail(); }
      });
    } else { done('Opening your email app to send it.'); openMail(); }
  });

  /* ===================================================================
     INTERACTIONS
     =================================================================== */
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Section + part visibility from admin
  (function () {
    var vis = Store.get('fazal_sections') || {};
    ['roles','stats','about','content','community','regional','experience','kol','network-tree','cases','services','events','affiliates','social','testimonials'].forEach(function (id) {
      var el = $(id), hidden = vis[id] === false || !!(el && el.dataset.empty);
      if (el) el.style.display = hidden ? 'none' : '';
      document.querySelectorAll('.nav-links a[href="#' + id + '"], #mobileNav a[href="#' + id + '"]').forEach(function (a) {
        (a.closest('li') || a).style.display = hidden ? 'none' : '';
      });
    });
    var learn = $('learn');
    if (learn) learn.style.display = ['content', 'community', 'affiliates', 'social'].every(function (id) { var el = $(id); return !el || el.style.display === 'none'; }) ? 'none' : '';
    var blocks = Store.get('fazal_blocks') || {};
    document.querySelectorAll('[data-block]').forEach(function (el) { if (blocks[el.getAttribute('data-block')] === false) el.style.display = 'none'; });
  })();

  initChrome.spy();

  // The contact dock steps aside while the contact section or footer is on screen
  var dock = $('dock');
  if (dock && !('IntersectionObserver' in window)) dock.classList.remove('away');
  if (dock && 'IntersectionObserver' in window) {
    var onScreen = new Set();
    var dio = new IntersectionObserver(function (ens) {
      ens.forEach(function (en) { if (en.isIntersecting) onScreen.add(en.target); else onScreen.delete(en.target); });
      inSight = onScreen.size > 0; sync();
    }, { threshold: 0.15 });
    [$('contact'), document.querySelector('footer'), $('hero')].forEach(function (el) { if (el) dio.observe(el); });
    // On a phone it also steps aside while the visitor scrolls down (reading), so it never sits on the
    // page's own buttons, and comes back on any scroll up.
    var inSight = false, down = false, lastY = window.scrollY, phone = matchMedia('(max-width: 700px)');
    function sync() { dock.classList.toggle('away', inSight || (phone.matches && down)); }
    window.addEventListener('scroll', function () {
      var y = window.scrollY, d = y - lastY; if (Math.abs(d) < 6) return;
      down = d > 0; lastY = y; sync();
    }, { passive: true });
  }

  /* ---------- Motion (GSAP). Everything is visible without it. ----------
     Set up after load so it never competes with the first paint. Scroll-based
     moments use IntersectionObserver (cheap) instead of ScrollTrigger. */
  function whenSeen(el, fn, margin) {
    if (!el || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (ens) {
      if (ens.some(function (en) { return en.isIntersecting; })) { io.disconnect(); fn(); }
    }, { rootMargin: margin || '0px 0px -10% 0px' });
    io.observe(el);
  }
  /* ---------- Reveals (no library) ----------
     [data-apparait] blocks rise once, [data-reveal] rows and [data-words]
     titles arrive word by word. Reduced motion: shown at once. */
  (function () {
    document.querySelectorAll('[data-words]').forEach(function (el) {
      var words = el.textContent.trim().split(/\s+/); el.textContent = '';
      el.setAttribute('aria-label', words.join(' '));
      words.forEach(function (w, i) {
        var sp = document.createElement('span'); sp.className = 'w'; sp.setAttribute('aria-hidden', 'true'); sp.textContent = w;
        sp.style.setProperty('--wd', (i * 0.08).toFixed(2) + 's');
        el.appendChild(sp); if (i < words.length - 1) el.appendChild(document.createTextNode(' '));
      });
      el.setAttribute('data-reveal', ''); el.style.setProperty('--ry', '0px');
    });
    var els = document.querySelectorAll('[data-apparait], [data-reveal]');
    /* Blocks are only hidden once this runs: if the script is late or fails, the page stays readable. */
    if (!reduceMotion && 'IntersectionObserver' in window) document.documentElement.classList.add('rv');
    function show(el) { el.classList.add(el.hasAttribute('data-apparait') ? 'vu' : 'is-in'); }
    if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(show); return; }
    var io = new IntersectionObserver(function (ens) {
      ens.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -60px 0px' });
    els.forEach(function (el) { io.observe(el); });
  })();

  /* ---------- Case figures roll into place ----------
     Each digit is a 0-9 column masked to one line; it slides to its value in 2s,
     120ms after the previous digit, once 30% of the figure is seen. */
  (function () {
    var rollers = document.querySelectorAll('.roller');
    rollers.forEach(function (r) {
      var shown = r.dataset.shown || r.dataset.value, suf = r.querySelector('.suf');
      shown.split('').forEach(function (ch) {
        var dg = document.createElement('span');
        if (/\d/.test(ch)) { dg.className = 'dg'; dg.innerHTML = '<span class="col">' + '0123456789'.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</span>'; dg.dataset.d = ch; }
        else { dg.className = 'sep'; dg.textContent = ch; }
        r.insertBefore(dg, suf);
      });
    });
    function roll(r) { r.querySelectorAll('.dg').forEach(function (dg, i) { var c = dg.firstChild; c.style.transitionDelay = (i * 120) + 'ms'; c.style.transform = 'translateY(' + (-dg.dataset.d) + 'em)'; }); }
    if (reduceMotion || !('IntersectionObserver' in window)) { rollers.forEach(function (r) { r.classList.add('now'); roll(r); }); return; }
    var io = new IntersectionObserver(function (ens) { ens.forEach(function (en) { if (en.isIntersecting) { roll(en.target); io.unobserve(en.target); } }); }, { threshold: 0.3 });
    rollers.forEach(function (r) { io.observe(r); });
  })();

  /* ---------- The pass on its lanyard ----------
     A Verlet rope of three links hangs the pass from the top of its strap: gravity,
     damping .986, 18 solver passes at a fixed 1/60s step. Grab the card, pull it
     within the rope's reach, let go: it is thrown at .55 of the hand's speed, swings
     and settles; a spring turns it back to face you. On load it drops and swings
     once. Stops computing when it rests. Reduced motion: it simply hangs. */
  (function () {
    var pass = $('pass'), card = pass && pass.querySelector('.pass-card');
    if (!pass || !card || reduceMotion) return;
    var N = 4, P = [], O = [], L = 0, seg = 0, dragging = false, grab = null, raf = 0, last = 0, acc = 0;
    var spin = 0, spinV = 0, hist = [];
    var DT = 1 / 60, G = 2600, DAMP = 0.986, ITER = 18;
    function measure() {
      pass.style.transform = ''; card.style.transform = '';
      var pr = pass.getBoundingClientRect(), cr = card.getBoundingClientRect();
      L = Math.max(60, (cr.top + cr.height * 0.42) - pr.top); seg = L / (N - 1);
    }
    function reset(angle) {
      P = []; O = [];
      for (var i = 0; i < N; i++) { var d = seg * i; P.push({ x: Math.sin(angle) * d, y: Math.cos(angle) * d }); O.push({ x: P[i].x, y: P[i].y }); }
    }
    function step() {
      for (var i = 1; i < N; i++) {
        if (dragging && i === N - 1) continue;
        var p = P[i], o = O[i], vx = (p.x - o.x) * DAMP, vy = (p.y - o.y) * DAMP;
        o.x = p.x; o.y = p.y; p.x += vx; p.y += vy + G * DT * DT;
      }
      for (var k = 0; k < ITER; k++) {
        P[0].x = 0; P[0].y = 0;
        for (var j = 0; j < N - 1; j++) {
          var a = P[j], b = P[j + 1], dx = b.x - a.x, dy = b.y - a.y, d = Math.sqrt(dx * dx + dy * dy) || 1e-4, diff = (d - seg) / d;
          var wa = j === 0 ? 0 : 0.5, wb = (dragging && j + 1 === N - 1) ? 0 : 0.5, sum = wa + wb || 1;
          a.x += dx * diff * (wa / sum); a.y += dy * diff * (wa / sum);
          b.x -= dx * diff * (wb / sum); b.y -= dy * diff * (wb / sum);
        }
      }
      // the card turns back to face the viewer (spring), pushed by its sideways speed
      var e = P[N - 1], vxEnd = (e.x - O[N - 1].x) / DT;
      spinV += (-spin * 90 - spinV * 9 + (dragging ? 0 : vxEnd * 0.6)) * DT; spin += spinV * DT;
      spin = Math.max(-38, Math.min(38, spin));
    }
    function paint() {
      var e = P[N - 1], b = P[N - 2], ang = Math.atan2(e.x, e.y), len = Math.sqrt(e.x * e.x + e.y * e.y);
      var tilt = Math.atan2(e.x - b.x, e.y - b.y) - ang;
      pass.style.transform = 'translateY(' + (len - L).toFixed(2) + 'px) rotate(' + (-ang).toFixed(4) + 'rad)';
      card.style.transform = 'perspective(900px) rotate(' + (-tilt * 0.6).toFixed(4) + 'rad) rotateY(' + spin.toFixed(2) + 'deg)';
    }
    function resting() {
      if (dragging) return false;
      for (var i = 1; i < N; i++) if (Math.abs(P[i].x - O[i].x) > 0.02 || Math.abs(P[i].y - O[i].y) > 0.02) return false;
      return Math.abs(P[N - 1].x) < 0.3 && Math.abs(spin) < 0.05 && Math.abs(spinV) < 0.05;
    }
    function frame(now) {
      acc += Math.min(0.1, (now - (last || now)) / 1000); last = now;
      while (acc >= DT) { step(); acc -= DT; }
      paint();
      if (resting()) { raf = 0; last = 0; acc = 0; reset(0); spin = spinV = 0; paint(); return; }
      raf = requestAnimationFrame(frame);
    }
    function wake() { if (!raf) { last = 0; raf = requestAnimationFrame(frame); } }
    function local(ev) {
      var r = pass.parentNode.getBoundingClientRect(), pr = pass.offsetLeft + pass.offsetWidth / 2;
      return { x: ev.clientX - r.left - pr, y: ev.clientY - r.top - pass.offsetTop };
    }
    card.style.touchAction = matchMedia("(pointer: coarse)").matches ? "pan-y" : "none";
    card.addEventListener('pointerdown', function (ev) {
      if (ev.button !== 0) return;
      var m = local(ev), e = P[N - 1];
      dragging = true; grab = { x: e.x - m.x, y: e.y - m.y }; hist = [{ x: m.x, y: m.y, t: performance.now() }];
      card.setPointerCapture(ev.pointerId); pass.classList.add('held'); wake();
    });
    card.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      var m = local(ev), e = P[N - 1], tx = m.x + grab.x, ty = m.y + grab.y;
      // within the rope's reach: never past its length, never above the strap's top
      var d = Math.sqrt(tx * tx + ty * ty), max = L * 1.06;
      if (d > max) { tx *= max / d; ty *= max / d; }
      ty = Math.max(ty, L * 0.25);
      O[N - 1].x = e.x; O[N - 1].y = e.y; e.x = tx; e.y = ty;
      hist.push({ x: m.x, y: m.y, t: performance.now() }); if (hist.length > 5) hist.shift();
    });
    function release(ev) {
      if (!dragging) return;
      dragging = false; pass.classList.remove('held');
      var a = hist[0], b = hist[hist.length - 1], dt = Math.max(16, b.t - a.t) / 1000;
      var vx = (b.x - a.x) / dt * 0.55, vy = (b.y - a.y) / dt * 0.55, e = P[N - 1];
      O[N - 1].x = e.x - vx * DT; O[N - 1].y = e.y - vy * DT;
      try { card.releasePointerCapture(ev.pointerId); } catch (x) {}
      wake();
    }
    card.addEventListener('pointerup', release);
    card.addEventListener('pointercancel', release);
    // keyboard: arrows give it a push
    pass.setAttribute('tabindex', '0'); pass.setAttribute('role', 'img');
    pass.setAttribute('aria-label', 'Fazal Elahi’s event pass: growth lead, KOL and crypto YouTuber, Pakistan. Use the arrow keys to swing it.');
    pass.addEventListener('keydown', function (ev) {
      if (ev.key !== 'ArrowLeft' && ev.key !== 'ArrowRight') return;
      ev.preventDefault(); var e = P[N - 1]; O[N - 1].x = e.x + (ev.key === 'ArrowLeft' ? 9 : -9); wake();
    });
    function start() { measure(); reset(0.32); wake(); }   // drops in tilted and swings once to rest
    var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(function () { measure(); reset(0); paint(); }, 150); });
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
  })();

  // Keep a short last word from sitting alone on its line: join the last two words with a no-break space
  // (text-wrap: pretty does this in Chrome only).
  (function () {
    var sel = 'main p, main h3, main li, footer p, main dd';
    document.querySelectorAll(sel).forEach(function (el) {
      if (el.closest('[data-check-ignore], .roller, .marquee')) return;
      var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), last = null, n;
      while ((n = w.nextNode())) if (/\S/.test(n.nodeValue)) last = n;
      if (!last) return;
      last.nodeValue = last.nodeValue.replace(/(\S{1,14}) +(\S{1,12}\s*)$/, '$1\u00A0$2');
    });
  })();

  function startMotion() {
    if (!window.gsap) return;
    if (window.Flip) gsap.registerPlugin(Flip);
    var mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      // Network wall: faces arrive in one wave from the middle
      var wall = $('ntWall');
      if (wall && wall.children.length && wall.getBoundingClientRect().top > window.innerHeight) {
        var chips = gsap.utils.toArray(wall.children);
        gsap.set(chips, { autoAlpha: 0, scale: 0.8 });
        whenSeen(wall, function () {
          gsap.to(chips, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out', stagger: { amount: 0.5, grid: 'auto', from: 'center' } });
        });
      }
    });
  }
  function idle(fn) { (window.requestIdleCallback || function (f) { setTimeout(f, 200); })(fn, { timeout: 1500 }); }
  if (document.readyState === 'complete') idle(startMotion);
  else window.addEventListener('load', function () { idle(startMotion); }, { once: true });
})();
