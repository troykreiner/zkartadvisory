# Zaretsky-Kreiner Art Advisory — zkartadvisory.com

A plain HTML/CSS/JS site. No build step, no framework, no CMS.

## Where things live

| What | File |
| --- | --- |
| All page copy (intro, testimonials, footer links, contact email) | `index.html` |
| Colors, fonts, spacing, mobile/desktop layout | `styles.css` (colors are at the top under "Design tokens") |
| Testimonials carousel + newsletter form behavior | `script.js` |
| Newsletter signup backend | `api/subscribe.js` (Vercel function) |
| Social share image / favicons | `share.jpg`, `favicon.ico`, `apple-touch-icon.png` (regenerate with `npm run images`) |

### Common edits
- **Add a testimonial:** in `index.html`, copy a `<div class="slide">…</div>` block. Dots update automatically.
- **Change the contact email:** search `index.html` for `mailto:`.
- **Change the press link:** search `index.html` for `RECENT PRESS`.

## Preview locally

```sh
npm run dev   # serves the folder at http://localhost:3000
```
(The newsletter form only works when deployed, since it needs the `/api/subscribe` function.)

## Deploy

Hosted on Vercel, connected to this GitHub repo. Every push to `main` deploys live automatically.

### Newsletter
Signups go to Troy's Mailchimp audience (ID `c39b467dab`) and are tagged `zkartadvisory.com`.
To email only ZK subscribers, send a campaign to that tag.

Set ONE of these in Vercel → Project → Settings → Environment Variables:
- `RESEND_API_KEY` + `RESEND_AUDIENCE_ID`, or
- `MAILCHIMP_API_KEY` + `MAILCHIMP_LIST_ID`
