# RFQ Transport Pricing

A single-page web app for comparing and managing ground-transport vendor price quotes by region and city, and for turning them into proposals.

**Stack:** HTML, CSS and vanilla JavaScript (one file, no build step) · Firebase Firestore for price data (or the built-in browser demo store) · Supabase (Postgres + Auth) for accounts and access control · i18next with 11 language packs

## Features

- Vendor price comparison per city and segment (hourly, airport, in-city transfer, tours) by vehicle class.
- Vendor-only view: a vendor sees its own price and rank, competitors are hidden.
- Proposal document generation and print, price-change history, acceptance workflow, bulk edit, full price-table HTML export, automatic backups.
- 15 regions and 70+ cities, multi-currency per region.
- Roles: admin, manager, staff (with an optional per-person price-edit flag); access requests with admin approval.
- Branding (logo, name), fonts, login themes and dashboard backgrounds editable in Settings.
- 11 languages: Arabic, Greek, English, Hindi, Italian, Korean, Punjabi, Tagalog, Vietnamese, Cantonese, Chinese.

## Run

Serve the folder with any static host:

```bash
python -m http.server 8080      # then open http://localhost:8080
```

**Demo mode (no database).** With no `config.js`, price data is kept in the browser (`demo-firestore.js`, localStorage) and sign-in uses the local demo accounts `admin` / `demo-admin` or `staff` / `demo-staff`. Nothing leaves the browser.

**With your own backend.** Copy `config.example.js` to `config.js` and add your Firebase web-app settings for price data, and optionally Supabase settings for accounts.

## Connect Supabase login (optional)

1. Create a Supabase project and run `supabase/migrations/0001_schema.sql` in the SQL editor.
2. Add `supabaseUrl` and `supabaseAnonKey` to `config.js`.
3. Create your first admin: sign up a user in Supabase Auth, then run `select public.set_member('you@example.com', 'admin');`.

## Layout

```
index.html          the app
config.example.js   per-deployment settings
demo-firestore.js   browser-only stand-in for Firestore, used when no Firebase project is configured
i18n/               language packs
assets/             logo and vendored libraries
supabase/migrations/  account and access schema
login-themes/, dash-backgrounds/   scenes and backgrounds
```
