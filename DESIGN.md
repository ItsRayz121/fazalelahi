---
version: alpha
name: Fazal Elahi
description: The site of a Pakistani Web3 growth lead and crypto YouTuber. It should feel like proof of attendance, with real rooms, real figures and one pass you can pull.
colors:
  bg: "#F3F4F1"
  surface: "#FFFFFF"
  raised: "#E8EAE5"
  ink: "#0F1A14"
  ink2: "#45514A"
  muted: "#626C66"
  accent: "#0B6B3A"
  green: "#0B6B3A"
  green-2: "#095A31"
  green-tint: "#E3EFE7"
  deep: "#0B2216"
  on-deep: "#E9F0EB"
  mint: "#86DDAA"
  dark-bg: "#0D1310"
  dark-surface: "#151C18"
  dark-accent: "#86DDAA"
typography:
  display:
    fontFamily: Bricolage Grotesque
    fontSize: 76px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: -0.032em
  title:
    fontFamily: Bricolage Grotesque
    fontSize: 46px
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: -0.035em
  body:
    fontFamily: Instrument Sans
    fontSize: 17px
    fontWeight: 400
    lineHeight: 1.6
rounded:
  r-xs: 6px
  r-sm: 10px
  r: 14px
  r-lg: 20px
spacing:
  pad: clamp(20px, 5vw, 48px)
  sec: clamp(72px, 10vw, 128px)
  wrap: 1240px
  nav-h: 64px
motion:
  ease:
    duration: 200ms
    timingFunction: cubic-bezier(.22,1,.36,1)
  card-lift:
    duration: 450ms
    timingFunction: cubic-bezier(.22,1,.36,1)
  figure-roll:
    duration: 2000ms
    timingFunction: ease-out
components:
  button-primary:
    backgroundColor: "{colors.green}"
    textColor: "#FFFFFF"
    typography: "{typography.body}"
    rounded: "{rounded.r-sm}"
---

# Fazal Elahi

## Overview
A crypto project or an exchange looking for reach in Pakistan and South Asia should leave this page sure that Fazal shows up, gathers people and moves numbers. Everything rests on proof he already has. His own event photos fill the first screen and the services. Each case leads with its before-and-after figure, and the events appear as conference badges with a role band (Organizer, Speaker, Representative). The one playful moment is the pass in the first screen. It hangs on a lanyard: a visitor can pull it, throw it and watch it swing back. Learners, his second audience, get one tinted band near the end so they stay out of the buyer's way.

## Colors
- `green` / `accent` (#0B6B3A) is "the organizer green". It is used for the main button, the organizer band on event badges, the figures of the cases, and links. It never marks an error or decoration.
- `green-tint` (#E3EFE7) is the ground of the learners' band and of the "Not sure which fits?" card. A tinted ground means "for you, if you are unsure or learning".
- `deep` (#0B2216) is the dark band of the network and the contact section, with `on-deep` text and `mint` for links and focus on it.
- `bg` / `surface` / `raised` are warm off-whites, with the neutrals tinted toward the green.
- Dark theme: `bg` #0D1310, `surface` #151C18, and the accent becomes `mint` (#86DDAA) so links keep their contrast. The theme follows the system and can be toggled in the header.

## Typography
- Bricolage Grotesque at weight 500 for every title. It is the client's face, with tight tracking (about -0.03em) that grows tighter as the size grows. The first-screen title is about 76px at 1440 wide; section titles are about 46px.
- Instrument Sans for everything read: 17px with a 1.6 line height.
- Both are self-hosted, each with a metric-matched Arial fallback, so the font swap moves nothing.
- Paragraphs use `text-wrap: pretty`, and short last words are joined with a no-break space so no word sits alone on a line. Headings that could break badly use `text-wrap: balance`.
- Case figures use tabular numbers, and their digits roll in columns.

## Layout
- One column, 1240px wide with `pad` gutters (20 to 48px). Sections are spaced by `sec` (72 to 128px).
- Bands that change ground (the deep network band, the tinted learners band, the dark contact band) run to the screen's edges. Everything else stands on the column's edges.
- On a phone, rows of like cards (services, the four steps, events, filters) become sideways snap rows that bleed to the screen edges, with the next card cut by the edge to show the row continues.

## Elevation & Depth
- Mostly flat. Cards sit on hairline rings (`line`) rather than shadows.
- Two objects have real depth: the pass, with a soft drop shadow, a 3D tilt and a swing, and the event badges, which lift 4px with a longer shadow under the pointer.
- The contact bar on phones has its own shadow because it floats over the page.

## Shapes
- `r-sm` 10px for buttons and small pieces.
- `r` 14px for the client's cards and fields.
- `r-lg` 20px for event badges and X Space tickets.
- 6px for the proof tiles, the service cards and the photo captions.
- Pills are fully round: the status chip, the filters and the "See the session" buttons.
- Nested corners share one centre; a logo inside a white tile gets a 4px radius.

## Motion & Micro-interaction
- The pass drops in once on load, tilted, swings and settles. After that its loop sleeps until someone pulls it or presses an arrow key.
- Case figures roll their digits once when they enter the screen.
- Blocks rise once as they arrive.
- Hover changes take 200ms on `ease` (colour, ring, background). Badges lift 4px over 450ms, with their photo at 1.04. Experience rows fill with ink dropping from the top.
- Buttons settle to 0.98 when pressed.
- Hover motion only runs on devices that can hover.
- Nothing loops. With reduced motion, nothing moves; the pass hangs straight and the figures show their final value.
- Measured in the browser at 1440 and 390, sound off.

## Voice & Content Strategy
First person, short, plain. He talks to a project team, so he uses their words: KOL, DAU and GTM stay. Every figure is real and comes from the admin data: 460K+ reached, 17+ events, 9.5K subscribers, 10K → 310K, 0 → 150K. Never round them up, and never add a testimonial that was not given. The exchanges block carries an affiliate disclosure and "Not financial advice", and the footer says "Educational content, not financial advice". Both stay. The page never implies a regulator's approval.

## Components
- **Buttons.**
  - The primary button is green, 48px tall, radius 10px. It leads to "Discuss your project" (the contact form).
  - The header's "Work with me" leads to the services.
  - The secondary button is outlined in a hairline.
- **Proof tiles.** Square photos frame a 2 × 2 grid of bordered number tiles. A label that starts with "to" becomes a word tile ("From zero").
- **Service cards.** All the same: photo on top, title, one line, and a link that only underlines on hover. The sixth card is tinted and holds the WhatsApp and Email routes.
- **Event badge.** It has a punched slot and a role band: Organizer is green, Speaker is ink, Representative is an outline. Under that come the cover photo, its kind, title and place. It opens the photos in a lightbox that keeps focus and closes with Escape.
- **X Space ticket.** A stub holds the Space number. Notches punched in the ground colour sit on a dashed perforation, followed by the title, then a solid pill button whose chip turns 45° on hover.
- **Experience table.** Hairline rows: when, company with its logo, role, status, and an arrow when there is a link. On a phone the role sits under the company.
- **Fields.** Their ring is #868F89 and turns into a 2px accent ring on focus. The select wears the page's style where the browser allows it.

## Do's and Don'ts
- Do use his own photos of rooms and people. When a photo is missing, leave the slot empty rather than using a stock picture.
- Do keep one green for one meaning: the organizer, the main action, the figures.
- Do keep the section ids and the `data-block` hooks. The admin shows and hides sections through them.
- Don't add a second accent colour, gradients or glows.
- Don't make the pass breathe or loop at rest. It moves only when someone moves it.
- Don't show more than 11 faces in the network band. The "+N" tile opens the rest.
- Don't put the stats band or the roles list back. Their figures already live on the pass and in the cases.
- Don't cite or link a regulator as if it approved anything.
