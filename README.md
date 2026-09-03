# 🐄 Pashu Rakshak (पशु रक्षक)
> **Comprehensive Systems for Early Detection, Prevention & Management of Livestock Diseases**

![Hackathon](https://img.shields.io/badge/Hackathon-Smart_India_Hackathon_2026-orange)
![Problem Statement](https://img.shields.io/badge/Problem_Statement-SIH26128-blue)
![Organization](https://img.shields.io/badge/Organization-Government_of_Maharashtra-green)
![Status](https://img.shields.io/badge/Status-Implementation_Ready-brightgreen)
![Version](https://img.shields.io/badge/Version-1.0.0-blue)

---

## 📖 1. Executive Summary & Problem Statement

**Problem Statement ID:** SIH26128
**Theme:** Agriculture, FoodTech & Rural Development
**Organization:** Government of Maharashtra

Livestock is a critical component of the rural economy, but late detection of diseases often leads to severe financial losses for farmers and outbreaks across regions. **Pashu Rakshak** solves this by establishing a real-time, digital, and AI-powered surveillance ecosystem. 

It empowers low-literacy farmers to identify diseases instantly using an AI symptom checker, find nearby vets, and report cases. It enables veterinarians to manage cases efficiently, and gives government administrators a "God's eye view" of potential outbreaks through live heatmaps.

---

## 🏗️ 2. System Design & Deep Architecture

The platform utilizes a **Serverless, Event-Driven Architecture**. By offloading infrastructure management to **Supabase** (Backend-as-a-Service), the application achieves high scalability, minimal latency, and real-time syncing.

### System Architecture Diagram
```mermaid
architecture-beta
    group frontend(internet)[Frontend Layer - React/Vite PWA]
    
    service farmer(user)[Farmer App] in frontend
    service vet(user)[Vet Portal] in frontend
    service admin(user)[Admin Dashboard] in frontend
    
    group backend(server)[Backend Layer - Supabase]
    service auth(key)[Auth API] in backend
    service edge(server)[Edge Functions] in backend
    service db(database)[PostgreSQL + PostGIS] in backend
    service storage(disk)[Storage Buckets] in backend
    service realtime(server)[Realtime WebSockets] in backend

    group external(internet)[External APIs]
    service gemini(server)[Google Gemini AI] in external
    service maps(server)[OSM Tiles] in external

    farmer:B --> T:auth
    vet:B --> T:auth
    admin:B --> T:auth

    farmer:R --> L:edge
    edge:R --> L:gemini
    
    farmer:B --> T:db
    vet:B --> T:db
    admin:B --> T:db
    
    db:R --> L:realtime
    realtime:T --> B:admin
    realtime:T --> B:vet

    farmer:B --> T:storage
```

### Layer-by-Layer Breakdown
1. **Presentation Layer (Frontend):** 
   - **React 18 & Vite:** Ensures rapid rendering and offline-first capabilities via Service Workers (PWA).
   - **Tailwind CSS:** Responsive and accessible UI components designed for low-end mobile devices.
   - **Leaflet.js:** Handles complex geospatial map rendering on the client side.
2. **Compute & API Layer (Edge Functions):**
   - Written in Deno and hosted on Supabase Edge.
   - Handles secure tasks: AI prompt construction for Gemini, sending Push Notifications, and running heavy spatial outbreak algorithms without blocking the main database thread.
3. **Data Layer (PostgreSQL + PostGIS):**
   - The heart of the application. Not just storing data, but using **PostGIS** for executing geospatial mathematics (calculating distances between farmers and vets).
   - Uses **Postgres Triggers** to listen for new disease reports and fire off Webhooks to Edge Functions.

---

## 🔄 3. How It Works (End-to-End User Flow)

The system is highly interconnected. A single action by a farmer triggers a cascade of automated events reaching the vet and the government admin.

### Core Workflow Diagram
```mermaid
sequenceDiagram
    actor Farmer
    participant App as Frontend App
    participant AI as Gemini AI
    participant DB as Supabase DB
    actor Vet as Local Vet
    actor Admin as District Admin

    Farmer->>App: Opens Symptom Checker & Selects Icons
    App->>AI: Sends symptoms for analysis
    AI-->>App: Returns Predicted Disease (e.g., FMD) & First-Aid
    App-->>Farmer: Displays First-Aid & "Find Vet" button
    
    Farmer->>App: Clicks "Report Disease" + Uploads Photo + GPS
    App->>DB: Inserts into `disease_reports`
    
    DB->>DB: PostGIS: Assigns nearest Vet based on GPS
    DB--)Vet: Realtime Push Notification: "New Case Assigned"
    
    DB->>DB: Trigger: Run Outbreak Check Algorithm
    Note right of DB: Checks if 3+ FMD cases exist<br/>within 5km in last 48 hours
    DB--)Admin: Realtime Alert: Updates Heatmap to RED for District
    
    Vet->>App: Opens Case, reviews photo
    Vet->>App: Starts Chat with Farmer
    App->>DB: Inserts Chat Messages
    DB--)Farmer: Realtime Notification: "Vet sent a message"
    
    Vet->>App: Visits Farm & Marks Case "Closed"
    App->>DB: Updates Report Status
```

---

## 🗄️ 4. How the Database Works (Data Architecture)

The database is built on **PostgreSQL 15**. It is highly normalized and relies heavily on Foreign Keys (FK), Triggers, and Row Level Security (RLS).

### Entity-Relationship (ER) Diagram
```mermaid
erDiagram
    PROFILES ||--o{ ANIMALS : owns
    PROFILES ||--o{ DISEASE_REPORTS : "submits (Farmer)"
    PROFILES ||--o{ DISEASE_REPORTS : "assigned to (Vet)"
    PROFILES ||--o{ VET_INVENTORY : manages
    PROFILES ||--o{ NOTIFICATIONS : receives
    
    ANIMALS ||--o{ VACCINATIONS : receives
    ANIMALS ||--o{ DISEASE_REPORTS : features_in

    DISEASE_REPORTS ||--|| CONVERSATIONS : initiates
    CONVERSATIONS ||--o{ MESSAGES : contains

    PROFILES {
        uuid id PK "auth.users ID"
        string role "farmer, vet, admin"
        string full_name
        float latitude "PostGIS Geo-coordinate"
        float longitude "PostGIS Geo-coordinate"
        string vet_clinic_name
    }

    DISEASE_REPORTS {
        uuid id PK
        uuid farmer_id FK
        uuid animal_id FK
        uuid assigned_vet_id FK
        string disease_name
        string image_url
        string status "open, closed"
        timestamp created_at
    }

    CONVERSATIONS {
        uuid id PK
        uuid report_id FK
        uuid farmer_id FK
        uuid vet_id FK
    }

    VET_INVENTORY {
        uuid id PK
        uuid vet_id FK
        string item_name
        int quantity
        date expiry_date
    }
```

### Deep Dive into Database Features

#### 1. Geospatial Mathematics (PostGIS)
We don't rely on the frontend to calculate distances. The database natively understands geography. 
When searching for a vet, the query looks like this:
```sql
-- Finds Vets within 10,000 meters (10km) and orders them by proximity
SELECT id, full_name, clinic_name, phone
FROM profiles
WHERE role = 'vet' 
  AND ST_DWithin(location, ST_SetSRID(ST_MakePoint(farmer_lng, farmer_lat), 4326), 10000)
ORDER BY location <-> ST_SetSRID(ST_MakePoint(farmer_lng, farmer_lat), 4326) ASC;
```

#### 2. Row Level Security (RLS)
The frontend communicates directly with the database via the Supabase JS SDK. Security is handled *inside* the database via policies:
*   **Farmer Policy:** `CREATE POLICY "View own animals" ON animals FOR SELECT USING (auth.uid() = farmer_id);`
*   **Vet Policy:** `CREATE POLICY "View assigned cases" ON disease_reports FOR SELECT USING (auth.uid() = assigned_vet_id);`
*   **Admin Policy:** Admins bypass user-specific checks to view all aggregated data for the dashboard.

#### 3. Realtime WebSockets
Tables like `messages`, `disease_reports`, and `notifications` have Realtime enabled. When a record is inserted, PostgreSQL logical replication pushes the payload to the Supabase Realtime server, which instantly updates the React state on the user's screen without refreshing.

---

## 🧠 5. Detailed Algorithms

### A. Outbreak Detection Algorithm (Spatiotemporal Clustering)
This is the core of the Admin Heatmap. It runs automatically in the background.
1.  **Event:** A new `disease_report` is inserted.
2.  **Filter Time:** Select all reports created in the last `48 hours` where `disease_name = NEW_REPORT.disease_name`.
3.  **Filter Space (Density):** Use `ST_DWithin` to find how many of those reports are within a `5000 meter` (5km) radius of the new report's coordinates.
4.  **Threshold Check:** If the `COUNT() >= 3` (configurable threshold).
5.  **Action:** Generate an `outbreak_alert` record for that specific district. Emit a WebSocket broadcast to all connected Admin dashboards to flash that region RED on the Leaflet map.

### B. AI Fallback Algorithm
If the user selects a combination of symptoms that does not perfectly match the hardcoded rule-engine (Layer 1):
1.  The symptoms array is serialized.
2.  Sent to Gemini 1.5 Flash with a strict System Prompt: *"You are an expert Indian veterinarian. Given these symptoms: [List], output ONLY a JSON object with {disease_name, urgency_level, first_aid_hindi, first_aid_marathi}."*
3.  The frontend parses this JSON and renders the UI accordingly.

---

## 💻 6. Step-by-Step Setup & Installation Guide

### Prerequisites
*   Node.js (v18 or higher)
*   A Supabase Project (Free Tier works)
*   Google Gemini API Key

### Step 1: Clone the Repository
```bash
git clone <repository_url>
cd "SIH ROUND 2"
```

### Step 2: Database Initialization
1. Create a new Supabase project.
2. Go to the **SQL Editor** in your Supabase dashboard.
3. Open the `database_schema_v5.sql` file from the project root.
4. Copy the entire contents, paste it into the SQL Editor, and click **Run**. This will create all tables, insert RLS policies, and set up Realtime triggers.
5. *(Optional)* Run `insert_demo_animals.sql` and `seed_vet_inventory.sql` to populate dummy data for testing.

### Step 3: Frontend Setup
1. Navigate to the frontend directory:
    ```bash
    cd frontend
    ```
2. Install dependencies:
    ```bash
    npm install
    ```

### Step 4: Environment Variables
Create a `.env` file in the `frontend` folder with your credentials:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
VITE_GEMINI_API_KEY=your_gemini_api_key
```

### Step 5: Run the Development Server
```bash
npm run dev
```
The application will be running at `http://localhost:5173`.

---

## 🔮 7. Future Roadmap (Post-Hackathon)
1.  **IoT Integration:** Connecting smart collars to track animal body temperature and activity levels for preemptive alerts before physical symptoms show.
2.  **Voice-to-Text Support:** Allowing farmers to literally *speak* their symptoms in local dialects, bypassing UI buttons entirely.
3.  **Government Scheme Integration:** Direct links to apply for livestock insurance or government subsidies through the farmer portal.
4.  **Native Mobile Apps:** Compiling the React codebase into React Native/Capacitor for publishing on the Google Play Store.

---
*Built with ❤️ for the farmers of India. Smart India Hackathon 2026.*
