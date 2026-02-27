# TREO IQ - Frontend Technical Design Document
**Version:** 1.0  
**Date:** February 2026  
**Status:** Phase 1 Blueprint

---

## 1. EXECUTIVE SUMMARY

TREO IQ's frontend is an executive-focused decision intelligence interface that enables CFOs and finance leaders to model payment policy scenarios in real-time without IT dependency. The primary workspace for modeling is the **Sim Studio**. The interface prioritizes speed, clarity, and self-service capabilities over complex feature sets.

### Core UX Principles
- **Velocity First:** Every interaction optimized for speed (scenario creation in <60 seconds)
- **Executive-Appropriate:** Clean, confident design avoiding analytical clutter
- **Self-Service:** No IT required, no training videos needed
- **Trust Through Transparency:** Show data quality, calculation logic, confidence scores

### Technical Requirements
- **Performance:** Page load <1.5s, interaction response <200ms
- **Browser Support:** Chrome, Safari, Edge (last 2 versions)
- **Responsive:** Desktop-first (1920x1080 primary), tablet support (iPad Pro)
- **Accessibility:** WCAG 2.1 AA compliance

---

## 2. TECHNOLOGY STACK

### 2.1 Core Framework

**Framework:** React 18+ with TypeScript
- **Rationale:** Industry standard, excellent ecosystem, TypeScript for type safety
- **Alternative considered:** Vue 3 (simpler but smaller ecosystem)

### 2.2 Supporting Libraries

**State Management:** Zustand
- **Rationale:** Simpler than Redux, sufficient for our use case
- **Alternative:** React Context API (for very simple state)

**Data Fetching:** TanStack Query (React Query)
- **Rationale:** Built-in caching, retry logic, loading states
- **Alternative:** SWR

**Routing:** React Router v6

**UI Components:** 
- Base: Custom design system (built on Tailwind CSS)
- Charts: Recharts (declarative, responsive)
- Tables: TanStack Table (headless, powerful)
- **Alternative for charts:** D3.js (more powerful but higher learning curve)

**Forms:** React Hook Form
- **Rationale:** Performance, built-in validation

**Date Handling:** date-fns
- **Rationale:** Lightweight, functional, tree-shakable

### 2.3 Build & Development Tools

**Build Tool:** Vite
- **Rationale:** Faster than Webpack, excellent DX

**Package Manager:** pnpm
- **Rationale:** Faster, more efficient than npm/yarn

**Linting:** ESLint + Prettier
**Testing:** Vitest + React Testing Library
**E2E Testing:** Playwright

### 2.4 Hosting & Deployment

**Hosting:** Vercel (primary) / AWS CloudFront + S3 (alternative)
**CDN:** Global distribution for <200ms response times
**Environment:** 
- Development: dev.treoiq.com
- Staging: staging.treoiq.com
- Production: app.treoiq.com

---

## 3. INFORMATION ARCHITECTURE

**Terminology (aligned with docs):** The feature area is named **Sim Studio** in the UI (nav, page titles). Individual simulation runs are still called **scenarios** (backend and API use this term). Routes use `/sim-studio`; the backend API remains at `/api/v1/scenarios`. The main landing page is **Dashboard** (route `/dashboard`).

### 3.1 Navigation Structure

```
┌─────────────────────────────────────────────────────────────┐
│  Top Navigation Bar                                          │
│  - Logo                                                      │
│  - Main Nav: Dashboard | Sim Studio | Leakage | Data | Reports   │
│  - User Menu: Settings | Help | Logout                      │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  Main Content Area (route-dependent)                         │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│  Footer (optional, minimal)                                  │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 Page Hierarchy

```
/
├── /dashboard
│   └── Executive KPI summary, recent scenarios, alerts
│
├── /sim-studio
│   ├── /sim-studio (List view)
│   ├── /sim-studio/new (Create scenario wizard)
│   ├── /sim-studio/:id (Scenario details & results)
│   └── /sim-studio/:id/compare (Side-by-side comparison)
│
├── /leakage
│   ├── /leakage (Detection dashboard)
│   └── /leakage/:id (Anomaly details)
│
├── /data
│   ├── /data/upload (File upload interface)
│   ├── /data/quality (Data quality dashboard)
│   └── /data/history (Upload history)
│
├── /reports
│   ├── /reports (Report library)
│   └── /reports/:id (Report viewer)
│
└── /settings
    ├── /settings/profile
    ├── /settings/users (Admin only)
    └── /settings/integration
```

---

## 4. PAGE-BY-PAGE SPECIFICATIONS

---

### 4.1 DASHBOARD

**Route:** `/dashboard`

**Purpose:** Executive overview of system health, recent activity, and key alerts.

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│  Dashboard                                         [Date Range]│
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Total      │  │  Leakage    │  │  Simulations│         │
│  │  Claims     │  │  Detected   │  │  This Month │         │
│  │  1.2M       │  │  $327K      │  │  12         │         │
│  │  YTD        │  │  Open       │  │  Active     │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Recent Simulations (Sim Studio)     [View All]│   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  5% Rate Increase - Specialists     $2.1M   Running │   │
│  │  Network Tier Change - Hospital X   $4.3M   Complete│   │
│  │  Deductible Change - PPO Plan       $1.8M   Complete│   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Alerts & Notifications                    [View All]│   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  🔴 High-value leakage detected: Review Fee Schedule│   │
│  │      for CPT 99213 (Est. $127K/year)                │   │
│  │  🟡 Data upload needed: Claims data stale (45 days) │   │
│  │  🟢 New scenario completed: "Q1 Contract Renewal"   │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Data Quality Status                                  │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  Claims Data:        95% ████████████████░░  Excellent│  │
│  │  Enrollment Data:    89% ██████████████░░░  Good     │   │
│  │  Provider Data:      92% ███████████████░░  Excellent│   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

**Key Components:**

1. **KPI Cards**
   - Large number display
   - Contextual label (YTD, Open, Active)
   - Subtle trend indicator (optional)

2. **Recent Simulations Table**
   - Columns: Name, Impact, Status
   - Click to view details
   - Status badges: Running (animated), Complete (green), Failed (red)

3. **Alerts Panel**
   - Color-coded priority (Red, Yellow, Green)
   - Brief description + estimated impact
   - Click to view details

4. **Data Quality Summary**
   - Progress bar visualization
   - Quality score (color-coded: >90%=green, 80-90%=yellow, <80%=red)

**Interactions:**
- Date range selector (YTD, Last 30 Days, Last 90 Days, Custom)
- Click KPI card → navigate to relevant section
- Click simulation row → view scenario details (Sim Studio)
- Click alert → navigate to leakage/data quality page

---

### 4.2 SIMULATION STUDIO (List View)

**Route:** `/sim-studio`

**Purpose:** View all scenarios (simulations), filter, search, create new scenarios.

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│  Sim Studio              [Search]   [+ New Scenario]  │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Filters:  [Status▼] [Created By▼] [Date Range▼]           │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Name                    Impact      Status   Date    │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  5% Rate Increase       +$2.1M      Complete  2/1/26 │   │
│  │  Network Tier Change    +$4.3M      Complete  1/28/26│   │
│  │  Deductible Change      -$1.8M      Complete  1/25/26│   │
│  │  Q1 Contract Renewal    +$3.2M      Running   2/3/26 │   │
│  │  ...                                                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Showing 1-10 of 47 scenarios        [1] [2] [3] ... [5]    │
└──────────────────────────────────────────────────────────────┘
```

**Key Components:**

1. **Search Bar**
   - Instant search (debounced)
   - Search by name, description

2. **Filters**
   - Status: All, Running, Complete, Failed, Draft
   - Created By: All, Me, Others
   - Date Range: Last 7 days, Last 30 days, Custom

3. **Simulations Table (scenario list)**
   - Sortable columns
   - Impact shown with sign (+/- indicator)
   - Status badge with color coding
   - Click row → view scenario details

4. **Create Button**
   - Primary CTA (blue button, top right)
   - Opens scenario creation wizard

**Interactions:**
- Click "+ New Scenario" → navigate to `/sim-studio/new`
- Click scenario row → navigate to `/sim-studio/:id`
- Apply filters → update table
- Search → update table with debounce (300ms)

---

### 4.3 SIMULATION STUDIO – Create Scenario (Wizard)

**Route:** `/sim-studio/new`

**Purpose:** Guide user through creating a new scenario in 3-4 steps.

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│  Create New Scenario                                          │
│  ━━━━━━━●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━      │
│  Step 1: Basic Info   Step 2: Parameters   Step 3: Review    │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Step 1: Basic Information                                    │
│                                                               │
│  Scenario Name *                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Q2 2026 - 5% Rate Increase for High-Volume Specialists│   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Description (optional)                                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Model impact of proposed rate increase for top 10    │   │
│  │ specialist groups during Q2 contract negotiations     │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Claim Selection                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ ○ All Claims (last 12 months)        ~1.2M claims    │   │
│  │ ○ Date Range:  [1/1/25] to [12/31/25] ~1.2M claims   │   │
│  │ ● Specific Providers:                                 │   │
│  │   [Select Providers▼]                  ~347K claims   │   │
│  │     ☑ Premier Cardiology (NPI: 1234567890)          │   │
│  │     ☑ Advanced Orthopedics (NPI: 0987654321)        │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│                                      [Cancel]  [Next Step →] │
└──────────────────────────────────────────────────────────────┘
```

**Step 1: Basic Information**
- Scenario name (required)
- Description (optional)
- Claim selection:
  - All claims (default)
  - Date range
  - Specific providers
  - Specific procedure codes
  - Member cohort (optional advanced filter)
- Show estimated claim count dynamically

**Step 2: Define Parameters**

```
┌──────────────────────────────────────────────────────────────┐
│  Create New Scenario                                          │
│  ━━━━━━━━━━━━━●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━      │
│  Step 1: Basic Info   Step 2: Parameters   Step 3: Review    │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Step 2: Scenario Parameters                                  │
│                                                               │
│  What would you like to change?                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ [+ Provider Rates] [+ Benefit Plans] [+ Network Tiers]│   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Provider Rate Changes                                        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Provider: Premier Cardiology (NPI: 1234567890)      │   │
│  │  Current Avg Rate: $156.32                            │   │
│  │  Adjustment:  [+5]% OR [$_____] flat                 │   │
│  │  New Avg Rate: $164.14                                │   │
│  │  [Remove]                                             │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  Provider: Advanced Orthopedics (NPI: 0987654321)    │   │
│  │  Current Avg Rate: $243.76                            │   │
│  │  Adjustment:  [+5]% OR [$_____] flat                 │   │
│  │  New Avg Rate: $255.95                                │   │
│  │  [Remove]                                             │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  [+ Add Another Provider Rate Change]                         │
│                                                               │
│  Benefit Plan Changes (optional)                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  [+ Add Benefit Change]                               │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│                             [← Back]  [Cancel]  [Review →]   │
└──────────────────────────────────────────────────────────────┘
```

**Parameter Types:**

1. **Provider Rate Changes**
   - Select provider (dropdown with search)
   - Show current average rate
   - Input adjustment (% or $)
   - Show calculated new rate
   - Support multiple providers

2. **Benefit Plan Changes**
   - Select benefit plan
   - Select parameter: Deductible, Coinsurance, Copay, OOP Max
   - Input new value
   - Show current vs. new side-by-side

3. **Network Tier Changes**
   - Select provider
   - Select new network tier (In-Network, Preferred, Out-of-Network)
   - Show current tier

4. **Fee Schedule Changes** (Advanced)
   - Select procedure codes
   - Adjust rates (%, $)

**Step 3: Review & Run**

```
┌──────────────────────────────────────────────────────────────┐
│  Create New Scenario                                          │
│  ━━━━━━━━━━━━━━━━━━━●━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━      │
│  Step 1: Basic Info   Step 2: Parameters   Step 3: Review    │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Step 3: Review & Run Scenario                                │
│                                                               │
│  Scenario Summary                                             │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Name: Q2 2026 - 5% Rate Increase for High-Volume    │   │
│  │        Specialists                                    │   │
│  │  Claims to Process: 347,283                           │   │
│  │  Parameters:                                          │   │
│  │    • Provider rate +5% for 2 providers                │   │
│  │  Estimated Processing Time: 42 seconds                │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  ℹ️ This scenario will compare simulated results to baseline │
│     actual payments for the selected claims.                  │
│                                                               │
│  ☐ Save as draft (run later)                                 │
│  ☑ Run immediately                                            │
│                                                               │
│                        [← Back]  [Cancel]  [Run Scenario]    │
└──────────────────────────────────────────────────────────────┘
```

**Review Screen:**
- Summary of all inputs
- Estimated processing time
- Option to save as draft or run immediately
- Clear CTA: "Run Scenario" (blue button)

**Interactions:**
- "Run Scenario" → Execute simulation (show progress modal)
- "Save as draft" → Save scenario, return to list
- Edit button on summary cards → go back to relevant step

---

### 4.4 SIMULATION STUDIO – Scenario Details & Results

**Route:** `/sim-studio/:id`

**Purpose:** View simulation results with executive summary and drill-down capabilities.

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│  ← Back to Sim Studio                                  │
│                                                               │
│  Q2 2026 - 5% Rate Increase for High-Volume Specialists      │
│  Status: Complete  |  Run Date: Feb 3, 2026  |  347K Claims  │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Financial Impact Summary                                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                                                       │   │
│  │  Baseline Total Cost:        $24,567,893             │   │
│  │  Scenario Total Cost:        $26,134,321             │   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │   │
│  │  Total Impact:              +$1,566,428  (+6.4%)     │   │
│  │                                                       │   │
│  │  Member Impact:             +$78,321                  │   │
│  │  Plan Impact:               +$1,488,107               │   │
│  │                                                       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Impact by Provider                            [Export CSV]   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Provider                   Baseline    Scenario  Δ   │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  Premier Cardiology         $12.3M      $12.9M  +$624K│   │
│  │  Advanced Orthopedics        $8.7M       $9.1M  +$437K│   │
│  │  Other Providers             $3.6M       $3.6M      $0│   │
│  │  ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━  │   │
│  │  Total                      $24.6M      $26.1M +$1.57M│   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Member Impact Distribution       [View Details]              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │        Chart: Histogram of Member Liability Changes   │   │
│  │  (X-axis: $ change, Y-axis: # of members)             │   │
│  │                                                       │   │
│  │     |                                                  │   │
│  │ 15K |     ██                                          │   │
│  │ 10K |   ██████                                        │   │
│  │  5K | ████████████                                    │   │
│  │   0 |________________________                         │   │
│  │     $0  $20  $40  $60  $80  $100+                     │   │
│  │                                                       │   │
│  │  • 127,493 members have $0 change                     │   │
│  │  • 189,234 members have $1-$50 increase               │   │
│  │  • 30,556 members have $50+ increase                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Scenario Parameters                            [Edit]        │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Provider Rate Changes:                               │   │
│  │    • Premier Cardiology: +5%                          │   │
│  │    • Advanced Orthopedics: +5%                        │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  [Compare to Another Scenario]  [Create Similar Scenario]    │
└──────────────────────────────────────────────────────────────┘
```

**Key Components:**

1. **Financial Impact Summary**
   - Large, clear numbers
   - Baseline vs. Scenario side-by-side
   - Delta with % change
   - Breakdown: Member vs. Plan impact

2. **Impact by Provider Table**
   - Sortable columns
   - Delta highlighted (red=increase, green=decrease)
   - Export button (CSV format)
   - Click provider → drill-down view

3. **Member Impact Distribution Chart**
   - Histogram visualization (Recharts)
   - Summary bullets below chart
   - "View Details" → navigate to detailed member list

4. **Scenario Parameters Card**
   - Read-only display of parameters
   - "Edit" button → allows modification and re-run

**Interactions:**
- "Compare to Another Scenario" → multi-select modal → show side-by-side comparison
- "Create Similar Scenario" → pre-fill wizard with current parameters
- "Export CSV" → download detailed results
- Click provider row → drill-down to procedure-level details

---

### 4.5 LEAKAGE DETECTION DASHBOARD

**Route:** `/leakage`

**Purpose:** Identify and triage payment configuration errors.

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│  Leakage Detection                           [Run New Scan]   │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐         │
│  │  Total      │  │  High-Value │  │  Resolved   │         │
│  │  Leakage    │  │  Anomalies  │  │  This Month │         │
│  │  $327K      │  │  12         │  │  8          │         │
│  │  Detected   │  │  >$10K each │  │             │         │
│  └─────────────┘  └─────────────┘  └─────────────┘         │
│                                                               │
│  Leakage by Type                                              │
│  ┌──────────────────────────────────────────────────────┐   │
│  │        Chart: Bar chart of anomaly types              │   │
│  │  (Y-axis: $ amount, X-axis: anomaly type)             │   │
│  │                                                       │   │
│  │  $150K |           ██                                 │   │
│  │  $100K |           ████       ████                    │   │
│  │   $50K |  ████     ████       ████       ████        │   │
│  │     $0 |__________________________________________    │   │
│  │        Fee     Modifier  Network   Auth     Benefit  │   │
│  │        Schedule  Logic   Tier      Bypass   Mapping  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  High-Priority Anomalies              Filters: [Type▼] [Min $]│
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Description            Type         Est. Impact  Status│ │
│  ├──────────────────────────────────────────────────────┤   │
│  │  CPT 99213 Rate Mismatch  Fee Schedule  $127K/year  Open│ │
│  │  CPT 99214 Modifier Fail  Modifier Logic $89K/year  Open│ │
│  │  Hospital X Network Error Network Tier   $67K/year  Open│ │
│  │  ...                                                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Showing 1-10 of 47 anomalies          [1] [2] [3] ... [5]  │
└──────────────────────────────────────────────────────────────┘
```

**Key Components:**

1. **KPI Cards**
   - Total leakage amount
   - High-value anomalies (>$10K each)
   - Resolved count this month

2. **Leakage by Type Chart**
   - Bar chart (Recharts)
   - Shows $ amount per anomaly category
   - Click bar → filter table

3. **Anomalies Table**
   - Columns: Description, Type, Estimated Impact, Status
   - Sortable, filterable
   - Status: Open, Investigating, Resolved, False Positive
   - Click row → view anomaly details

**Interactions:**
- "Run New Scan" → modal to select date range → execute leakage detection
- Click anomaly row → navigate to `/leakage/:id`
- Apply filters → update table
- Click chart bar → filter table by anomaly type

---

### 4.6 LEAKAGE ANOMALY DETAILS

**Route:** `/leakage/:id`

**Purpose:** Investigate individual leakage anomaly with claim examples and resolution workflow.

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│  ← Back to Leakage Dashboard                                  │
│                                                               │
│  Anomaly: CPT 99213 Rate Mismatch                             │
│  Type: Fee Schedule  |  Status: Open  |  Detected: Feb 1, 2026│
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Impact Summary                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Estimated Annual Impact: $127,340                    │   │
│  │  Claims Affected: 8,234 claims                        │   │
│  │  Average Overpayment: $15.46 per claim                │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Root Cause Analysis                                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  ℹ️ Fee schedule rate for CPT 99213 appears incorrect. │   │
│  │                                                       │   │
│  │  Expected Rate (per contract): $95.00                 │   │
│  │  Actual Rate Applied:          $110.46                │   │
│  │  Variance:                    +$15.46  (+16.3%)       │   │
│  │                                                       │   │
│  │  This affects all claims for CPT 99213 from           │   │
│  │  Premier Cardiology (NPI: 1234567890).                │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Sample Claims                              [Export All Claims]│
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Claim ID    DOS      Actual Paid  Expected  Variance│   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  CLM-12345  1/15/26   $110.46       $95.00    +$15.46│   │
│  │  CLM-12346  1/16/26   $110.46       $95.00    +$15.46│   │
│  │  CLM-12347  1/17/26   $110.46       $95.00    +$15.46│   │
│  │  ...                                                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Resolution Workflow                                          │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Status: [Open ▼]                                     │   │
│  │    Options: Open, Investigating, Resolved, False Positive│
│  │                                                       │   │
│  │  Resolution Notes:                                    │   │
│  │  ┌──────────────────────────────────────────────┐    │   │
│  │  │ Contacted IT team to update fee schedule in  │    │   │
│  │  │ Facets. Ticket #12345 created.                │    │   │
│  │  └──────────────────────────────────────────────┘    │   │
│  │                                                       │   │
│  │  [Save Updates]                                       │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

**Key Components:**

1. **Impact Summary Card**
   - Estimated annual impact (projected)
   - Claims affected count
   - Average variance per claim

2. **Root Cause Analysis Card**
   - Plain-English explanation
   - Expected vs. Actual comparison
   - Variance amount and %
   - Specific affected entity (provider, plan, procedure)

3. **Sample Claims Table**
   - Show 10 example claims
   - Columns: Claim ID, DOS, Actual Paid, Expected, Variance
   - "Export All Claims" → CSV download

4. **Resolution Workflow Card**
   - Status dropdown (update status)
   - Free-text notes field
   - Save button

**Interactions:**
- Update status → save to database
- Add resolution notes → save to database
- "Export All Claims" → download CSV of all affected claims
- Click claim ID → view full claim details (modal or new page)

---

### 4.7 DATA UPLOAD

**Route:** `/data/upload`

**Purpose:** Upload claims, enrollment, and configuration data files.

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│  Data Upload                                                  │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Upload New Data                                              │
│                                                               │
│  Select Data Type:                                            │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  ○ Claims Data                                        │   │
│  │  ○ Enrollment Data                                    │   │
│  │  ○ Benefit Plans                                      │   │
│  │  ○ Provider Network                                   │   │
│  │  ○ Fee Schedules                                      │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Upload File:                                                 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                                                       │   │
│  │             Drag and drop file here                   │   │
│  │                   or                                  │   │
│  │            [Choose File to Upload]                    │   │
│  │                                                       │   │
│  │  Supported formats: CSV, Excel (.xlsx), EDI 837/835/834│
│  │  Max file size: 500MB                                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  [Cancel]                                  [Upload & Validate]│
└──────────────────────────────────────────────────────────────┘
```

**After Upload - Validation Progress:**

```
┌──────────────────────────────────────────────────────────────┐
│  Data Upload - Validating                                     │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  File: claims_q4_2025.csv (125 MB)                            │
│                                                               │
│  Validation Progress:                                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  ████████████████████████████░░░░  75%                │   │
│  │  Estimated time remaining: 23 seconds                 │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Status:                                                      │
│  ✓ File format validated                                      │
│  ✓ Required fields present                                    │
│  ✓ NPI validation complete                                    │
│  ⏳ Cross-referencing enrollment data...                      │
│                                                               │
└──────────────────────────────────────────────────────────────┘
```

**Validation Complete - Report:**

```
┌──────────────────────────────────────────────────────────────┐
│  Data Upload - Validation Complete                            │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  File: claims_q4_2025.csv                                     │
│  Status: ✓ Ready to Import  (with warnings)                  │
│                                                               │
│  Data Quality Report:                                         │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  ✓ Records Processed: 324,567                         │   │
│  │  ✓ Valid Records: 312,445 (96.3%)                     │   │
│  │  ⚠️ Warnings: 10,234 (3.2%)                           │   │
│  │  ❌ Errors: 1,888 (0.6%)                              │   │
│  │                                                       │   │
│  │  Overall Quality Score: 95% (Excellent)               │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Common Issues:                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  ⚠️ 8,234 claims missing enrollment linkage (2.5%)   │   │
│  │     → Will exclude from simulations unless resolved   │   │
│  │                                                       │   │
│  │  ⚠️ 2,000 claims have invalid NPI (0.6%)             │   │
│  │     → Will treat as out-of-network providers          │   │
│  │                                                       │   │
│  │  ❌ 1,888 claims missing required fields (0.6%)      │   │
│  │     → Will be rejected during import                  │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  [Download Detailed Report]                                   │
│                                                               │
│  ℹ️ Warnings will not block import, but may affect simulation │
│     accuracy. Errors must be corrected before import.         │
│                                                               │
│  [Fix Errors & Re-Upload]             [Proceed to Import]    │
└──────────────────────────────────────────────────────────────┘
```

**Key Components:**

1. **Data Type Selection**
   - Radio buttons for each data type
   - Shows expected fields for selected type

2. **File Upload Widget**
   - Drag-and-drop zone
   - "Choose File" button (fallback)
   - Shows supported formats, max size

3. **Validation Progress**
   - Progress bar with %
   - Estimated time remaining
   - Real-time status updates

4. **Validation Report**
   - Overall quality score
   - Counts: Total, Valid, Warnings, Errors
   - Common issues with counts
   - Actionable recommendations

**Interactions:**
- Select data type → show expected fields
- Upload file → show progress → show validation report
- "Download Detailed Report" → CSV with all errors/warnings
- "Proceed to Import" → final confirmation → import data
- "Fix Errors & Re-Upload" → return to upload screen

---

### 4.8 DATA QUALITY DASHBOARD

**Route:** `/data/quality`

**Purpose:** Monitor data health across all data types.

**Layout:**

```
┌──────────────────────────────────────────────────────────────┐
│  Data Quality Dashboard                                       │
├──────────────────────────────────────────────────────────────┤
│                                                               │
│  Overall Data Health: 92% (Excellent)                         │
│  Last Updated: Feb 3, 2026 10:23 AM                           │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Data Type           Quality Score    Status          │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  Claims Data         95% ████████████████░░  Excellent│   │
│  │    • 1.2M records                                     │   │
│  │    • Last upload: 2/3/26                              │   │
│  │    • Issues: 5.2K warnings                            │   │
│  │                                                       │   │
│  │  Enrollment Data     89% ██████████████░░░  Good     │   │
│  │    • 487K records                                     │   │
│  │    • Last upload: 1/28/26                             │   │
│  │    • Issues: 53K warnings, 3K errors                  │   │
│  │                                                       │   │
│  │  Provider Data       92% ███████████████░░  Excellent│   │
│  │    • 12,567 providers                                 │   │
│  │    • Last upload: 1/15/26                             │   │
│  │    • Issues: 234 warnings                             │   │
│  │                                                       │   │
│  │  Benefit Plans       98% ██████████████████  Excellent│  │
│  │    • 47 plans                                         │   │
│  │    • Last upload: 12/20/25                            │   │
│  │    • Issues: None                                     │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Common Data Issues                              [View All]   │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  Issue                          Count    Priority     │   │
│  ├──────────────────────────────────────────────────────┤   │
│  │  Claims missing enrollment      5,234    High        │   │
│  │  Invalid provider NPIs          2,123    Medium      │   │
│  │  Enrollment gaps                  567    Medium      │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
│  Data Freshness                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │  ⚠️ Claims data is 7 days old. Consider refreshing.  │   │
│  │  [Upload New Claims Data]                             │   │
│  └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

**Key Components:**

1. **Overall Health Score**
   - Weighted average of all data types
   - Color-coded (green, yellow, red)

2. **Data Type Breakdown**
   - Each data type with:
     - Quality score + progress bar
     - Record count
     - Last upload date
     - Issue summary

3. **Common Issues Table**
   - Top issues across all data types
   - Count and priority
   - Click issue → drill-down to affected records

4. **Data Freshness Alert**
   - Warns if data is stale (>30 days)
   - Direct link to upload page

---

## 5. SHARED UI COMPONENTS

### 5.1 Design System

**Color Palette:**
- Primary: #2563EB (blue - action, trust)
- Success: #10B981 (green - positive impact, complete)
- Warning: #F59E0B (amber - caution, needs attention)
- Danger: #EF4444 (red - error, negative impact)
- Neutral: #6B7280 (gray - secondary text)
- Background: #F9FAFB (off-white)

**Typography:**
- Font Family: Inter (sans-serif, excellent readability)
- Headings: Semi-bold
- Body: Regular
- Numbers: Tabular numerics (aligned digits)

**Spacing:**
- Base unit: 4px (Tailwind's spacing scale)
- Component padding: 16px (4 units)
- Section spacing: 32px (8 units)

### 5.2 Reusable Components

**1. KPI Card**
```tsx
interface KPICardProps {
  label: string;
  value: string | number;
  subtitle?: string;
  trend?: 'up' | 'down' | 'neutral';
  trendValue?: string;
  onClick?: () => void;
}

<KPICard
  label="Total Claims"
  value="1.2M"
  subtitle="YTD"
  trend="up"
  trendValue="+12%"
/>
```

**2. Status Badge**
```tsx
interface StatusBadgeProps {
  status: 'running' | 'complete' | 'failed' | 'draft';
  animated?: boolean;
}

<StatusBadge status="running" animated={true} />
// Renders: [● Running] (with animated pulse)
```

**3. Financial Delta Display**
```tsx
interface FinancialDeltaProps {
  baseline: number;
  scenario: number;
  format?: 'currency' | 'number' | 'percent';
}

<FinancialDelta
  baseline={24567893}
  scenario={26134321}
  format="currency"
/>
// Renders: +$1,566,428 (+6.4%) in green/red
```

**4. Data Quality Indicator**
```tsx
interface DataQualityProps {
  score: number; // 0-100
  label: string;
  showBar?: boolean;
}

<DataQuality score={95} label="Claims Data" showBar={true} />
// Renders: Claims Data: 95% [████████████████░░] Excellent
```

**5. Loading States**
- Skeleton screens for tables, cards
- Spinner for async operations
- Progress bars for long-running tasks (simulations, uploads)

**6. Empty States**
- Friendly message + illustration
- CTA to create first item
- Help text

Example:
```
┌──────────────────────────────────┐
│                                   │
│         📊 (illustration)         │
│                                   │
│    No simulations yet             │
│                                   │
│  Create your first scenario in   │
│  Sim Studio to model      │
│  payment policy changes.          │
│                                   │
│     [+ New Scenario]              │
│                                   │
└──────────────────────────────────┘
```

### 5.3 **[DISCUSSION NEEDED]**

1. **Chart Library Selection:**
   - Recharts: Declarative, React-friendly, good for standard charts
   - D3.js: More powerful, steeper learning curve, better for custom visualizations
   - **Question:** Do we need custom visualizations or are standard charts sufficient?

2. **Table Virtualization:**
   - For tables with 10K+ rows (detailed claim results), do we need virtual scrolling?
   - Alternative: Server-side pagination (current design)

3. **Mobile Responsiveness:**
   - Phase 1 priority?
   - Target devices: iPad Pro (Yes), iPhone (No?)

---

## 6. STATE MANAGEMENT

### 6.1 Application State Structure

```typescript
interface AppState {
  // Authentication
  auth: {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
  };
  
  // Customer context
  customer: {
    customerId: string;
    customerName: string;
    dataQuality: DataQualityMetrics;
  };
  
  // Scenarios
  scenarios: {
    list: Scenario[];
    selectedScenario: Scenario | null;
    isLoading: boolean;
    error: string | null;
  };
  
  // Leakage
  leakage: {
    anomalies: Anomaly[];
    summary: LeakageSummary;
    isLoading: boolean;
  };
  
  // Data uploads
  uploads: {
    activeUploads: Upload[];
    history: Upload[];
  };
  
  // UI state
  ui: {
    sidebarOpen: boolean;
    currentRoute: string;
    notifications: Notification[];
  };
}
```

### 6.2 State Management Strategy

**Zustand Stores:**

```typescript
// auth.store.ts
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  login: (user, token) => set({ user, token, isAuthenticated: true }),
  logout: () => set({ user: null, token: null, isAuthenticated: false }),
}));

// scenarios.store.ts
export const useScenariosStore = create<ScenariosState>((set) => ({
  list: [],
  selectedScenario: null,
  isLoading: false,
  error: null,
  fetchScenarios: async () => {
    set({ isLoading: true });
    try {
      const scenarios = await api.getScenarios();
      set({ list: scenarios, isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },
}));
```

**React Query for Server State:**

```typescript
// scenarios.queries.ts
export const useScenarios = () => {
  return useQuery({
    queryKey: ['scenarios'],
    queryFn: api.getScenarios,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

export const useScenarioResults = (scenarioId: string) => {
  return useQuery({
    queryKey: ['scenarios', scenarioId, 'results'],
    queryFn: () => api.getScenarioResults(scenarioId),
    enabled: !!scenarioId,
  });
};

export const useCreateScenario = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: api.createScenario,
    onSuccess: () => {
      // Invalidate and refetch scenarios list
      queryClient.invalidateQueries({ queryKey: ['scenarios'] });
    },
  });
};
```

---

## 7. API INTEGRATION

### 7.1 API Client

```typescript
// api/client.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor (add auth token)
apiClient.interceptors.request.use((config) => {
  const token = useAuthStore.getState().token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor (handle errors)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Unauthorized - redirect to login
      useAuthStore.getState().logout();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default apiClient;
```

### 7.2 API Service Layer

**Note:** Frontend routes are `/sim-studio`; the backend API continues to use `/api/v1/scenarios` (no backend change).

```typescript
// api/scenarios.service.ts (serves Sim Studio feature)
import apiClient from './client';
import { Scenario, CreateScenarioRequest, ScenarioResults } from '@/types';

export const scenariosApi = {
  getScenarios: async (): Promise<Scenario[]> => {
    const response = await apiClient.get('/api/v1/scenarios');
    return response.data;
  },
  
  createScenario: async (data: CreateScenarioRequest): Promise<Scenario> => {
    const response = await apiClient.post('/api/v1/scenarios', data);
    return response.data;
  },
  
  runScenario: async (scenarioId: string): Promise<{ jobId: string }> => {
    const response = await apiClient.post(`/api/v1/scenarios/${scenarioId}/run`);
    return response.data;
  },
  
  getScenarioResults: async (scenarioId: string): Promise<ScenarioResults> => {
    const response = await apiClient.get(`/api/v1/scenarios/${scenarioId}/results`);
    return response.data;
  },
  
  getScenarioStatus: async (scenarioId: string): Promise<{ status: string; progress: number }> => {
    const response = await apiClient.get(`/api/v1/scenarios/${scenarioId}/status`);
    return response.data;
  },
};
```

### 7.3 Polling for Long-Running Operations

```typescript
// hooks/useScenarioPolling.ts
import { useQuery } from '@tanstack/react-query';
import { scenariosApi } from '@/api/scenarios.service';

export const useScenarioPolling = (scenarioId: string) => {
  return useQuery({
    queryKey: ['scenarios', scenarioId, 'status'],
    queryFn: () => scenariosApi.getScenarioStatus(scenarioId),
    refetchInterval: (data) => {
      // Poll every 2 seconds if running, stop if complete/failed
      if (data?.status === 'RUNNING') return 2000;
      return false;
    },
  });
};

// Usage in component:
const { data: status } = useScenarioPolling(scenarioId);

if (status?.status === 'RUNNING') {
  return <ProgressBar progress={status.progress} />;
}
if (status?.status === 'COMPLETED') {
  return <ScenarioResults scenarioId={scenarioId} />;
}
```

---

## 8. AUTHENTICATION & SECURITY

### 8.1 Authentication Flow

**Login:**
1. User enters email/password
2. Frontend calls `/api/v1/auth/login`
3. Backend returns JWT token + refresh token
4. Store tokens in memory (Zustand store)
5. Redirect to dashboard

**Token Refresh:**
- JWT expires after 15 minutes
- Use refresh token to get new JWT
- Automatic refresh when API returns 401 with specific error code

**Logout:**
- Clear tokens from store
- Call `/api/v1/auth/logout` (invalidate refresh token)
- Redirect to login

### 8.2 Protected Routes

```tsx
// components/ProtectedRoute.tsx
import { Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/auth.store';

export const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return <>{children}</>;
};

// Usage in routes:
<Route
  path="/sim-studio"
  element={
    <ProtectedRoute>
      <SimStudioPage />
    </ProtectedRoute>
  }
/>
```

### 8.3 Role-Based Access Control

```typescript
// hooks/usePermissions.ts
import { useAuthStore } from '@/stores/auth.store';

export const usePermissions = () => {
  const user = useAuthStore((state) => state.user);
  
  return {
    canCreateScenario: ['CFO', 'Analyst', 'Admin'].includes(user?.role || ''),
    canEditUsers: ['Admin'].includes(user?.role || ''),
    canExportData: ['CFO', 'Analyst', 'Admin'].includes(user?.role || ''),
    canViewLeakage: true, // All authenticated users
  };
};

// Usage:
const { canCreateScenario } = usePermissions();

{canCreateScenario && <button>Create Scenario</button>}
```

---

## 9. PERFORMANCE OPTIMIZATION

### 9.1 Code Splitting

**Route-based splitting:**
```tsx
import { lazy, Suspense } from 'react';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const SimStudio = lazy(() => import('./pages/SimStudio'));
const Leakage = lazy(() => import('./pages/Leakage'));

<Route
  path="/dashboard"
  element={
    <Suspense fallback={<LoadingSpinner />}>
      <Dashboard />
    </Suspense>
  }
/>
```

### 9.2 Memoization

```tsx
import { memo, useMemo } from 'react';

// Memoize expensive computations
const expensiveValue = useMemo(() => {
  return calculateComplexData(data);
}, [data]);

// Memoize components that don't need frequent re-renders
export const KPICard = memo(({ label, value }: KPICardProps) => {
  return (
    <div>
      <h3>{label}</h3>
      <p>{value}</p>
    </div>
  );
});
```

### 9.3 Virtual Scrolling (if needed)

For large tables (10K+ rows):
```tsx
import { useVirtualizer } from '@tanstack/react-virtual';

const virtualizer = useVirtualizer({
  count: data.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 50, // Row height
});
```

### 9.4 Image Optimization

- Use WebP format with PNG fallback
- Lazy load images below the fold
- Use appropriate sizes (srcset)

---

## 10. ERROR HANDLING & MONITORING

### 10.1 Error Boundaries

```tsx
// components/ErrorBoundary.tsx
import { Component, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    error: null,
  };
  
  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }
  
  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught by boundary:', error, errorInfo);
    // Send to error tracking service (e.g., Sentry)
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div>
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => this.setState({ hasError: false, error: null })}>
            Try again
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}
```

### 10.2 Toast Notifications

```typescript
// hooks/useToast.ts
import { toast } from 'react-hot-toast';

export const useToast = () => {
  return {
    success: (message: string) => toast.success(message),
    error: (message: string) => toast.error(message),
    warning: (message: string) => toast(message, { icon: '⚠️' }),
    info: (message: string) => toast(message, { icon: 'ℹ️' }),
  };
};

// Usage:
const { success, error } = useToast();

success('Scenario created successfully!');
error('Failed to load data. Please try again.');
```

### 10.3 Frontend Monitoring

**Tools:**
- Sentry (error tracking)
- LogRocket (session replay)
- Google Analytics (usage analytics)

**Tracked Events:**
- Page views
- Scenario creation
- Scenario execution
- Data uploads
- Errors
- Performance metrics (page load time, API response time)

---

## 11. TESTING STRATEGY

### 11.1 Unit Testing

**Framework:** Vitest + React Testing Library

```tsx
// components/KPICard.test.tsx
import { render, screen } from '@testing-library/react';
import { KPICard } from './KPICard';

describe('KPICard', () => {
  it('renders label and value', () => {
    render(<KPICard label="Total Claims" value="1.2M" />);
    expect(screen.getByText('Total Claims')).toBeInTheDocument();
    expect(screen.getByText('1.2M')).toBeInTheDocument();
  });
  
  it('shows trend indicator when provided', () => {
    render(<KPICard label="Test" value="100" trend="up" trendValue="+10%" />);
    expect(screen.getByText('+10%')).toBeInTheDocument();
  });
});
```

**Coverage Target:** >70%

### 11.2 Integration Testing

Test complete user flows:
```tsx
// scenarios/createScenario.test.tsx
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { CreateScenarioWizard } from './CreateScenarioWizard';

describe('Create Scenario Flow', () => {
  it('allows user to create scenario with provider rate change', async () => {
    const user = userEvent.setup();
    
    render(<CreateScenarioWizard />);
    
    // Step 1: Basic info
    await user.type(screen.getByLabelText('Scenario Name'), 'Test Scenario');
    await user.click(screen.getByText('Next Step'));
    
    // Step 2: Parameters
    await user.click(screen.getByText('+ Provider Rates'));
    // ... more interactions
    
    // Step 3: Review & Run
    await user.click(screen.getByText('Run Scenario'));
    
    // Assert API called
    await waitFor(() => {
      expect(mockApi.createScenario).toHaveBeenCalled();
    });
  });
});
```

### 11.3 End-to-End Testing

**Framework:** Playwright

```typescript
// e2e/sim-studio.spec.ts (Sim Studio flows)
import { test, expect } from '@playwright/test';

test('create and view scenario results', async ({ page }) => {
  // Login
  await page.goto('/login');
  await page.fill('[name="email"]', 'cfo@example.com');
  await page.fill('[name="password"]', 'password123');
  await page.click('button[type="submit"]');
  
  // Navigate to Sim Studio
  await page.click('text=Sim Studio');
  await page.click('text=+ New Scenario');
  
  // Create scenario
  await page.fill('[name="scenarioName"]', 'E2E Test Scenario');
  await page.click('text=Next Step');
  // ... continue flow
  
  // Wait for results
  await page.waitForSelector('text=Complete', { timeout: 120000 }); // 2 min
  
  // Verify results displayed
  await expect(page.locator('text=Financial Impact Summary')).toBeVisible();
});
```

### 11.4 Accessibility Testing

**Tools:**
- axe-core (automated a11y testing)
- Manual keyboard navigation testing
- Screen reader testing (NVDA, JAWS)

```tsx
// accessibility.test.tsx
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';

expect.extend(toHaveNoViolations);

test('Dashboard has no accessibility violations', async () => {
  const { container } = render(<Dashboard />);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

---

## 12. BUILD & DEPLOYMENT

### 12.1 Environment Variables

```bash
# .env.development
VITE_API_BASE_URL=http://localhost:8000
VITE_ENV=development

# .env.production
VITE_API_BASE_URL=https://api.treoiq.com
VITE_ENV=production
```

### 12.2 Build Configuration

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'chart-vendor': ['recharts'],
          'ui-vendor': ['@headlessui/react', '@heroicons/react'],
        },
      },
    },
  },
});
```

### 12.3 CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: pnpm install
      
      - name: Run tests
        run: pnpm test
      
      - name: Build
        run: pnpm build
        env:
          VITE_API_BASE_URL: ${{ secrets.API_BASE_URL }}
      
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v25
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.VERCEL_ORG_ID }}
          vercel-project-id: ${{ secrets.VERCEL_PROJECT_ID }}
          vercel-args: '--prod'
```

---

## 13. **[DISCUSSION NEEDED] - OPEN ITEMS**

### 13.1 UX/Design Decisions

1. **Scenario Comparison View:**
   - Side-by-side comparison of multiple scenarios?
   - How many scenarios to compare at once (2, 3, 5)?
   - **Mockup needed**

2. **Member Impact Drill-Down:**
   - Do CFOs want to see individual member details?
   - Privacy concerns with showing member-level data?
   - **Alternative:** Show anonymized member cohorts only

3. **Mobile Experience:**
   - Phase 1 priority?
   - iPad Pro support (Yes), iPhone support (??)
   - **Decision:** Desktop-first, tablet-friendly, mobile = nice-to-have

### 13.2 Technical Decisions

1. **Real-Time Updates:**
   - Do we need WebSocket for real-time scenario progress?
   - **Alternative:** Polling every 2-5 seconds (simpler, good enough?)

2. **Offline Support:**
   - Should app work offline (with stale data)?
   - Service worker + cache strategy?
   - **Decision:** Online-only for Phase 1?

3. **Export Formats:**
   - CSV: Yes
   - Excel (.xlsx): Yes?
   - PDF: Yes (executive summary)?
   - **Priority for Phase 1?**

### 13.3 Functional Requirements

1. **Scenario Versioning:**
   - Allow editing and re-running scenarios?
   - Track scenario history (v1, v2, v3)?
   - **Use case:** "Compare scenario results from last month vs. today"

2. **Scenario Templates:**
   - Pre-built scenario templates for common use cases?
   - Examples: "5% Rate Increase", "Network Tier Change", "Deductible Adjustment"
   - **Phase 1 or Phase 2?**

3. **Collaboration Features:**
   - Share scenarios with team members?
   - Comments/notes on scenarios?
   - **Phase 1 priority?**

4. **Data Refresh Frequency:**
   - How often should customers upload new data?
   - Automated data sync (SFTP, API) vs. manual upload?
   - **Phase 1:** Manual upload, **Phase 2:** Automated sync?

---

## 14. ACCESSIBILITY (WCAG 2.1 AA)

### 14.1 Key Requirements

**Keyboard Navigation:**
- All interactive elements accessible via keyboard
- Visible focus indicators
- Logical tab order

**Screen Reader Support:**
- Semantic HTML (headings, lists, tables)
- ARIA labels where needed
- Alt text for images/charts

**Color Contrast:**
- Text: 4.5:1 ratio (small text), 3:1 (large text)
- UI components: 3:1 ratio

**Responsive Text:**
- Support 200% zoom without horizontal scroll
- Readable at all sizes

### 14.2 Implementation Checklist

- [ ] All buttons have accessible labels
- [ ] Form inputs have associated labels
- [ ] Tables have proper headers
- [ ] Charts have text alternatives
- [ ] Focus indicators visible
- [ ] Color not sole indicator of meaning
- [ ] Skip navigation link
- [ ] Descriptive page titles

---

## 15. BROWSER SUPPORT

**Supported Browsers:**
- Chrome 110+ ✅
- Safari 16+ ✅
- Edge 110+ ✅
- Firefox 110+ ✅

**Not Supported:**
- Internet Explorer (any version) ❌
- Chrome < 110 ❌

**Progressive Enhancement:**
- Core functionality works in all supported browsers
- Advanced features (e.g., certain chart interactions) gracefully degrade

---

## 16. APPENDICES

### A. File Structure

```
treo-iq-frontend/
├── src/
│   ├── api/                 # API client & service layer
│   │   ├── client.ts
│   │   ├── scenarios.service.ts
│   │   └── leakage.service.ts
│   ├── components/          # Reusable UI components
│   │   ├── KPICard.tsx
│   │   ├── StatusBadge.tsx
│   │   ├── DataTable.tsx
│   │   └── charts/
│   ├── pages/               # Page components
│   │   ├── Dashboard.tsx
│   │   ├── SimStudio/
│   │   │   ├── SimStudioList.tsx
│   │   │   ├── CreateScenarioWizard.tsx
│   │   │   └── ScenarioDetails.tsx
│   │   └── Leakage/
│   ├── hooks/               # Custom React hooks
│   │   ├── useAuth.ts
│   │   ├── usePermissions.ts
│   │   └── useScenarioPolling.ts
│   ├── stores/              # Zustand stores
│   │   ├── auth.store.ts
│   │   └── scenarios.store.ts
│   ├── types/               # TypeScript types
│   │   ├── scenario.types.ts
│   │   └── api.types.ts
│   ├── utils/               # Utility functions
│   │   ├── formatters.ts
│   │   └── validators.ts
│   ├── App.tsx
│   └── main.tsx
├── public/
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
├── package.json
├── vite.config.ts
└── tsconfig.json
```

### B. Sample TypeScript Types

```typescript
// types/scenario.types.ts
export interface Scenario {
  scenarioId: string;
  scenarioName: string;
  description?: string;
  status: 'DRAFT' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  createdAt: string;
  createdBy: string;
  parameters: ScenarioParameters;
  results?: ScenarioResults;
}

export interface ScenarioParameters {
  claimSelection: ClaimSelection;
  providerRateChanges?: ProviderRateChange[];
  benefitChanges?: BenefitChange[];
  networkChanges?: NetworkChange[];
}

export interface ClaimSelection {
  type: 'ALL' | 'DATE_RANGE' | 'PROVIDERS' | 'PROCEDURES';
  dateRange?: { start: string; end: string };
  providerNpis?: string[];
  procedureCodes?: string[];
}

export interface ProviderRateChange {
  providerNpi: string;
  providerName: string;
  currentRate: number;
  adjustment: { type: 'PERCENT' | 'FLAT'; value: number };
  newRate: number;
}

export interface ScenarioResults {
  scenarioId: string;
  summary: {
    claimsProcessed: number;
    baselineTotalCost: number;
    scenarioTotalCost: number;
    deltaTotalCost: number;
    deltaPercentage: number;
    memberImpact: number;
    planImpact: number;
  };
  breakdownByProvider: ProviderBreakdown[];
  memberImpactDistribution: MemberImpactBucket[];
}

export interface ProviderBreakdown {
  providerNpi: string;
  providerName: string;
  baselineCost: number;
  scenarioCost: number;
  delta: number;
}

export interface MemberImpactBucket {
  range: string; // "$0", "$1-$50", "$50-$100", "$100+"
  memberCount: number;
}
```

---

**END OF FRONTEND TDD**

---
