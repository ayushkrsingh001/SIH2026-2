# 🐄 Pashu Rakshak (पशु रक्षक)

> **Comprehensive Systems for Early Detection, Prevention & Management of Livestock Diseases**

![Hackathon](https://img.shields.io/badge/Hackathon-Smart_India_Hackathon_2026-orange)
![Problem Statement](https://img.shields.io/badge/Problem_Statement-SIH26128-blue)
![Organization](https://img.shields.io/badge/Organization-Government_of_Maharashtra-green)
![Status](https://img.shields.io/badge/Status-Implementation_Ready-brightgreen)
![Frontend](https://img.shields.io/badge/Frontend-React_18_+_Vite-61DAFB)
![Backend](https://img.shields.io/badge/Backend-Supabase_BaaS-3ECF8E)
![AI](https://img.shields.io/badge/AI-Groq_+_OpenRouter-FF6B6B)
![Languages](https://img.shields.io/badge/Languages-EN_|_HI_|_MR-purple)

---

## Table of Contents

1.  [Executive Summary](#-1-executive-summary--problem-statement)
2.  [Core Objectives & Success Metrics](#-2-core-objectives--success-metrics)
3.  [Target Users & Personas](#-3-target-users--personas)
4.  [Complete Feature Breakdown](#-4-complete-feature-breakdown-all-modules)
5.  [System Architecture & Design](#-5-system-architecture--design)
6.  [How It Works (End-to-End Flows)](#-6-how-it-works-end-to-end-flows)
7.  [Algorithms & Core Logic](#-7-algorithms--core-logic)
8.  [Complete Database Design](#-8-complete-database-design)
9.  [Security Architecture](#-9-security-architecture-row-level-security)
10. [Real-Time System](#-10-real-time-system-supabase-realtime)
11. [Services & Integrations](#-11-services--integrations)
12. [Tech Stack (Complete)](#-12-complete-tech-stack)
13. [Project Structure](#-13-project-structure)
14. [Setup & Installation](#-14-setup--installation-guide)
15. [Non-Functional Requirements](#-15-non-functional-requirements)
16. [Future Scope & Roadmap](#-16-future-scope--roadmap)

---

## 📖 1. Executive Summary & Problem Statement

| Field | Detail |
|---|---|
| **Problem Statement ID** | SIH26128 |
| **Theme** | Agriculture, FoodTech & Rural Development |
| **Organization** | Government of Maharashtra |
| **Category** | Software |

**The Problem:** India's livestock sector is the backbone of the rural economy. Late detection of diseases like Foot and Mouth Disease (FMD), Lumpy Skin Disease (LSD), and Haemorrhagic Septicaemia (HS) causes massive financial losses to farmers and can escalate into uncontrollable regional epidemics.

**Our Solution: Pashu Rakshak** is a full-stack, multilingual, AI-assisted livestock health platform. It creates a real-time digital ecosystem connecting three key stakeholders — **Farmers**, **Veterinary Officers**, and **Government Administrators** — enabling instant disease identification, rapid veterinary response, and proactive outbreak prevention through live surveillance.

---

## 🎯 2. Core Objectives & Success Metrics

### Product Goals
1.  **60-Second Diagnosis:** Enable a low-literacy farmer to identify a probable livestock disease in under 60 seconds using a visual, icon-driven UI and AI.
2.  **3-Tap Vet Access:** Show the nearest vet with contact + directions in under 3 taps.
3.  **Automatic Outbreak Detection:** Auto-flag potential epidemics when 3+ similar disease reports cluster within a 5km radius.
4.  **Full Offline Support:** Core features (Symptom Checker, Vet Directory) work with zero internet connectivity via PWA caching.
5.  **Multilingual Accessibility:** Complete support for English, Hindi, and Marathi — the primary languages of Maharashtra's farming community.

### Demo Success Metrics

| Metric | Target |
|---|---|
| End-to-end farmer journey (symptom → disease → vet → report) | < 90 seconds live demo |
| Languages fully working | English, Hindi, Marathi |
| Outbreak auto-detection | Triggers after 3 reports within 5 km |
| Offline capability | Symptom checker + cached vet list work with no network (PWA) |
| Deployed live URL | Working on Vercel with Supabase backend |

---

## 👥 3. Target Users & Personas

Our platform serves three distinct user personas, each with a dedicated portal:

| Persona | Description | Primary Device | Core Need |
|---|---|---|---|
| **🧑‍🌾 Farmer (Ramesh, 45)** | Owns 2 cows, class 5 education, basic Android phone, Marathi speaker | Mobile browser | *"Is my cow's disease serious? Where's the nearest doctor?"* |
| **🩺 Vet Officer (Dr. Patil)** | Government vet covering 15-20 villages, overloaded case volume | Mobile + Desktop | *"Which cases need me right now, and where exactly?"* |
| **🏢 District Admin (AH Dept.)** | Monitors disease spread across district, allocates resources | Desktop dashboard | *"Is an outbreak forming? Where do I send emergency help?"* |

---

## ✨ 4. Complete Feature Breakdown (All Modules)

### Module 1: 🧑‍🌾 Farmer Portal

#### 1.1 Farmer Dashboard (`FarmerDashboard.tsx`)
*   Overview of all registered animals with species, breed, age, and unique Digital Passport ID.
*   Quick action cards: "AI Health Check", "Find a Vet", "Report Disease", "SOS Emergency".
*   **Live Weather Widget:** Fetches real weather data for the farmer's location.
*   **Nearby Outbreak Alert Banner:** If an active outbreak is detected near the farmer's GPS coordinates (Haversine distance < threshold), a prominent red warning banner is displayed.
*   **Active Emergency Tracker:** If the farmer has triggered an SOS, a live timer shows the countdown and vet assignment status.
*   **QR Code Generator:** Each registered animal gets a unique QR code that links to its digital passport page.

#### 1.2 AI Symptom Checker (`SymptomChecker.tsx`)
*   **Step 1 - Select Animal Type:** Visual icon grid (Cow, Buffalo, Goat, Sheep, Poultry).
*   **Step 2 - Select Symptoms:** Visual symptom checklist with icons — High Fever, Mouth Blisters, Drooling, Skin Nodules, etc.
*   **Step 3 - AI Analysis:** On submit, sends symptoms to AI (Groq/OpenRouter) which returns a structured JSON prediction.
*   **Output:** Probable disease name, match confidence %, urgency level (CRITICAL/HIGH/MEDIUM/LOW), and step-by-step first-aid instructions.

#### 1.3 Disease Result Card (`DiseaseResult.tsx`)
*   Displays the AI prediction with an urgency-colored badge.
*   Actionable CTAs: "Find Nearest Vet", "Report This Case" (pre-fills the report form with the predicted disease and symptoms).

#### 1.4 Vet Locator Map (`VetLocator.tsx`)
*   Interactive **Leaflet.js** map centered on the farmer's GPS coordinates.
*   Markers for the nearest 3-5 veterinary doctors/clinics within a configurable radius (default 10km).
*   **Marker Popups:** Vet name, phone (tap-to-call `tel:` link), clinic name, services offered, and "Get Directions" link (opens Google Maps with the vet's coordinates).
*   **Filter Chips:** Filter by Govt / Private / Mobile Unit / Emergency.

#### 1.5 Disease Reporting (`ReportForm.tsx`)
*   Fields: Select animal (from registered list or "new animal"), disease name, symptoms (array), severity, description.
*   **Photo Upload:** Capture or select a photo of the sick animal → uploaded to Supabase Storage bucket.
*   **Auto GPS Tagging:** Automatically captures farmer's GPS coordinates on submission.
*   **Reverse Geocoding:** Uses Nominatim (OpenStreetMap) to convert GPS coordinates into a human-readable village and district name.
*   On submit, inserts into `disease_reports` table. A report code is generated for tracking.

#### 1.6 Animal Registration & Digital Passport (`AnimalPassport.tsx`, `AnimalProfile.tsx`)
*   Register animals with: Species, Breed, Name/Tag, Age, Gender, Color, Photo.
*   **Auto-Generated IDs:** A Postgres Trigger automatically generates a unique `animal_id` (e.g., `PR-COW-1024`) and `passport_id` (e.g., `PASS-PR-COW-1024`) on insertion using a database sequence.
*   **Digital Passport View:** A public-facing page showing the animal's complete profile, vaccination history, and a QR code for verification.
*   **QR Code Scanning:** Any user (even unauthenticated) can scan the QR code to view the animal's public profile.

#### 1.7 Vaccination Tracking (`VaccinationList.tsx`)
*   View all vaccination records for registered animals — Vaccine Name, Date Administered, Next Due Date, Status, Administering Vet.
*   **Downloadable PDF Certificate:** Each vaccination record generates a formal certificate with a QR code (for verification), animal details, and vet details — downloadable as a PDF via `jsPDF` and `html2canvas`.
*   **Certificate Verification (`VerifyCertificate.tsx`):** A public URL (`/verify/vaccination/:certificateId`) where anyone can verify a certificate's authenticity by scanning its QR code.

#### 1.8 Emergency SOS System (`EmergencySOSModal.tsx`)
*   A one-tap "SOS" button on the farmer dashboard for critical emergencies (e.g., animal collapsing, severe bleeding).
*   **Multi-Step Modal:** Confirm → Select Animal & Reason → Auto-detect GPS → Submit.
*   **Auto-generated Emergency ID:** Format `SOS-2026-XXXXX`.
*   **Nearest Vet Auto-Assignment:** Calls a Postgres RPC function `get_nearest_available_vets()` using the Haversine formula to find the closest available vet.
*   **30-Second Countdown Timer:** If no vet accepts within 30 seconds, the emergency expires and the farmer is notified.
*   **Audio Alert:** Uses the Web Audio API (`AudioContext`) to play a repeating emergency beep sound to nearby vets.

#### 1.9 Farmer Network (`FarmerNetwork.tsx`)
*   Community feature: View nearby farmers who are also using the platform.

---

### Module 2: 🩺 Veterinary Officer Portal

#### 2.1 Vet Dashboard (`VetPortal.tsx`)
*   **Case Inbox:** All disease reports assigned to the vet or unassigned in their area, sorted by urgency and date.
*   **Status Management:** Update case status: `Open` → `In Progress` → `Visited` → `Treated` → `Closed`.
*   **Real-time Notifications:** Bell icon with unread count. Notifications for new case assignments, chat messages, and outbreak alerts.
*   **Outbreak Alert Panel:** Shows active `potential_outbreaks` in the vet's area with disease name, report count, and risk level.

#### 2.2 Emergency Popup (`VetEmergencyPopup.tsx`)
*   When a farmer triggers an SOS, all nearby vets receive a **real-time popup** (via Supabase Realtime subscription on `emergency_cases` table).
*   Popup shows: Emergency ID, Animal Type, Reason, Distance from vet, Farmer's village/district.
*   **Accept / Decline buttons:** Accepting assigns the vet and updates the emergency status to `ACCEPTED`. Declining stores the case ID locally so the vet won't be asked again.
*   **Status Lifecycle:** `ACCEPTED` → `ON_THE_WAY` → `ARRIVED` → `RESOLVED` (with treatment notes and follow-up scheduling).

#### 2.3 Case Detail & Chat (`CaseDetail.tsx`, `Chat.tsx`)
*   **Case Detail Page:** Full view of a disease report — animal info, farmer info, photo, GPS location on a mini-map, AI prediction details, and current status.
*   **In-App Chat:** Real-time 1-on-1 messaging between the farmer and the assigned vet, linked to a specific disease report.
*   Messages stored in `conversations` and `messages` tables with Realtime subscriptions for instant delivery.

#### 2.4 Inventory Management (`VetInventory.tsx`)
*   Full CRUD for medicines and vaccines: Item Name, Category (Medicine/Vaccine/Equipment), Quantity, Unit (vials/tablets/kg), Expiry Date.
*   **Expiry Tracking:** Visual warnings for items nearing expiry.

#### 2.5 Record Vaccinations (`RecordVaccination.tsx`)
*   Vets can record a vaccination administered to any animal in the system.
*   Inputs: Search for the animal by ID, select vaccine (FMD, HS, BQ, PPR, Brucellosis, etc.), enter date, and auto-calculate next due date.
*   **Auto-generates a `certificate_id`** and inserts into the `vaccinations` table.

#### 2.6 Epidemiology View (`Epidemiology.tsx`)
*   A mini-heatmap dashboard for vets showing disease report clusters in their operational area.
*   Helps vets prioritize visits based on outbreak risk zones.

#### 2.7 Vet Network (`VetNetwork.tsx`)
*   Collaborative discussion board for vets to discuss complex cases, share treatment protocols, and seek peer consultation.

---

### Module 3: 🏢 Government Admin Portal

#### 3.1 Admin Dashboard (`AdminDashboard.tsx`)
*   **Command Center View:** Platform-wide statistics — total registered animals, total reports, active outbreaks, vaccination coverage.
*   **Live Outbreak Map:** A `react-leaflet` `MapContainer` with `Circle` markers showing active outbreak zones. Each circle's color/size represents risk level.
*   **Realtime Subscription:** The dashboard subscribes to the `potential_outbreaks` table via Supabase Realtime. New outbreaks appear instantly without page refresh.
*   **Emergency Monitor:** View all active emergency SOS cases across the district.
*   **Animal Registry:** View all registered animals across all farmers in the system.

---

### Module 4: 🌐 Public-Facing Pages

#### 4.1 Landing Page (`LandingPage.tsx`)
*   Marketing page with: Hero section, "How It Works" flow, Feature highlights, Language toggle (EN/HI/MR), Login CTA.
*   Auto-redirects logged-in users to their respective dashboards based on role.

#### 4.2 Login & Authentication (`Login.tsx`)
*   Supabase Auth with Email/Password. Support for Demo Mode (bypasses auth for testing).

#### 4.3 Role Selection (`RoleSelection.tsx`)
*   Post-signup, users select their role (Farmer / Vet / Admin). Role is stored in the `profiles` table.

#### 4.4 Certificate Verification (`VerifyCertificate.tsx`)
*   Public URL accessible without login. Verifies vaccination certificates by scanning the QR code or entering the certificate ID.

#### 4.5 Legal Page (`LegalPage.tsx`)
*   Privacy Policy and Terms of Service.

---

## 🏗️ 5. System Architecture & Design

### High-Level Architecture Diagram

```mermaid
graph TD
    subgraph Client ["🖥️ Client Layer (React 18 + Vite PWA)"]
        LP["Landing Page"]
        FD["Farmer Dashboard"]
        VP["Vet Portal"]
        AD["Admin Dashboard"]
        SC["Symptom Checker"]
        VL["Vet Locator Map"]
        RF["Report Form"]
        AP["Animal Passport"]
        SOS["Emergency SOS"]
        Chat["In-App Chat"]
    end

    subgraph Supabase ["☁️ Supabase BaaS Layer"]
        Auth["🔑 Auth (JWT + RLS)"]
        PG[("🗄️ PostgreSQL 15<br/>+ PostGIS")]
        Storage["📦 Storage Buckets<br/>(Photos, Certificates)"]
        RT["⚡ Realtime<br/>(WebSockets)"]
        
        subgraph Functions ["⚙️ Database Functions (PL/pgSQL)"]
            F1["check_outbreak_threshold()"]
            F2["get_nearest_available_vets()"]
            F3["generate_animal_passport_id()"]
        end

        subgraph Triggers ["🔔 Postgres Triggers"]
            T1["ON INSERT → animals<br/>Auto-generate passport ID"]
        end
    end

    subgraph AI ["🧠 AI Layer"]
        Groq["Groq API<br/>(qwen3.8-27b)"]
        OR["OpenRouter API<br/>(Fallback)"]
    end

    subgraph Geo ["🗺️ Geospatial Services"]
        OSM["OpenStreetMap Tiles"]
        Nominatim["Nominatim<br/>(Reverse Geocoding)"]
    end

    subgraph Translation ["🌐 Translation"]
        i18n["i18next<br/>(EN, HI, MR)"]
        MyMemory["MyMemory API<br/>(Dynamic Translation)"]
    end

    Client --> Auth
    Client --> PG
    Client --> Storage
    Client --> RT

    SC --> Groq
    Groq -.->|Fallback| OR

    VL --> OSM
    RF --> Nominatim
    SOS --> F2

    PG --> Functions
    PG --> Triggers

    RT -->|Live Push| VP
    RT -->|Live Push| AD
    RT -->|Live Push| FD
```

### Architectural Principles

| Principle | How We Achieve It |
|---|---|
| **Serverless** | No custom backend server. Supabase handles Auth, DB, Storage, and Realtime. AI calls go directly from the client to Groq/OpenRouter APIs. |
| **Event-Driven** | Postgres Triggers fire on data changes (e.g., new animal → auto-generate passport ID). Supabase Realtime pushes changes to subscribed clients via WebSockets. |
| **Offline-First** | `vite-plugin-pwa` caches static assets and critical data (vet directory) via Service Workers. |
| **Security-by-Default** | Row Level Security (RLS) policies on every table ensure data isolation per role. No API keys are exposed to the client. |
| **Geospatially Aware** | Haversine formula implemented both in Postgres functions (server-side) and in TypeScript (client-side fallback) for distance calculations. |

---

## 🔄 6. How It Works (End-to-End Flows)

### Flow 1: Farmer Diagnoses a Disease

```mermaid
flowchart LR
    A["🧑‍🌾 Farmer opens app"] --> B["Selects Animal Type<br/>(Cow, Buffalo...)"]
    B --> C["Selects Symptoms<br/>(Icons: Fever, Blisters...)"]
    C --> D["Sends to AI API<br/>(Groq / OpenRouter)"]
    D --> E["AI Returns JSON:<br/>Disease, Urgency, First-Aid"]
    E --> F{"Farmer decides"}
    F -->|Find Vet| G["Opens Vet Locator Map"]
    F -->|Report| H["Opens Report Form<br/>(Pre-filled)"]
```

### Flow 2: Disease Report → Vet Assignment → Outbreak Check

```mermaid
sequenceDiagram
    actor Farmer
    participant App as React App
    participant DB as PostgreSQL
    participant RT as Supabase Realtime
    actor Vet
    actor Admin

    Farmer->>App: Fills Report Form + Photo + GPS
    App->>DB: INSERT INTO disease_reports
    App->>DB: Reverse Geocode (Nominatim) → village, district
    
    Note over DB: Trigger: check_outbreak_threshold()
    DB->>DB: Haversine: Count same-disease reports<br/>within 5km & last 48 hours
    
    alt Count >= 3
        DB->>DB: INSERT INTO potential_outbreaks<br/>(risk_level = HIGH)
        DB->>RT: Broadcast outbreak alert
        RT-->>Admin: 🔴 Heatmap updates to RED
        RT-->>Vet: ⚠️ Outbreak notification
    end

    RT-->>Vet: 📩 New case notification
    Vet->>App: Opens case, reviews details
    Vet->>App: Starts Chat with Farmer
    App->>DB: INSERT INTO messages
    DB->>RT: Push message
    RT-->>Farmer: 💬 New message from Vet
    
    Vet->>App: Updates status → "Closed"
    App->>DB: UPDATE disease_reports SET status = 'closed'
```

### Flow 3: Emergency SOS System

```mermaid
sequenceDiagram
    actor Farmer
    participant App as React App
    participant DB as PostgreSQL
    participant RT as Realtime
    actor Vet

    Farmer->>App: Taps 🚨 SOS Button
    App->>App: Auto-detect GPS + Reverse Geocode
    Farmer->>App: Selects animal & reason
    App->>DB: INSERT INTO emergency_cases<br/>(status = SEARCHING_VET)
    App->>DB: RPC: get_nearest_available_vets()<br/>(Haversine within 50km)
    
    DB->>RT: Broadcast new emergency
    RT-->>Vet: 🚨 Emergency Popup appears!
    
    Note over App: 30-second countdown timer starts
    
    alt Vet Accepts
        Vet->>App: Clicks "Accept"
        App->>DB: UPDATE emergency_cases SET<br/>status=ACCEPTED, assigned_vet_id=vet.id
        DB->>RT: Status update broadcast
        RT-->>Farmer: ✅ "Vet is on the way!"
        
        Vet->>App: Updates: ON_THE_WAY → ARRIVED → RESOLVED
        App->>DB: Records treatment_provided, follow_up_required
    else Timer Expires
        App->>DB: UPDATE status = 'EXPIRED'
        RT-->>Farmer: ⏰ "No vet available. Try calling directly."
    end
```

### Flow 4: Vaccination & Certificate

```mermaid
flowchart LR
    A["🩺 Vet records vaccination"] --> B["Selects Animal by ID"]
    B --> C["Enters: Vaccine, Date, Clinic"]
    C --> D["Auto-generates certificate_id"]
    D --> E["INSERT INTO vaccinations"]
    E --> F["Farmer sees record<br/>in Vaccination List"]
    F --> G["Downloads PDF Certificate<br/>(with QR Code)"]
    G --> H["Anyone scans QR →<br/>Public verification page"]
```

---

## 🧠 7. Algorithms & Core Logic

### Algorithm 1: AI Disease Prediction (Multi-Layer Fallback)

```
INPUT: species (string), symptoms (string[])
OUTPUT: { disease, match%, urgency, first_aid_steps[] }

STEP 1: Construct prompt →
   "You are a veterinary AI assistant. A farmer has reported 
    the following symptoms in their {species}: {symptoms}.
    Analyze and return JSON: {disease, match, urgency, desc, steps[]}"

STEP 2: Try Groq API (qwen3.8-27b model)
   ├── IF response OK → parse JSON → return result
   └── IF error/timeout (30s) → STEP 3

STEP 3: Try OpenRouter API (fallback)
   ├── IF response OK → parse JSON → return result
   └── IF error → STEP 4

STEP 4: Return hardcoded fallback response
   └── "Please consult a veterinarian immediately"
```

### Algorithm 2: Outbreak Detection (Spatiotemporal Clustering)

This runs as a Postgres function `check_outbreak_threshold()`:

```
INPUT: disease_name, latitude, longitude, radius_km (default 5), hours_window (default 48)
OUTPUT: { total_reports, latest_report_time }

STEP 1: Query disease_reports WHERE:
   - disease_name matches
   - created_at >= NOW() - hours_window
   - latitude & longitude are NOT NULL

STEP 2: For each report, calculate Haversine distance:
   distance = 6371 × acos(
     cos(rad(input_lat)) × cos(rad(report_lat)) ×
     cos(rad(report_lng) - rad(input_lng)) +
     sin(rad(input_lat)) × sin(rad(report_lat))
   )
   
STEP 3: Filter WHERE distance <= radius_km

STEP 4: Return COUNT and MAX(created_at)

STEP 5 (Client-side): IF count >= 3:
   INSERT INTO potential_outbreaks (
     disease, center_lat, center_lng, report_count,
     risk_level = CASE
       WHEN count >= 7 THEN 'HIGH'
       WHEN count >= 5 THEN 'ELEVATED'
       ELSE 'WATCH'
     END
   )
```

### Algorithm 3: Nearest Vet Search (Haversine Formula)

Implemented as a Postgres function `get_nearest_available_vets()`:

```sql
-- Haversine formula for distance in kilometers
distance_km = 6371 * acos(
    cos(radians(farmer_lat)) 
    * cos(radians(vet_lat)) 
    * cos(radians(vet_lng) - radians(farmer_lng)) 
    + sin(radians(farmer_lat)) 
    * sin(radians(vet_lat))
)

-- Query: Find 5 nearest vets
SELECT vet_id, full_name, phone, distance_km
FROM profiles
WHERE role IN ('veterinarian', 'vet')
  AND location IS NOT NULL
ORDER BY distance_km ASC
LIMIT 5;
```

**Client-Side Fallback** (`emergencyUtils.ts`): If the Postgres RPC is unavailable, the same Haversine formula is implemented in TypeScript for client-side distance calculation.

### Algorithm 4: Auto-Generate Animal Passport ID (Postgres Trigger)

```
TRIGGER: BEFORE INSERT ON animals

STEP 1: Extract species code → UPPER(first 3 chars)
   e.g., "cow" → "COW", "buffalo" → "BUF"

STEP 2: Get next value from sequence `animal_id_seq`

STEP 3: Generate animal_id = "PR-{species_code}-{seq}"
   e.g., "PR-COW-1024"

STEP 4: Generate passport_id = "PASS-{animal_id}"
   e.g., "PASS-PR-COW-1024"
```

### Algorithm 5: Dynamic Translation (with Caching)

```
INPUT: text (string), targetLang, sourceLang (default 'en')
OUTPUT: translated string

STEP 1: Check sessionStorage cache
   KEY = "mymemory_trans_{source}_{target}_{text}"
   IF cached → return immediately

STEP 2: Call MyMemory Translation API
   URL: api.mymemory.translated.net/get?q={text}&langpair={src}|{tgt}

STEP 3: Store result in sessionStorage (avoid hitting rate limits)

STEP 4: Return translated text (or original on error)
```

---

## 🗄️ 8. Complete Database Design

### Entity-Relationship Diagram

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "extends"
    PROFILES ||--o{ ANIMALS : "owns (farmer)"
    PROFILES ||--o{ DISEASE_REPORTS : "submits (farmer)"
    PROFILES ||--o{ DISEASE_REPORTS : "assigned to (vet)"
    PROFILES ||--o{ VET_INVENTORY : "manages (vet)"
    PROFILES ||--o{ NOTIFICATIONS : "receives"
    PROFILES ||--o{ EMERGENCY_CASES : "triggers (farmer)"
    PROFILES ||--o{ EMERGENCY_CASES : "responds (vet)"
    
    ANIMALS ||--o{ DISEASE_REPORTS : "featured in"
    ANIMALS ||--o{ VACCINATIONS : "receives"

    DISEASE_REPORTS ||--o| CONVERSATIONS : "initiates"
    CONVERSATIONS ||--o{ MESSAGES : "contains"

    PROFILES {
        uuid id PK "= auth.users.id"
        text role "farmer | vet | admin"
        text full_name
        text phone
        text preferred_language "en | hi | mr"
        text district
        text location "lat,lng string"
        float latitude
        float longitude
        text license_number "vet only"
        text specialization "vet only"
        int experience_years "vet only"
        text clinic_name "vet only"
        text vet_registration_no "vet only"
        text vet_degree "vet only"
        bool is_available "vet only"
        timestamptz created_at
    }

    ANIMALS {
        uuid id PK
        uuid owner_id FK "→ profiles.id"
        text animal_id UK "PR-COW-1024 (auto)"
        text passport_id UK "PASS-PR-COW-1024 (auto)"
        text tag_name
        text species "cow | buffalo | goat | sheep | poultry"
        text breed
        int age_months
        text sex
        text color
        text photo "Storage URL"
        text passport_status "ACTIVE | INACTIVE"
        timestamptz created_at
    }

    DISEASE_REPORTS {
        uuid id PK
        uuid farmer_id FK "→ profiles.id"
        uuid animal_id FK "→ animals.id"
        uuid assigned_vet_id FK "→ profiles.id"
        text title
        text disease_name
        text[] symptoms "array"
        text description
        text severity
        text image_url "Storage URL"
        text location
        text district
        text state
        float latitude
        float longitude
        text status "open | closed"
        timestamptz created_at
        timestamptz updated_at
    }

    EMERGENCY_CASES {
        uuid id PK
        text emergency_id UK "SOS-2026-XXXXX"
        uuid farmer_id FK
        uuid assigned_vet_id FK
        text animal_type
        text emergency_reason
        text description
        float latitude
        float longitude
        text village
        text district
        text priority "CRITICAL | URGENT"
        text status "SEARCHING_VET → ACCEPTED → ON_THE_WAY → ARRIVED → RESOLVED"
        timestamptz created_at
        timestamptz accepted_at
        timestamptz arrived_at
        timestamptz resolved_at
        text treatment_provided
        bool follow_up_required
        date next_visit_date
    }

    VACCINATIONS {
        uuid id PK
        uuid animal_id FK
        uuid farmer_id FK
        uuid vet_id FK
        text vaccine_name "FMD | HS | BQ | PPR..."
        text disease
        date vaccination_date
        date next_due_date
        text status "COMPLETED"
        text vet_name
        text clinic_name
        text certificate_id UK "for QR verification"
        timestamptz created_at
    }

    VET_INVENTORY {
        uuid id PK
        uuid vet_id FK "→ auth.users.id"
        text item_name
        text category "medicine | vaccine | equipment"
        int quantity
        text unit "vials | tablets | kg"
        date expiry_date
        timestamptz created_at
    }

    POTENTIAL_OUTBREAKS {
        uuid id PK
        text disease
        float center_latitude
        float center_longitude
        float radius_km "default 5"
        int report_count
        text risk_level "WATCH | ELEVATED | HIGH"
        text status "ACTIVE | CONTAINED | CLOSED"
        text district
        timestamptz created_at
    }

    CONVERSATIONS {
        uuid id PK
        uuid report_id FK "→ disease_reports.id"
        uuid farmer_id FK
        uuid vet_id FK
        timestamptz created_at
    }

    MESSAGES {
        uuid id PK
        uuid conversation_id FK
        uuid sender_id FK
        text message
        text attachment_url
        bool is_read
        timestamptz created_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid recipient_id FK
        uuid sender_id FK
        text type
        text title
        text message
        text reference_type
        uuid reference_id
        bool is_read
        timestamptz created_at
    }
```

### All Database Schema Files

| File | Purpose |
|---|---|
| `database_schema_v5.sql` | Core tables (profiles extensions, disease_reports, notifications, conversations, messages, vet_inventory) + RLS policies + Realtime setup |
| `database_schema_emergency.sql` | Emergency SOS system (emergency_cases table, `get_nearest_available_vets()` Haversine function, RLS, Realtime) |
| `database_schema_outbreaks.sql` | Outbreak detection (potential_outbreaks table, `check_outbreak_threshold()` Haversine spatial query function, RLS, Realtime) |
| `database_schema_passport.sql` | Animal Digital Passport (animal_id/passport_id columns, `generate_animal_passport_id()` trigger function, sequence) |
| `database_schema_vaccinations.sql` | Vaccination records (vaccinations table, certificate_id, RLS with public read for verification, Realtime) |
| `insert_demo_animals.sql` | Seed script: demo animal data |
| `seed_vet_inventory.sql` | Seed script: demo vet inventory data |

---

## 🔒 9. Security Architecture (Row Level Security)

Every table has RLS enabled. The Supabase JS SDK communicates directly with PostgreSQL, and security is enforced **inside the database** — not in application code.

| Table | Farmer | Vet | Admin |
|---|---|---|---|
| `profiles` | Read/Update own row only | Read own + farmer rows on assigned reports | Full read/write |
| `animals` | CRUD own animals | Read (for assigned reports) | Full read |
| `disease_reports` | Insert own, Read own | Read all (assigned & unassigned), Update status | Full read/write |
| `vaccinations` | Read own animals' records | Insert, Update, Read all | Full read |
| `vet_inventory` | No access | Full CRUD on own inventory | No access |
| `conversations` | Read/Write if participant | Read/Write if participant | No access |
| `messages` | Read/Write in own conversations | Read/Write in own conversations | No access |
| `notifications` | Read own, Insert any | Read own, Insert any | Read own, Insert any |
| `emergency_cases` | Insert own, Update own | Update assigned/unassigned | Update any |
| `potential_outbreaks` | Read all (for alert banners) | Read all, Insert, Update | Full access |

---

## ⚡ 10. Real-Time System (Supabase Realtime)

The following tables have Realtime enabled via PostgreSQL logical replication:

| Table | Subscribed By | Event | Action |
|---|---|---|---|
| `disease_reports` | Vet Portal, Admin Dashboard | `INSERT`, `UPDATE` | New case notifications, status updates |
| `notifications` | All users | `INSERT` | Push notifications (bell icon badge) |
| `conversations` | Chat participants | `INSERT` | New conversation created |
| `messages` | Chat participants | `INSERT` | Instant message delivery |
| `emergency_cases` | Farmer Dashboard, Vet Portal | `INSERT`, `UPDATE` | SOS alerts, status lifecycle updates |
| `potential_outbreaks` | Admin Dashboard, Vet Portal | `INSERT`, `UPDATE` | Heatmap live updates |
| `vaccinations` | Farmer Dashboard | `INSERT` | New vaccination recorded |

---

## 🔌 11. Services & Integrations

| Service | Purpose | How It's Used |
|---|---|---|
| **Supabase Auth** | Authentication & Authorization | Email/Password signup, JWT tokens, session management |
| **Supabase PostgreSQL** | Primary Database | All application data, RLS policies, PL/pgSQL functions, triggers |
| **Supabase Storage** | File Storage | Disease report photos, animal photos in `disease-photos` bucket |
| **Supabase Realtime** | WebSocket Push | Live updates for chat, notifications, emergencies, outbreaks |
| **Groq API** | Primary AI Engine | Disease prediction using `qwen3.8-27b` model |
| **OpenRouter API** | Fallback AI Engine | Backup if Groq is unavailable |
| **OpenStreetMap** | Map Tiles | Base map layer for Vet Locator and Admin Heatmap |
| **Nominatim** | Reverse Geocoding | Convert GPS coordinates to village/district names |
| **MyMemory API** | Dynamic Translation | Translate dynamic text (disease names, descriptions) to Hindi/Marathi |
| **i18next** | Static Translation | All UI strings in EN/HI/MR via JSON files |
| **Web Speech API** | Text-to-Speech | Read out disease results and first-aid in local language |
| **Web Audio API** | Emergency Sound | Play SOS alert beep for vets |

---

## 🛠️ 12. Complete Tech Stack

### Frontend

| Technology | Version | Purpose |
|---|---|---|
| React | 19.x | UI Framework |
| Vite | 8.x | Build tool & dev server |
| TypeScript | 6.x | Type safety |
| Tailwind CSS | 3.x | Utility-first styling |
| React Router DOM | 7.x | Client-side routing |
| Leaflet / React-Leaflet | 1.9 / 5.0 | Interactive maps |
| Recharts | 3.x | Data visualization charts |
| i18next / react-i18next | 26.x / 17.x | Internationalization |
| Lucide React | 1.x | Icon library |
| react-qr-code | 2.x | QR code generation |
| jsPDF | 4.x | PDF certificate generation |
| html2canvas | 1.x | HTML to canvas (for PDF) |
| vite-plugin-pwa | 1.x | Progressive Web App + Service Worker |
| clsx / tailwind-merge | - | Conditional class utilities |

### Backend

| Technology | Purpose |
|---|---|
| Supabase (PostgreSQL 15) | Database + Auth + Storage + Realtime |
| PL/pgSQL Functions | Server-side Haversine, outbreak detection, passport ID generation |
| Postgres Triggers | Auto-generate animal IDs on insert |
| Row Level Security (RLS) | Per-table, per-role access control |
| Supabase Realtime | WebSocket push for 6+ tables |

### AI / ML

| Technology | Purpose |
|---|---|
| Groq API (qwen3.8-27b) | Primary disease prediction engine |
| OpenRouter API | Fallback AI provider |
| Structured JSON Prompting | Ensures parseable, consistent AI output |

### DevOps

| Technology | Purpose |
|---|---|
| Vercel / Netlify | Frontend hosting |
| Supabase Cloud | Backend hosting (free tier) |
| GitHub | Version control |
| oxlint | Code linting |

---

## 📁 13. Project Structure

```
SIH ROUND 2/
├── frontend/
│   ├── public/                        # Static assets (logo, icons)
│   ├── src/
│   │   ├── components/
│   │   │   ├── emergency/
│   │   │   │   ├── EmergencySOSModal.tsx    # SOS trigger modal
│   │   │   │   └── VetEmergencyPopup.tsx    # Vet-side emergency alert
│   │   │   ├── ui/
│   │   │   │   ├── Card.tsx                 # Reusable card component
│   │   │   │   ├── Badge.tsx                # Status/urgency badges
│   │   │   │   └── Button.tsx               # Styled buttons
│   │   │   ├── Chat.tsx                     # In-app chat widget
│   │   │   ├── DynamicText.tsx              # Dynamic translation wrapper
│   │   │   ├── Footer.tsx                   # App footer
│   │   │   ├── Header.tsx                   # Nav header + language toggle
│   │   │   └── VaccinationCertificateModal.tsx  # PDF certificate generator
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.tsx                  # Auth context + role management
│   │   │   ├── useDynamicTranslation.ts     # Hook for MyMemory API translation
│   │   │   └── useEmergencyRealtime.ts      # Realtime subscription for emergencies
│   │   │
│   │   ├── i18n/
│   │   │   └── config.ts                   # i18next config (EN, HI, MR translations)
│   │   │
│   │   ├── lib/
│   │   │   ├── supabaseClient.ts            # Supabase client initialization
│   │   │   ├── emergencyUtils.ts            # Haversine, SOS ID generator, audio
│   │   │   └── translate.ts                 # MyMemory Translation API + caching
│   │   │
│   │   ├── pages/
│   │   │   ├── AdminDashboard.tsx           # Govt admin command center
│   │   │   ├── AnimalPassport.tsx           # Digital animal passport (public)
│   │   │   ├── AnimalProfile.tsx            # Individual animal detail page
│   │   │   ├── CaseDetail.tsx               # Disease report detail + chat
│   │   │   ├── DiseaseResult.tsx            # AI prediction result card
│   │   │   ├── Epidemiology.tsx             # Vet epidemiology heatmap
│   │   │   ├── FarmerDashboard.tsx          # Main farmer portal (880 lines)
│   │   │   ├── FarmerNetwork.tsx            # Farmer community
│   │   │   ├── LandingPage.tsx              # Public marketing page
│   │   │   ├── LegalPage.tsx                # Privacy & Terms
│   │   │   ├── Login.tsx                    # Authentication page
│   │   │   ├── MyProfile.tsx                # User profile management
│   │   │   ├── RecordVaccination.tsx         # Vet: record a vaccination
│   │   │   ├── ReportForm.tsx               # Disease report submission
│   │   │   ├── RoleSelection.tsx            # Post-signup role picker
│   │   │   ├── SymptomChecker.tsx           # AI symptom analysis tool
│   │   │   ├── VaccinationList.tsx          # Farmer vaccination records
│   │   │   ├── VerifyCertificate.tsx        # Public certificate verification
│   │   │   ├── VetInventory.tsx             # Vet medicine/vaccine stock
│   │   │   ├── VetLocator.tsx               # Map-based vet finder
│   │   │   ├── VetNetwork.tsx               # Vet collaboration board
│   │   │   └── VetPortal.tsx                # Vet case management portal
│   │   │
│   │   ├── App.tsx                          # Route definitions + ProtectedRoute
│   │   ├── App.css                          # Global styles
│   │   ├── index.css                        # Tailwind directives
│   │   └── main.tsx                         # React entry point + AuthProvider
│   │
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── database_schema_v5.sql                   # Core schema (reports, chat, inventory, RLS)
├── database_schema_emergency.sql            # SOS system schema + nearest vet function
├── database_schema_outbreaks.sql            # Outbreak detection schema + threshold function
├── database_schema_passport.sql             # Animal passport ID auto-generation
├── database_schema_vaccinations.sql         # Vaccination records + public verification
├── insert_demo_animals.sql                  # Demo seed data: animals
├── seed_vet_inventory.sql                   # Demo seed data: vet inventory
├── fix_chat_rls.sql                         # RLS fix patch for chat tables
├── Pashu_Rakshak_PRD.md                     # Full Product Requirements Document
└── README.md                               # ← You are here
```

---

## 💻 14. Setup & Installation Guide

### Prerequisites

*   **Node.js** v18 or higher
*   A **Supabase** Account (Free tier works)
*   **Groq API Key** (free at console.groq.com) OR **OpenRouter API Key**

### Step 1: Clone the Repository

```bash
git clone https://github.com/ayushkrsingh001/SIH2026-2.git
cd "SIH ROUND 2"
```

### Step 2: Database Initialization

1.  Create a new project on [supabase.com](https://supabase.com).
2.  Go to the **SQL Editor** in your Supabase dashboard.
3.  Run the following SQL files **in order**:
    ```
    1. database_schema_v5.sql          → Core tables + RLS + Realtime
    2. database_schema_emergency.sql   → Emergency SOS system
    3. database_schema_outbreaks.sql   → Outbreak detection
    4. database_schema_passport.sql    → Animal passport auto-IDs
    5. database_schema_vaccinations.sql → Vaccination certificates
    6. fix_chat_rls.sql                → Chat RLS fixes
    ```
4.  *(Optional)* Run seed scripts for demo data:
    ```
    7. insert_demo_animals.sql
    8. seed_vet_inventory.sql
    ```
5.  Go to **Storage** → Create a bucket named `disease-photos` (set to **Public**).

### Step 3: Frontend Setup

```bash
cd frontend
npm install
```

### Step 4: Environment Variables

Create a `.env` file in the `frontend/` directory:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GROQ_API_KEY=your_groq_api_key
VITE_OPENROUTER_API_KEY=your_openrouter_api_key  # optional fallback
```

### Step 5: Run the Development Server

```bash
npm run dev
```

The app will be running at **`http://localhost:5173`**.

### Step 6: Build for Production

```bash
npm run build
npm run preview   # Preview the production build locally
```

---

## 📋 15. Non-Functional Requirements

| Category | Requirement |
|---|---|
| **Performance** | AI prediction (Groq) responds in < 3 seconds. Local UI interactions < 100ms. |
| **Offline** | Core symptom checker + cached vet directory work with zero connectivity (PWA + Service Worker). |
| **Security** | All writes gated by Supabase RLS. AI API keys stored in `.env`, never shipped to production client bundles. |
| **Accessibility** | Icon-first UI for low-literacy users. Large tap targets (44px min). High-contrast urgency color coding. Text-to-Speech support. |
| **Scalability** | Schema is state-agnostic (`district` is a plain text column). Haversine queries scale to national volume without schema redesign. |
| **Privacy** | Farmer GPS location captured only with explicit browser consent prompt. Photos stored in scoped Storage paths. |
| **Localization** | Full UI translation in English, Hindi, and Marathi. Dynamic content translated via MyMemory API with sessionStorage caching. |

---

## 🔮 16. Future Scope & Roadmap

| Phase | Feature | Description |
|---|---|---|
| **Phase 1** | 📱 Native Mobile App | Compile the React PWA into native apps via Capacitor/React Native for Google Play Store distribution. |
| **Phase 2** | 🎤 Voice Input | Allow farmers to describe symptoms by speaking in their local dialect. Use Whisper API for speech-to-text. |
| **Phase 3** | 📸 Image-Based AI Diagnosis | Use a vision model (Gemini Vision / GPT-4o) to analyze photos of sick animals and predict diseases from images directly. |
| **Phase 4** | 🌡️ IoT Integration | Connect smart collars and body-temperature sensors to automatically monitor animal health and trigger alerts before visible symptoms appear. |
| **Phase 5** | 🏛️ Government Scheme Integration | Direct links to apply for livestock insurance, compensation, and government subsidies through the farmer portal. |
| **Phase 6** | 📊 Advanced Analytics | ML-based trend prediction: forecast disease spread based on historical data, weather patterns, and seasonal cycles. |
| **Phase 7** | 🌍 Multi-State Expansion | Onboard additional states beyond Maharashtra. Add more regional languages (Tamil, Telugu, Kannada, Bengali). Integrate with ICAR/NDDB national databases. |
| **Phase 8** | 💊 Medicine Delivery | Enable farmers to order medicines directly from nearby vet clinics through the app with delivery tracking. |

---

<p align="center">
  <b>Built with ❤️ for the farmers of India</b><br/>
  Smart India Hackathon 2026 — Problem Statement SIH26128<br/>
  Government of Maharashtra · Agriculture, FoodTech & Rural Development
</p>
