# 🐄 Pashu Rakshak (पशु रक्षक)
> **Efficient Systems for Early Detection, Prevention & Management of Livestock Diseases**

![Hackathon](https://img.shields.io/badge/Hackathon-Smart_India_Hackathon_2026-orange)
![Problem Statement](https://img.shields.io/badge/Problem_Statement-SIH26128-blue)
![Organization](https://img.shields.io/badge/Organization-Government_of_Maharashtra-green)
![Status](https://img.shields.io/badge/Status-Implementation_Ready-brightgreen)

## 📖 Overview

**Pashu Rakshak** is a full-stack, multilingual, AI-assisted livestock health platform designed to connect **Farmers**, **Veterinary Officers**, and **Government Administrators** into a real-time disease surveillance and response ecosystem.

The platform empowers low-literacy farmers to self-check livestock symptoms, receive AI-predicted probable diseases with first-aid guidance, locate the nearest veterinary doctors on a map, and file geotagged disease reports. It enables veterinary officers to respond and manage cases effectively, while providing government administrators with a live outbreak heatmap to detect and prevent regional epidemics.

---

## ✨ Key Features

### 👨‍🌾 For Farmers
* **AI Symptom Checker**: Predict diseases in under 60 seconds using a visual, icon-driven interface (supports English, Hindi, Marathi) backed by Google Gemini and a rule engine.
* **Vet Locator Map**: Find the nearest veterinary doctor with directions and contact info using geospatial mapping (offline capable).
* **Disease Reporting**: File geotagged disease reports with photos to get quick vet assistance.
* **Vaccination Reminders**: Get timely Web Push & WhatsApp reminders for your livestock's vaccination schedules.
* **Offline Mode (PWA)**: Core features like symptom checking and vet directory work without an internet connection.

### 🩺 For Veterinary Officers
* **Case Management**: Receive real-time alerts for reported cases and update their status (Visited, Treated, Closed).
* **In-App Chat**: Directly message farmers for follow-ups and additional details.
* **Inventory Management**: Keep track of medicines and vaccine stocks.

### 🏢 For Government Administrators
* **Live Outbreak Heatmap**: A real-time, district-level dashboard that auto-clusters nearby disease reports to flag potential outbreaks.
* **Analytics & Broadcasts**: Monitor disease spread, allocate resources, and push alert broadcasts to farmers in affected zones.

---

## 🏗️ System Architecture

The architecture is modern, serverless, and highly scalable, utilizing **Supabase** as the unified BaaS and **React/Vite** for the frontend.

```mermaid
graph TD
    subgraph Frontend ["Frontend (React + Vite PWA)"]
        UI["UI/UX Designed in Google Stitch"]
        Leaflet["Leaflet.js + Maps"]
        i18n["Multilingual Support"]
        PWA["Service Worker / Offline"]
    end

    subgraph Backend ["Supabase (Backend as a Service)"]
        Auth["Supabase Auth"]
        DB[("(Postgres + PostGIS + RLS)")]
        Storage["Supabase Storage"]
        Realtime["Supabase Realtime"]
        
        subgraph EdgeFunctions ["Edge Functions (Deno)"]
            EF1["predict-disease"]
            EF2["nearby-vets"]
            EF3["detect-outbreak"]
            EF4["send-vaccination-push"]
        end
    end

    subgraph External ["External APIs"]
        Gemini["Google Gemini 1.5 Flash API"]
    end

    UI --> Auth
    UI --> DB
    UI --> Storage
    UI --> Realtime
    UI --> EdgeFunctions

    EF1 --> Gemini
    DB --> EF3
```

### Component Details
* **Frontend Layer**: Built with React 18, Vite, and Tailwind CSS. The design language is generated via **Google Stitch** and manually adapted. It operates as a Progressive Web App (PWA) with offline capabilities.
* **Database & Geospatial**: Uses PostgreSQL with the **PostGIS** extension for handling real-time geospatial queries (e.g., finding vets within 5km of a farmer's geolocation). 
* **Security**: Enforced at the database level using **Row Level Security (RLS)**, ensuring data isolation between Farmers, Vets, and Admins.
* **AI Layer**: Edge Functions run a Layer-1 local decision tree for symptom prediction and fallback to **Google Gemini 1.5 Flash** for complex or ambiguous natural language inputs.

---

## 🔄 User Flow

1. **Farmer Reports an Issue:**
   * Farmer opens the app and selects their animal (e.g., Cow, Buffalo).
   * Taps on visual symptom icons or uses voice/text in Marathi/Hindi.
   * *Edge Function* predicts the disease and provides immediate first-aid steps.
2. **Getting Help:**
   * The app shows a map with the 3 nearest veterinary officers.
   * Farmer submits a disease report with a photo and GPS location.
3. **Veterinarian Response:**
   * Assigned vet gets a real-time notification.
   * Vet reviews the case, chats with the farmer if needed, and schedules a visit.
4. **Outbreak Detection (Admin):**
   * If ≥3 similar cases are reported within a 5km radius, the `detect-outbreak` trigger flags it.
   * The Admin Heatmap dashboard flashes red for the affected district, allowing admins to mobilize resources and broadcast alerts.

---

## 🗄️ Database Schema Overview

The database is robustly designed to link all entities securely. Key tables include:

* `profiles`: Extends `auth.users` with roles (`farmer`, `vet`, `admin`), specialization, license number, etc.
* `animals`: Livestock registered by farmers.
* `diseases`: Knowledge base containing symptoms, urgency, and multilingual descriptions.
* `vets`: Geospatially indexed table of veterinary officers and clinics.
* `disease_reports`: The core transactional table where farmers log cases.
* `outbreak_alerts`: Auto-generated clusters based on proximity and time.
* `vaccinations`: Scheduling and tracking for FMD, HS, BQ, etc.
* `conversations` & `messages`: Facilitates direct communication between farmers and vets.

---

## 🚀 Getting Started

### Prerequisites
* Node.js (v18+)
* Supabase Account & CLI
* Google Gemini API Key

### Setup Instructions

1. **Clone the repository**
   ```bash
   git clone <repo-url>
   cd "SIH ROUND 2"
   ```

2. **Frontend Setup**
   ```bash
   cd frontend
   npm install
   ```

3. **Environment Variables**
   Create a `.env` file in the `frontend` directory:
   ```env
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Database Initialization**
   * Go to your Supabase project's SQL Editor.
   * Run the contents of `database_schema_v5.sql` (and prior/additional schema files as needed) to create all tables, RLS policies, and triggers.

5. **Run the Development Server**
   ```bash
   npm run dev
   ```
   The app will be accessible at `http://localhost:5173`.

---

## 🛠️ Tech Stack

* **Frontend**: React 18, Vite, Tailwind CSS, Google Stitch (Design generation)
* **Backend**: Supabase (Postgres, Auth, Storage, Edge Functions, Realtime)
* **Mapping**: Leaflet.js, OpenStreetMap
* **Charts**: Recharts
* **AI / ML**: Google Gemini 1.5 Flash (via API)
* **Localization**: i18next (`en`, `hi`, `mr`)

---
*Built for the Smart India Hackathon 2026. Empowering farmers and protecting livestock.*
