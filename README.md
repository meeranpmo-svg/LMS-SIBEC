# SIBEC Forum LMS

Learning Management System for the SIBEC Business Forum.
*Powered By Smart Shield Cyber Security & AI.*

## What's inside

| Page | Purpose |
|---|---|
| `index.html` | Sign-in (member / guest / admin all use same form) |
| `register.html` | Member application form (pending → admin approval) |
| `trial.html` | Guest 10-day free-trial signup |
| `forgot.html` | OTP-style password reset |
| `dashboard.html` | Member / guest video library + account |
| `admin.html` | Admin console — approvals, videos, payments, notifications |

## Demo credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@sibec.org` | `admin123` |
| Member | `rajesh@example.com` | `member123` |
| Guest (trial) | `aisha@example.com` | `guest123` |

Data persists in browser `localStorage` — this is a static prototype.
Wire `assets/js/app.js` to a real backend (Supabase / Firebase / your API)
to take it to production.

## Run with Docker

```bash
docker build -t sibec-lms .
docker run -d -p 8080:80 --name sibec-lms sibec-lms
# open http://localhost:8080
```

Or with compose:

```bash
docker compose up -d --build
```

## Run without Docker

It's a static site — open `index.html` directly, or serve the folder with any
static server (`python -m http.server 8080`, `npx serve`, etc).

## Push to GitHub (`meeranpmo-svg/LMS-SIBEC`)

```bash
gh auth login                 # one-time, interactive
gh repo create meeranpmo-svg/LMS-SIBEC --public --source=. --remote=origin --push
```

Or, if the repo already exists:

```bash
git init
git remote add origin https://github.com/meeranpmo-svg/LMS-SIBEC.git
git add .
git commit -m "Initial SIBEC LMS prototype"
git branch -M main
git push -u origin main
```
