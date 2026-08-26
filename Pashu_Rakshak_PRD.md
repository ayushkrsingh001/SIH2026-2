# Product Requirements Document (PRD)
## Pashu Rakshak (पशु रक्षक) — Efficient Systems for Early Detection, Prevention & Management of Livestock Diseases

| | |
|---|---|
| **Problem Statement ID** | SIH26128 |
| **Organization** | Government of Maharashtra |
| **Theme** | Agriculture, FoodTech & Rural Development |
| **Category** | Software |
| **Backend** | Supabase (Postgres + Auth + Storage + Edge Functions + Realtime) |
| **Frontend / UI-UX** | Google Stitch (AI UI design → exported code) + React |
| **Doc Version** | 1.0 |
| **Prepared For** | Smart India Hackathon 2026 |

---

## 1. Executive Summary

Pashu Rakshak is a full-stack, multilingual, AI-assisted livestock health platform that connects three actors — **Farmers**, **Veterinary Officers**, and **Government Administrators** — into one real-time disease surveillance and response loop. Farmers self-check symptoms and get AI-predicted probable diseases with first-aid guidance, locate the nearest vet on a map, and file geotagged disease reports. Vet officers respond to and close cases. Admins watch a live outbreak heatmap and push alerts before a local sickness becomes a regional epidemic.

This PRD translates the original problem-statement deep-dive into an **implementation-ready specification**, re-architected around **Supabase** as the single backend (replacing a custom Node/Express/MongoDB stack) and **Google Stitch** as the UI/UX design-to-code source (replacing a manually hand-coded design system).

---

## 2. Goals & Success Metrics

### 2.1 Product Goals
1. Let a low-literacy farmer identify a probable disease in under 60 seconds using icons + voice, in Marathi/Hindi/English.
2. Show the nearest vet with contact + directions in under 3 taps.
3. Turn 3+ nearby disease reports into an auto-flagged "potential outbreak" visible to admins within minutes.
4. Give admins a live district-level heatmap with drill-down and exportable reports.
5. Track vaccination schedules and send reminders automatically.

### 2.2 Hackathon Demo Success Metrics (what judges will see)
| Metric | Target |
|---|---|
| End-to-end farmer journey (symptom → disease → vet → report) | < 90 seconds live demo |
| Languages fully working | English, Hindi, Marathi |
| Outbreak auto-detection | Triggers after 3 reports within 5 km, within the demo |
| Offline capability | Symptom checker + cached vet list work with no network (PWA) |
| Deployed live URL | Working on Vercel/Netlify with Supabase backend, no local-only demo |

---

## 3. Users & Personas

| Persona | Description | Primary Device | Key Need |
|---|---|---|---|
| **Farmer (Ramesh, 45)** | Owns 2 cows, class 5 education, basic Android phone, Marathi-only | Mobile browser | "Is my cow's disease serious? Where's the nearest doctor?" |
| **Veterinary Officer (Dr. Patil)** | Govt vet covering 15-20 villages, overloaded | Mobile/desktop | "Which cases need me right now, and where?" |
| **District Admin (Maharashtra AH Dept.)** | Monitors disease spread, allocates resources | Desktop dashboard | "Is an outbreak forming? Where do I send help?" |

---

## 4. Scope

### 4.1 In Scope (Hackathon MVP — 30-36 hrs)
- Symptom Checker with AI (rule engine + Gemini fallback)
- Vet Locator Map (Leaflet + OpenStreetMap)
- Disease Reporting Portal with photo + GPS
- Outbreak auto-clustering + Admin Heatmap Dashboard
- Vaccination Schedule & Reminders
- Multilingual UI (EN/HI/MR) + Text-to-Speech
- Role-based auth: Farmer / Vet / Admin (Supabase Auth)
- Vet Officer Portal (case status updates)
- Admin Super Dashboard (CRUD + analytics)

### 4.2 Out of Scope (for hackathon; roadmap only)
- Native mobile apps (PWA only, no App Store/Play Store build)
- SMS gateway integration (use Web Push + WhatsApp deep-link instead of paid SMS APIs)
- Payment/insurance modules
- Full ICAR/NDDB dataset integration (seed a curated 20-disease subset only)
- Multi-state onboarding automation (architecture supports it, but only Maharashtra is seeded)

---

## 5. High-Level Architecture

```
┌─────────────────────────────┐
│   FRONTEND (React + PWA)    │
│  Designed in Google Stitch  │
│  → exported HTML/CSS/React  │
│  → wired to Supabase JS SDK │
└──────────────┬───────────────┘
               │ supabase-js (Auth, DB, Storage, Realtime)
               ▼
┌─────────────────────────────────────────────┐
│                SUPABASE (BaaS)               │
│ ┌───────────┐ ┌──────────┐ ┌──────────────┐ │
│ │  Postgres │ │   Auth   │ │   Storage    │ │
│ │  + RLS    │ │ (JWT)    │ │ (photos)     │ │
│ └───────────┘ └──────────┘ └──────────────┘ │
│ ┌───────────┐ ┌──────────────────────────┐  │
│ │ Realtime  │ │  Edge Functions (Deno)   │  │
│ │ (reports, │ │  - predict-disease       │  │
│ │  alerts)  │ │  - geocode-nearby-vets   │  │
│ └───────────┘ │  - detect-outbreak       │  │
│                │  - send-vaccination-push │  │
│                └────────────┬─────────────┘  │
└─────────────────────────────┼────────────────┘
                               ▼
                    Google Gemini 1.5 Flash API
                    (called server-side from Edge Function
                     — never expose API key on client)
```

**Why this shape:** Supabase replaces Express + MongoDB + JWT + Multer entirely. Postgres gives us relational integrity (Users → Animals → Reports → Vets) plus **PostGIS** for real geospatial "nearest vet" and "reports within 5km" queries — better than the original plan's manual haversine math in Node. Row Level Security (RLS) replaces custom role middleware. Supabase Storage replaces Cloudinary. Supabase Realtime replaces the Web Push/VAPID complexity for live dashboard updates.

---

## 6. Backend: Supabase Implementation Plan

### 6.1 Auth
- Use **Supabase Auth** (email/password + optional phone OTP for farmers who prefer mobile number login).
- On signup, insert a row into a `profiles` table with a `role` column (`farmer` / `vet` / `admin`) — Supabase Auth's `auth.users` table is not directly editable, so mirror role data into `public.profiles`.
- Admin accounts are **not self-service** — seed 1-2 admin accounts manually via SQL/dashboard for the demo; vet accounts require `is_approved = true` set by an admin (Module 8 requirement).

### 6.2 Database Schema (Postgres)

```sql
-- Enable PostGIS for geospatial queries
create extension if not exists postgis;

-- 1. Profiles (extends auth.users)
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text check (role in ('farmer','vet','admin')) not null default 'farmer',
  phone text,
  preferred_language text default 'en', -- en / hi / mr
  district text,
  is_approved boolean default true, -- vets need admin approval -> default false for vet signups
  created_at timestamptz default now()
);

-- 2. Animals (farmer-registered livestock)
create table animals (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references profiles(id) on delete cascade,
  tag_name text,
  species text check (species in ('cow','buffalo','goat','sheep','poultry')),
  age_months int,
  created_at timestamptz default now()
);

-- 3. Disease knowledge base
create table diseases (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  applicable_species text[], -- e.g. {'cow','buffalo'}
  symptoms text[],
  urgency text check (urgency in ('low','medium','high','critical')),
  description jsonb, -- {"en": "...", "hi": "...", "mr": "..."}
  first_aid jsonb     -- {"en": "...", "hi": "...", "mr": "..."}
);

-- 4. Vet doctors / dispensaries
create table vets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text check (type in ('govt','private','mobile_unit','emergency')),
  phone text,
  opening_hours text,
  services text[],
  location geography(Point, 4326) not null, -- PostGIS lat/lng
  district text
);
create index vets_location_idx on vets using gist (location);

-- 5. Disease reports (farmer-submitted, geotagged)
create table disease_reports (
  id uuid primary key default gen_random_uuid(),
  report_code text unique not null default ('PR-' || substr(gen_random_uuid()::text,1,8)),
  farmer_id uuid references profiles(id),
  animal_id uuid references animals(id),
  predicted_disease_id uuid references diseases(id),
  symptoms_text text,
  photo_url text,
  location geography(Point, 4326) not null,
  district text,
  status text check (status in ('submitted','under_review','visited','treated','closed')) default 'submitted',
  assigned_vet_id uuid references profiles(id),
  is_outbreak_flagged boolean default false,
  created_at timestamptz default now()
);
create index reports_location_idx on disease_reports using gist (location);

-- 6. Vaccination schedules
create table vaccinations (
  id uuid primary key default gen_random_uuid(),
  animal_id uuid references animals(id) on delete cascade,
  vaccine_name text, -- FMD, HS, BQ, PPR, Brucellosis
  due_date date,
  completed boolean default false,
  completed_by uuid references profiles(id),
  completed_at timestamptz
);

-- 7. Outbreak alerts (auto-generated)
create table outbreak_alerts (
  id uuid primary key default gen_random_uuid(),
  district text,
  disease_id uuid references diseases(id),
  report_count int,
  center_location geography(Point, 4326),
  radius_km numeric default 5,
  status text check (status in ('active','resolved')) default 'active',
  created_at timestamptz default now()
);
```

### 6.3 Row Level Security (RLS) — Role Rules

| Table | Farmer | Vet | Admin |
|---|---|---|---|
| `profiles` | read/update own row only | read own + read farmer rows on assigned reports | full read/write |
| `animals` | CRUD own animals only | read (for assigned reports) | full read |
| `disease_reports` | insert own, read own | read reports `assigned_vet_id = auth.uid()`, update status on those | full read/write, can assign vets |
| `diseases` | read-only (public) | read-only | full CRUD |
| `vets` | read-only (public) | read-only | full CRUD |
| `vaccinations` | CRUD own animals' records | update `completed` on assigned | full read |
| `outbreak_alerts` | no access | read (district-scoped) | full access |

Sample policy:
```sql
alter table disease_reports enable row level security;

create policy "farmers insert own reports"
  on disease_reports for insert
  with check (auth.uid() = farmer_id);

create policy "farmers read own reports"
  on disease_reports for select
  using (auth.uid() = farmer_id);

create policy "vets read assigned reports"
  on disease_reports for select
  using (auth.uid() = assigned_vet_id);

create policy "admins full access"
  on disease_reports for all
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));
```

### 6.4 Supabase Edge Functions (replace Express controllers)

| Function | Trigger | Purpose |
|---|---|---|
| `predict-disease` | Called from client on symptom submit | Runs Layer-1 rule engine locally in the function; if confidence < 60%, calls Gemini 1.5 Flash server-side (API key stored in Supabase secrets, never on client), returns top-3 diseases JSON |
| `nearby-vets` | Called from client with lat/lng | PostGIS `ST_DWithin` query on `vets`, returns nearest 3-5 sorted by distance |
| `detect-outbreak` | Postgres trigger / Edge Function on `disease_reports` insert | Counts reports of same disease within 5km & 72 hrs using `ST_DWithin`; if ≥3, inserts into `outbreak_alerts` and flags reports `is_outbreak_flagged = true` |
| `send-vaccination-push` | Scheduled (Supabase Cron / `pg_cron`) daily | Finds vaccinations due in 7 days, sends Web Push notification via stored subscription |

Example (`predict-disease/index.ts` — Deno Edge Function pseudocode):
```ts
import { serve } from "https://deno.land/std/http/server.ts";

serve(async (req) => {
  const { symptoms, species, language } = await req.json();
  const ruleResult = runRuleEngine(symptoms, species); // Layer 1: local decision tree

  if (ruleResult.confidence >= 60) {
    return Response.json(ruleResult);
  }

  // Layer 2: fallback to Gemini
  const geminiRes = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": Deno.env.get("GEMINI_API_KEY")! },
      body: JSON.stringify({
        contents: [{ parts: [{ text: buildPrompt(symptoms, species, language) }] }],
      }),
    }
  );
  const data = await geminiRes.json();
  return Response.json(parseGeminiJson(data));
});
```

### 6.5 Storage
- Bucket: `report-photos` (public read, authenticated write, size limit 5MB, image types only).
- Path convention: `report-photos/{farmer_id}/{report_id}.jpg`.

### 6.6 Realtime
- Subscribe Admin Dashboard to `disease_reports` and `outbreak_alerts` tables via Supabase Realtime channels so the heatmap updates live without polling.
```js
supabase
  .channel('outbreak-watch')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'outbreak_alerts' }, (payload) => {
    updateHeatmap(payload.new);
  })
  .subscribe();
```

---

## 7. Frontend & UI/UX: Google Stitch Workflow

**Google Stitch** (labs.google/stitch) is used to *generate the visual design and front-end markup* from text/image prompts, which the team then wires to Supabase. Treat Stitch as the design/scaffolding layer, not the data layer.

### 7.1 Stitch Design Workflow
1. **Prompt Stitch per screen**, one at a time, with explicit content — e.g.: *"Mobile-first livestock health app home screen for Indian farmers. Large animal-type icons (cow, buffalo, goat, poultry, sheep), minimal text, big rounded buttons, warm earthy green/amber palette, Hindi + Marathi + English toggle in header, accessible for low-literacy users."*
2. Generate the following screens individually in Stitch: Home, Symptom Checker (checklist + text input), Disease Result Card, Vet Locator Map screen, Report Submission Form, Farmer Vaccination List, Vet Officer Dashboard, Admin Heatmap Dashboard, Admin Analytics, Login/Register (role-aware).
3. Export each Stitch screen as **HTML/CSS** (or copy the generated React/Tailwind markup, if using Stitch's code export) into the team's actual React project — do **not** keep the product running from inside Stitch; Stitch is a one-time (or per-iteration) export source, not a runtime host.
4. Standardize exported class names/tokens into a shared `theme.css`/Tailwind config so all Stitch-exported screens look consistent (Stitch generates each screen somewhat independently, so a short design-token pass is required — see `frontend-design` conventions: consistent spacing scale, one accent color, consistent border-radius).

### 7.2 "Connecting the Stitch Server" — Correct Mental Model
Stitch does not run a persistent backend/server that your app calls at runtime — it is a design generation tool. What the team actually needs to do is:
1. Export static markup/components from Stitch.
2. Drop them into the React app's `src/components/` and `src/pages/`.
3. Replace any Stitch placeholder/mock data (dummy vet lists, dummy disease cards) with live calls to the **Supabase JS client**.
4. Configure environment variables so the exported UI talks to the real backend:
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=xxxxxxxxxxxxxxxxxxxx
VITE_GEMINI_EDGE_FUNCTION_URL=https://xxxxx.functions.supabase.co/predict-disease
```
```js
// src/lib/supabaseClient.js
import { createClient } from '@supabase/supabase-js';
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);
```
5. If a teammate wants live-collaborative design iteration, Stitch projects can be shared via a Stitch project link with teammates (Google account access) — this is a *design collaboration* link, not an API integration, and needs no code-level "connection."

### 7.3 Tech Stack (Frontend)
| Layer | Technology |
|---|---|
| Framework | React 18 + Vite |
| Styling | Tailwind CSS (token set matched to Stitch exports) |
| Design source | Google Stitch (export → adapt) |
| Maps | Leaflet.js + OpenStreetMap tiles |
| Charts | Recharts |
| i18n | i18next + react-i18next (`en.json`, `hi.json`, `mr.json`) |
| State/data | Supabase JS SDK (`@supabase/supabase-js`) + React Query for caching |
| PWA | `vite-plugin-pwa` for offline caching of symptom checker + vet list |
| Text-to-Speech | Web Speech API (`speechSynthesis`) |
| Hosting | Vercel or Netlify (frontend), Supabase (backend, hosted) |

---

## 8. Detailed Module Requirements

### Module 1 — Symptom Checker & AI Disease Predictor
- Animal type selector (icon grid): Cow, Buffalo, Goat, Poultry, Sheep.
- Visual symptom checklist (icons + short label, multi-select) sourced from `diseases.symptoms`.
- Free-text box (Hindi/Marathi/English) for symptoms not in the checklist.
- On submit → call `predict-disease` Edge Function → render top-3 diseases with confidence %, urgency badge (color-coded), first-aid steps, "Call Vet Now" CTA.
- "Report This Case" button pre-fills the report form with predicted disease + symptoms.

### Module 2 — Veterinary Doctor Locator Map
- Leaflet map, auto-center via browser Geolocation API (fallback: manual district selection if denied).
- Calls `nearby-vets` Edge Function (PostGIS `ST_DWithin`), shows 3-5 nearest markers.
- Marker popup: name, phone (tap-to-call `tel:` link), hours, services, distance, "Directions" (`https://www.google.com/maps/dir/?api=1&destination=lat,lng`).
- Filter chips: Govt / Private / Mobile Unit / Emergency.
- Offline: cache last-fetched vet list in IndexedDB via the PWA service worker.

### Module 3 — Disease Reporting Portal
- Fields: animal (select from farmer's registered animals or "new animal"), symptoms (carried from Module 1 or manual), photo upload → Supabase Storage, GPS auto-capture (with permission prompt).
- On insert, Postgres trigger/Edge Function checks for clustering (Module 4 logic) and generates `report_code` for farmer tracking.
- Farmer can look up report status later by `report_code` or from their profile's "My Reports" list.

### Module 4 — Outbreak Heatmap Dashboard (Admin)
- Heatmap layer on Leaflet (leaflet.heat plugin) plotting `disease_reports.location`, weighted by recency and severity.
- Choropleth-style district color coding (Green/Yellow/Red) computed from `outbreak_alerts` + report density per district.
- Filters: disease type, date range, species, severity.
- Click district → filtered report list + detail drawer.
- Trend charts (Recharts): weekly/monthly report counts per disease.
- CSV/PDF export using client-side generation (e.g. `papaparse` for CSV, `jspdf` for PDF) from Supabase query results.
- Realtime badge/toast when a new `outbreak_alerts` row is inserted.

### Module 5 — Vaccination Schedule & Reminder System
- Farmer registers animal → app auto-generates a `vaccinations` schedule using a simple rule table (species + age → which of FMD/HS/BQ/PPR/Brucellosis are due, and default intervals).
- Reminder: `send-vaccination-push` scheduled function (via `pg_cron` + Supabase Edge Function) triggers a Web Push notification 7 days before `due_date`; also generates a WhatsApp deep-link (`https://wa.me/?text=...`) as a no-cost fallback channel.
- Vet marks `completed = true`, `completed_by`, `completed_at` from the Vet Portal.
- Admin sees district-wise vaccination coverage % (completed / total due, grouped by `profiles.district`).

### Module 6 — Multilingual Support
- i18next with `en.json` / `hi.json` / `mr.json` covering all static UI strings.
- Disease `description` and `first_aid` stored as `jsonb` with per-language keys — no duplicate rows needed.
- Header language toggle persists choice to `profiles.preferred_language` (if logged in) or `localStorage`/in-memory state (guest).
- Text-to-Speech button on Disease Result page uses `speechSynthesis` with the correct `lang` code (`hi-IN`, `mr-IN`, `en-IN`).

### Module 7 — Vet Officer Portal
- Login (Supabase Auth) with `role = 'vet'` and `is_approved = true` gate.
- List view of `disease_reports` where `assigned_vet_id = auth.uid()`, sortable by urgency/date.
- Status update dropdown: Under Review / Visited / Treated / Closed, plus free-text treatment notes field (new `notes` column or a `report_notes` child table).
- Mark vaccination drives complete (bulk action against `vaccinations`).
- "Escalate" button sets `disease_reports.is_outbreak_flagged = true` manually and notifies admin (Realtime channel).

### Module 8 — Admin Super Dashboard
- Full CRUD UI for `diseases`, `vets`, and vet-officer approval (`profiles.is_approved`).
- Analytics cards: total reports, resolved %, pending %, most-reported disease per district (SQL aggregation via Supabase `rpc()` calling a Postgres function).
- Broadcast alert: insert into a lightweight `broadcasts` table, farmers in the selected district see a banner (Realtime subscription filtered by `district`).
- System health: simple counters (active users last 24h via `auth.users.last_sign_in_at`, report volume today) shown as stat tiles — no need for a custom metrics service.

---

## 9. Non-Functional Requirements

| Category | Requirement |
|---|---|
| Performance | Symptom prediction (Layer 1, rule engine) responds in < 500ms; Gemini fallback < 3s |
| Offline | Core symptom checker + cached vet directory usable with zero connectivity (PWA + IndexedDB) |
| Security | All writes gated by Supabase RLS; Gemini API key stored only in Supabase Edge Function secrets, never shipped to client |
| Accessibility | Icon-first UI, text-to-speech, large tap targets (44px min), high-contrast color coding for urgency |
| Scalability | Schema is state-agnostic (`district` as a plain column); PostGIS queries scale to national vet/report volume without redesign |
| Privacy | Farmer GPS location only captured with explicit consent prompt; photos stored in a private-by-default bucket path scoped to `farmer_id` |

---

## 10. 36-Hour Execution Plan (Supabase + Stitch Adapted)

| Hours | Focus | Key Tasks |
|---|---|---|
| 0-3 | Setup | Create Supabase project, run schema SQL (Section 6.2), enable PostGIS + RLS, seed `diseases` (20 rows) & `vets` (15-20 rows); create Stitch prompts and generate first-pass screens; init React+Vite+Tailwind repo |
| 3-9 | Backend core | Write & deploy Edge Functions (`predict-disease`, `nearby-vets`); write RLS policies; test via Supabase SQL editor + Postman against Edge Function URLs |
| 9-18 | Frontend + AI wiring | Import Stitch-exported screens into React; wire Supabase Auth (login/register for 3 roles); wire Symptom Checker → `predict-disease`; wire Vet Locator → `nearby-vets` + Leaflet; i18next EN/HI base strings |
| 18-27 | Dashboard + advanced | Admin heatmap (Realtime + leaflet.heat); `detect-outbreak` function + trigger; Vaccination module + `pg_cron` reminder job; Vet Portal status updates; Marathi translations; Text-to-Speech |
| 27-33 | Polish + demo data | Seed ~50 demo `disease_reports` across Maharashtra districts (via SQL seed script) so the heatmap looks alive; mobile responsiveness pass; fix bugs; deploy frontend to Vercel with Supabase env vars |
| 33-36 | Demo prep | Rehearse 5-minute script (Section 12 below); prepare slides; prep answers for judge Q&A; final live-URL smoke test |

---

## 11. Team Work Division (6 Members) — Supabase/Stitch Adapted

| Member | Role | Responsibilities |
|---|---|---|
| 1 (Frontend Lead) | UI Integrator | Stitch prompt-authoring, screen export, React page assembly, i18next wiring, mobile responsiveness |
| 2 (Frontend) | Maps & Dashboard | Leaflet + leaflet.heat integration, Vet Locator UI, Admin Heatmap Dashboard, Recharts analytics |
| 3 (Backend Lead) | Supabase Architect | Schema + RLS policies, PostGIS setup, Storage bucket config, Auth role logic |
| 4 (AI & Backend) | Edge Functions | `predict-disease` rule engine + Gemini integration, `detect-outbreak`, `nearby-vets` |
| 5 (Full Stack) | Admin/Vet Portal & Vaccination | Admin CRUD screens, Vet Officer Portal, Vaccination scheduling + `pg_cron` reminders |
| 6 (DevOps & PPT) | Deployment & Presentation | GitHub setup, Vercel deploy + Supabase env config, demo data seed scripts, slides, demo rehearsal |

---

## 12. 5-Minute Demo Script

| Time | Beat |
|---|---|
| 0:00-0:30 | Hook: crores lost yearly to undetected livestock disease — Pashu Rakshak fixes detection + response speed |
| 0:30-1:30 | Farmer journey: select Cow → tick symptoms → AI shows "FMD — 89% confidence" with first-aid, in Marathi → switch to Hindi live |
| 1:30-2:15 | Vet Locator: 3 nearby markers appear (PostGIS-powered), tap one → call/directions |
| 2:15-2:45 | Submit geotagged report with photo → confirmation with report code → "this is now live on the admin dashboard" |
| 2:45-3:45 | Admin login → live heatmap (Supabase Realtime push) around Pune/Nashik seeded clusters → click cluster → report list → trend chart |
| 3:45-4:15 | Vaccination module: animal registered → "Due in 5 days" reminder badge |
| 4:15-5:00 | Closing: "a disease surveillance network + vet directory + early warning system, in the farmer's own language, live today" → show URL |

---

## 13. Judge Q&A Cheat Sheet (Updated for Supabase/Stitch)

**Q: Why Supabase instead of a custom backend?**
A: Supabase gives us production-grade Postgres with PostGIS for real geospatial queries (nearest vet, outbreak clustering), built-in Auth with row-level security replacing custom JWT middleware, Storage replacing Cloudinary, and Realtime replacing a custom WebSocket/push layer — all on a generous free tier, letting the team spend hackathon hours on features instead of backend plumbing.

**Q: How accurate is the AI prediction?**
A: Two-layer design — a validated rule engine (20 ICAR/NDDB-referenced diseases) handles common cases instantly offline-capable; Gemini 1.5 Flash (called securely from a Supabase Edge Function, key never exposed client-side) handles ambiguous free-text cases. It's a decision-support tool, not a diagnosis replacement.

**Q: What about offline villages?**
A: PWA caches the symptom checker and last-fetched vet directory in IndexedDB; report submissions queue locally and sync to Supabase when connectivity returns.

**Q: How did you build the UI so fast?**
A: We used Google Stitch to generate and iterate screen designs from text prompts, exported the markup, and wired it directly to Supabase — this let the whole team focus engineering hours on data/AI logic instead of hand-crafting CSS.

**Q: Does this scale beyond Maharashtra?**
A: Yes — `district` and `state` are plain data columns, not hardcoded; PostGIS queries and RLS policies are state-agnostic. Onboarding a new state means seeding its vet directory and adding a language file, no schema change.

---

## 14. Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Gemini free-tier rate limit (15 req/min) hit during demo | Layer-1 rule engine handles the majority of demo cases locally; only trigger Gemini for the one "ambiguous" case in the script |
| Stitch-exported screens visually inconsistent across members | Do one shared design-token pass (colors, spacing, radius) before wiring data (Hour 0-3) |
| GPS permission denied during live demo | Have a manual "select district" fallback path always visible, rehearse both paths |
| PostGIS query unfamiliarity slows Backend Lead | Pre-write and test the 2-3 core `ST_DWithin` queries before Hour 9, keep a cheat-sheet of the exact SQL in the repo README |
| RLS policy misconfiguration blocking legit access mid-demo | Test each role's access explicitly with 3 dummy accounts before Hour 27 |

---

## 15. Appendix

### 15.1 Environment Variables
```env
# Frontend (.env)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=

# Supabase Edge Function secrets (set via `supabase secrets set`)
GEMINI_API_KEY=
```

### 15.2 Suggested Repo Structure
```
pashu-rakshak/
├── frontend/                 (React + Vite, Stitch-exported components adapted)
│   ├── src/
│   │   ├── components/       (SymptomChecker, DiseaseResult, VetMap, ReportForm, Dashboard, common/)
│   │   ├── pages/
│   │   ├── i18n/ (en.json, hi.json, mr.json)
│   │   ├── lib/supabaseClient.js
│   │   └── App.jsx
├── supabase/
│   ├── migrations/            (schema.sql, rls_policies.sql)
│   ├── functions/
│   │   ├── predict-disease/
│   │   ├── nearby-vets/
│   │   ├── detect-outbreak/
│   │   └── send-vaccination-push/
│   └── seed/ (seed_diseases.sql, seed_vets.sql, seed_reports.sql)
└── README.md
```

### 15.3 Core Free-Tool List
Supabase (free tier), Google Stitch (design), Google Gemini 1.5 Flash (free tier, called only from Edge Functions), Leaflet.js + OpenStreetMap, Recharts, i18next, Web Speech API, Vercel/Netlify hosting.

---

**End of PRD.** This document is implementation-ready — Section 6 (schema + RLS + Edge Functions) and Section 7 (Stitch workflow) can be handed directly to the Backend Lead and Frontend Lead respectively to start building immediately.
