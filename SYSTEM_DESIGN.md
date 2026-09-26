# Kafaa Recruitment Platform — Complete Analytical System Design Document (SDD)

> **Project Reference:** KFR-SYS-2026-01  
> **Target Production Stack:** Next.js 15+ (App Router) • TypeScript • Drizzle ORM • Neon Serverless PostgreSQL • Better-Auth • Cloudflare R2 • Tailwind CSS v4  
> **Brand Identity Tokens:** Primary Teal (`#248895`), Secondary Bronze (`#6c5633`), Warm Neutrals (`#fcfbfa` / `#111618`)  
> **Design Philosophy:** Strict Anti-AI Slop Compliance (Zero decorative fluff, zero gradients, 100% intentionality)  
> **Strict Operational Scope:** Domestic Recruitment Only (استقدام فقط) — No installments, no rentals, no concessions (تنازل).

---

## 1. High-Level Architecture (C4 Model Context & Containers)

The system is architected as a modern, decoupled, cloud-native full-stack application optimized for low latency, zero server maintenance, and strong data consistency.

```mermaid
flowchart TB
    subgraph Clients [Client Layer]
        C1[Client Guest Browser]
        C2[Overseas Agency Portal]
        C3[Employee Operational Dashboard]
        C4[Super Admin Management Console]
    end

    subgraph Edge [Cloudflare Edge & Security]
        CF1[Cloudflare DNS & Global Anycast CDN]
        CF2[Cloudflare WAF & Rate Limiting]
        CF3[Cloudflare R2 Object Storage - Media & Documents]
    end

    subgraph App [Next.js Full Stack Runtime]
        subgraph UI [React Server & Client Components]
            UI_Pub[Public Catalog & Live Tracker]
            UI_Ag[Agency CV Upload Wizard]
            UI_Emp[First-to-Claim Queue & Contract Board A-V]
            UI_Adm[Pricing Matrix & Review Center]
        end
        subgraph Core [Core Domain Engines]
            Auth[Better-Auth RBAC Guard]
            Lock[Atomic Concurrency Lock]
            CV_Gen[Branded CV Layout Engine]
            Notif[Real-time Notification Dispatcher]
        end
        subgraph ServerActions ['use server' Boundary]
            Act_CV[submitCvAction]
            Act_Price[approveAndPriceCvAction]
            Act_Book[createGuestBookingAction]
            Act_Claim[claimBookingAtomicAction]
            Act_Stage[updateContractStageAction]
        end
    end

    subgraph Storage [Persistent Data Layer]
        DB[(Neon Serverless PostgreSQL 16)]
        subgraph Schema [Normalized 3NF Entities]
            T_Users[users & sessions]
            T_Agencies[agencies]
            T_Clients[clients - Single Source]
            T_Workers[worker_cvs - Single Source]
            T_Bookings[booking_requests]
            T_Contracts[recruitment_contracts A-V]
            T_History[contract_status_history]
            T_Docs[contract_documents]
            T_Notes[contract_crm_notes]
            T_Pricing[recruitment_pricing_matrix]
            T_Notif[notifications]
        end
    end

    Clients --> Edge
    Edge --> App
    App --> Storage
    C2 -.->|Direct Presigned S3/R2 Upload| CF3
```

---

## 2. The 4 User Journeys & State Machines

### 2.1 Worker CV Lifecycle (Agency ➔ Admin ➔ Catalog)

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Agency drafts bio-data
    DRAFT --> PENDING_ADMIN_REVIEW : Agency uploads 4 media assets & submits
    
    state PENDING_ADMIN_REVIEW {
        [*] --> Video_Passport_Inspection
        Video_Passport_Inspection --> Assign_Profession_Price_Salary
    }
    
    PENDING_ADMIN_REVIEW --> REJECTED : Admin rejects with feedback
    REJECTED --> DRAFT : Agency modifies & re-submits
    
    PENDING_ADMIN_REVIEW --> APPROVED_READY : Admin approves & prices
    APPROVED_READY --> PUBLISHED : Displayed on live public catalog
    
    PUBLISHED --> RESERVED : Guest client reserves worker
    RESERVED --> PUBLISHED : Reservation cancelled or timed out
    RESERVED --> CONTRACTED : Musaned contract finalized (Columns A-V)
    
    CONTRACTED --> ARCHIVED : Arrival & delivery completed
```

---

### 2.2 Booking & Contract Lifecycle (First-to-Claim & Excel Board A-V)

```mermaid
sequenceDiagram
    autonumber
    actor Client as Guest Client
    participant UI as Web Frontend
    participant Server as Next.js Server Action
    participant DB as Neon PostgreSQL
    participant Staff as All Active Employees

    Client->>UI: Fills (Full Name, Phone, National ID, Email, Notes)
    UI->>Server: createGuestBookingAction()
    Server->>DB: Upsert client in clients (Single Source of Truth)
    Server->>DB: Insert booking_requests (status = 'unassigned_new')
    Server->>DB: Update worker_cvs (status = 'reserved')
    Server->>Staff: Broadcast Realtime Notification (New Booking Alert)
    Server-->>UI: Return tracking code (KFR-ORD-XXXX)

    Note over Staff: Employees compete to claim the lead
    Staff->>Server: claimBookingAtomicAction(bookingId, employeeId)
    Server->>DB: Atomic Update (WHERE assigned_employee_id IS NULL)

    alt First Employee to Click (Winner)
        DB-->>Server: 1 Row Updated
        Server-->>Staff: "Booking claimed successfully. Begin client outreach."
    else Simultaneous Click by Another Employee (Loser)
        DB-->>Server: 0 Rows Updated
        Server-->>Staff: "Already claimed by colleague [Name] seconds ago."
    end

    Note over Staff: Employee prepares Musaned contract
    Staff->>DB: Insert recruitment_contracts (Columns A to V)
    Note over DB: Live Tracker tracks 5 Musaned stages
```

---

## 3. Direct Presigned Media Upload Architecture (Cloudflare R2)

To prevent server memory bloat and upload timeouts, videos and high-res photos are uploaded directly from the browser to Cloudflare R2:

```mermaid
sequenceDiagram
    autonumber
    actor Agency as Overseas Agency
    participant ClientApp as Agency Web UI
    participant API as Next.js API (/api/upload/presigned)
    participant R2 as Cloudflare R2 Storage
    participant ServerAction as submitCvAction()
    participant DB as Neon DB

    Agency->>ClientApp: Selects 4 Media (Personal, Standing, Passport, Video)
    ClientApp->>API: Request presigned URLs (mimeType, fileSize)
    API->>API: Validate file types (.jpg, .png, .mp4, .pdf) & size limits (<50MB)
    API->>R2: Generate S3 Presigned PutObject URLs (15 min expiry)
    R2-->>API: Presigned signed URLs
    API-->>ClientApp: Return upload URLs

    Note over ClientApp,R2: Direct browser-to-R2 upload with progress bars (0% server load)
    ClientApp->>R2: PUT personal_photo.jpg
    ClientApp->>R2: PUT standing_photo.jpg
    ClientApp->>R2: PUT passport_scan.jpg
    ClientApp->>R2: PUT worker_video.mp4
    R2-->>ClientApp: 200 OK (ETags confirmed)

    ClientApp->>ServerAction: submitCvAction(bioData, r2MediaUrls)
    ServerAction->>DB: Insert worker_cvs (status = 'pending_admin_review')
    ServerAction->>DB: Insert notifications (targetRole = 'admin')
```

---

## 4. Zero-Redundancy Relational Data Model (3NF)

```mermaid
erDiagram
    AGENCIES ||--o{ USERS : employs
    AGENCIES ||--o{ WORKER_CVS : provides
    AGENCIES ||--o{ DYNAMIC_TRAINING_STATUSES : configures
    
    USERS ||--o{ SESSIONS : has
    USERS ||--o{ ACCOUNTS : has
    USERS ||--o{ BOOKING_REQUESTS : "claims / handles"
    USERS ||--o{ RECRUITMENT_CONTRACTS : "manages"
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ SYSTEM_AUDIT_LOGS : performs

    CLIENTS ||--o{ BOOKING_REQUESTS : submits
    CLIENTS ||--o{ RECRUITMENT_CONTRACTS : signs

    WORKER_CVS ||--o{ BOOKING_REQUESTS : booked_in
    WORKER_CVS ||--o| RECRUITMENT_CONTRACTS : contracted_in

    RECRUITMENT_CONTRACTS ||--o{ ORDER_TRACKING_EVENTS : tracks
    RECRUITMENT_CONTRACTS ||--o{ CONTRACT_DOCUMENTS : archives
    RECRUITMENT_CONTRACTS ||--o{ CONTRACT_STATUS_HISTORY : logs
    RECRUITMENT_CONTRACTS ||--o{ CONTRACT_CRM_NOTES : documents
    DYNAMIC_TRAINING_STATUSES ||--o{ RECRUITMENT_CONTRACTS : applies_to
```

---

## 5. Operations Board Specification (Matching Excel Columns A to V)

| Column | Excel Label | Storage Strategy | Calculation / Validation Rule |
| :---: | :--- | :--- | :--- |
| **A** | **تسلسلي** | `recruitment_contracts.serialNumber` | `SERIAL UNIQUE` auto-incrementing identity (1, 2, 3...). |
| **B** | **مدة العقد** | **VIRTUAL (Not stored in DB)** | Computed live in UI: `CURRENT_DATE - contractDate`<br>🟢 `<60 days`: Green badge<br>🟠 `60-89 days`: Orange warning badge<br>🔴 `>=90 days`: Red alert badge |
| **C** | **اسم المكتب وجنسيته** | **JOINED (Not stored in contracts)** | Resolved dynamically from `contract.worker.agency.nameAr` and `agency.country`. |
| **D** | **تاريخ العقد** | `recruitment_contracts.contractDate` | `DATE` baseline for contract duration calculation. |
| **E** | **اسم الموظف** | `recruitment_contracts.assignedEmployeeId` | `FK -> users.id` (No employee name duplicated). |
| **F** | **مدينة الوصول** | `recruitment_contracts.arrivalCity` | `VARCHAR(100)` (Riyadh, Unaizah, Jeddah, Dammam...). |
| **G** | **اسم العميل** | **JOINED (Not stored in contracts)** | Resolved dynamically from `contract.client.fullName`. |
| **H** | **رقم التأشيرة** | `recruitment_contracts.visaNumber` | `VARCHAR(10) UNIQUE` + CHECK constraint `~ '^[0-9]{10}$'`. |
| **I** | **هوية العميل وميلاده** | **JOINED (Not stored in contracts)** | Resolved dynamically from `contract.client.nationalId` and `client.hijriBirthDate`. |
| **J** | **عقد مساند / التوسط** | `intermediaryNumber` & `musanedContractNumber` | `VARCHAR(50)` tracking brokerage number prior to contract, and official Musaned number after. |
| **K** | **أرقام الجوال** | **JOINED (Not stored in contracts)** | Resolved dynamically from `contract.client.primaryPhone` and `client.secondaryPhone`. |
| **L** | **اسم العاملة** | **JOINED (Not stored in contracts)** | Resolved dynamically from `contract.worker.fullNameAr / fullNameEn`. |
| **M** | **رقم الجواز** | **JOINED (Not stored in contracts)** | Resolved dynamically from `contract.worker.passportNumber`. |
| **N** | **هوية العاملة** | **JOINED (Not stored in contracts)** | Resolved dynamically from `contract.worker.workerNationalId`. |
| **O** | **الفحص الطبي** | `recruitment_contracts.medicalStatus` | `ENUM`: `no_gcc`, `need_payment`, `new`, `under_view`, `fit`, `unfit`. |
| **P** | **التدريب** | `recruitment_contracts.trainingStatusId` | `FK -> dynamic_training_statuses.id` (Configurable by admin per country/agency). |
| **Q** | **الوكالة / التفويض** | `wekalaStatus` & `wekalaNumber` | `ENUM ('need_wekala', 'wekala_done')` + `VARCHAR(50)` authorization number. |
| **R** | **ختم التأشيرة** | `recruitment_contracts.visaStampingStatus` | `ENUM ('pending', 'visa_stamped', 'visa_rejected')`. |
| **S** | **تاريخ السفر** | `recruitment_contracts.travelDate` | `DATE` of departure flight from sending country. |
| **T** | **تاريخ الوصول** | `recruitment_contracts.arrivalDate` | `DATE` of arrival flight into Saudi Arabia. |
| **U** | **ساعة الوصول** | `recruitment_contracts.arrivalTime` | `VARCHAR(20)` (e.g. `14:30` or `02:30 PM`). |
| **V** | **مطار الوصول** | `recruitment_contracts.arrivalAirport` | `VARCHAR(100)` (e.g. RUH, ELQ, JED...). |

---

## 6. Anti-AI Slop Design System Specification

### 6.1 Brand Color Palette

```
Primary Accent (Teal / Petrol):     #248895   (Buttons, active states, brand borders)
Primary Hover / Dark:               #1b6b77   (Button hover, pressed states)
Primary Subtle Tint:                #eaf5f7   (Badges, active item backgrounds)

Secondary Accent (Muted Bronze):    #6c5633   (Subtitles, Musaned license badge)
Secondary Dark / Heading:           #4d3d24   (Section titles, official accents)
Secondary Subtle Tint:              #f9f7f3   (Warm background cards, quote boxes)

Light Surface / Background:         #ffffff   (Main canvas)
Light Subtle Step:                  #fcfbfa   (Card backgrounds, table alternations)
Light Border:                       #e2dfda   (1px solid borders)

Dark Surface / Background:          #111618   (Dark canvas matching teal undertone)
Dark Subtle Step:                   #182023   (Dark card surface)
Dark Border:                        #283438   (Dark border)
```

### 6.2 Typography & Scale
* **Arabic Typography:** IBM Plex Sans Arabic (`wght: 400; 500; 600; 700`).
* **Scale:** `12px` (micro labels) / `14px` (secondary text) / `16px` (body copy) / `20px` (card headings) / `24px` (subsections) / `32px` (page headings) / `48px` (hero headline).
* **Constraints:** No text gradients (`background-clip: text`), no em dashes (`—`), no AI hype words (unleash, supercharge, seamless, robust...).

### 6.3 Separation & Motion Rules
* **No Drop Shadows** on cards, images, sections, or static buttons.
* **Overlay Shadows Only:** Allowed exclusively on dropdowns, modals, and popovers: `0 1px 2px rgba(0, 0, 0, 0.06)`.
* **Standard Transitions:** Background and border transitions strictly at `140ms ease-out`. No hover blooms, no button arrow animations, no scale `> 1.02`.

---

## 7. Security, Privacy & Compliance Architecture

1. **Saudi Labor & SDAIA Compliance:**
   * Passport scans are encrypted and hidden from the public catalog. Visible only to authenticated employees, admins, and verified clients with an active booking.
   * Maid age strictly enforced between 21 and 55 via PostgreSQL database CHECK constraint.
2. **First-to-Claim Concurrency Lock:**
   * Uses PostgreSQL row-level conditional atomic updates (`WHERE assigned_employee_id IS NULL`) to completely prevent race conditions when multiple staff claim the same lead.
3. **Audit Trails:**
   * All pricing adjustments, status changes, and CV approvals log user ID, IP address, timestamp, old values, and new values in `system_audit_logs`.
4. **Cloudflare Security Perimeter:**
   * Automated DDoS protection, Cloudflare Turnstile bot detection on guest booking forms, and SSL termination at the edge.
