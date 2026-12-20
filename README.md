# TapCard 📇

**A little NFC card, made for friends — not for sale.**

TapCard is a personal gift project: each friend gets a physical NFC card that
opens their own digital card page when tapped or scanned. No app needed for
the person receiving it.

🌐 **Live site:** https://tapcard-ph.github.io/nfc-card/

## Got your card? Start here

1. **Tap or scan** your card to open your personal card page.
2. **Make it yours** — open the Editor Portal and fill in your photo, name,
   role, bio, and contact/social links, then tap **Save & Publish**.
   The portal has a setup checklist to guide you.
3. **Register your recovery email** — use an email only you can access.
   This is how you get back in if you forget your password.
4. **See who shared back** — when someone shares their info with you, view
   your captured contacts on the leads page or via **My Leads** in the
   portal. You'll enter your card ID, your registered email, and a 6-digit
   code emailed to you. Never share that code with anyone.

## What's in this repo

| Path | What it is |
|---|---|
| `index.html` | Landing page — what TapCard is, plus the "Got Your Card?" guide and FAQ |
| `<card-id>/index.html` | Each friend's personal card page (e.g. `allonesandrian/`) |
| `portal.html` | Editor Portal where card owners update their own card |
| `leads.html` | Captured contacts, protected by an email login code |
| `change-password.html` | Password change for card owners |
| `shared/` | Shared card styles/scripts and login helpers |
| `data/` | Card profile data |

## How it works

- Hosted free on **GitHub Pages** as a static site.
- Each NFC card is written with the owner's card-page URL; QR/link works as
  a fallback for phones without NFC.
- Card owners edit their own data through the portal — changes publish
  straight to their card page.
- Captured contacts are stored server-side and are only visible to the
  card owner after verifying a login code sent to their registered email.

## Notes for maintainers

- Card features must also be added to the portal's card template, or a
  portal save will regenerate the card without them.
- After merging to `main`, GitHub Pages can take a few minutes to update;
  hard-refresh before testing, and don't test from an already-open tab.
- This is a personal project for friends. It isn't a product, and cards
  aren't for sale.

Made with care for friends 🎁
