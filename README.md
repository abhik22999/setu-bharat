# SETU Bharat — prototype

Clickable concept prototype by **Team Nexus** (Abhay Kothavade, Parth Pete, Shreyas Kulkarni), SCMHRD Pune, for **HDFC Life Aspire 3.0**.

> Not an HDFC Life product. All people, policies and numbers are fictional. Premiums are indicative. Integrations (bank auto-debit, policy records, voice) are simulated.

## What you can try
The app opens on a sign-in style portal: **choose who you are → choose your language → set appearance, text size and read-aloud → Enter SETU**. Each role gets its own app: a sidebar app on a PC, and a phone app with a bottom bar and settings sheet on a smartphone. Use *Switch role* to go back to the portal.

| View | Who it is for | What it shows |
|---|---|---|
| Customer | Family / policy buyer | 7-step journey: consent → verified cover → Suraksha Score → affordable options → explain-back → voice consent → Protection Passport |
| Advisor | Agent, bank RM | Warm-lead queue, household card, explainable plan, Fair-Sale Guard, approved objection replies |
| Leadership | HDFC Life management | Simulated 3-arm pilot, Gate 2 checklist, funnel, AI Trust Report, scale view |
| SETU Lite | Rural families, Bima Sakhi / women agents | Protection ladder, harvest-season premium, assisted flow |
| Nominee | Nominee / family | Role, claim steps, privacy, claim tracker |
| How it works | Judges, partners | Architecture, what is real vs simulated, privacy |

11 languages (English, हिन्दी, मराठी, বাংলা, தமிழ், తెలుగు, ಕನ್ನಡ, ગુજરાતી, മലയാളം, ਪੰਜਾਬੀ, ଓଡ଼ିଆ) · light, dark or auto theme · standard or large text · listen-aloud and voice answer (where the browser supports it) · works on phone and desktop.

## Host on GitHub Pages (5 minutes)
1. Create a new **public** repository, e.g. `setu-bharat`.
2. **Add file → Upload files**: drag in `index.html`, `styles.css`, `i18n.js`, `app.js`, `.nojekyll`, `README.md`. Commit.
   (`.nojekyll` is hidden on some computers — if you can't see it, skip it; the site still works.)
3. **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`. Save.
4. Wait 1–2 minutes. Your link: `https://<your-username>.github.io/setu-bharat/`

Direct links skip the portal and open a role straight away: add `#customer`, `#advisor`, `#leader`, `#rural`, `#nominee` or `#about` to the URL (handy for the deck or a QR code).

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit `http://localhost:8000`.
No build step, no backend, no data leaves the browser.
