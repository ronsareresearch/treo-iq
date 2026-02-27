# TREO IQ Dashboard Design Document
**Version:** 1.0  
**Date:** February 7, 2026  
**Purpose:** Financial Decision Intelligence Dashboard

---

## Table of Contents

1. [Dashboard Philosophy](#dashboard-philosophy)
2. [Layout Structure](#layout-structure)
3. [Dashboard Sections Explained](#dashboard-sections-explained)
4. [UI Component Specifications](#ui-component-specifications)
5. [Data Visualization Guidelines](#data-visualization-guidelines)
6. [Interaction Patterns](#interaction-patterns)
7. [Technical Implementation Notes](#technical-implementation-notes)
8. [Mobile Responsive Design](#mobile-responsive-design)

---

## Dashboard Philosophy

This is a **financial decision intelligence** dashboard, not a population health tracker. Every metric serves one purpose: **drive strategic payment policy decisions with velocity and precision**.

### Core Principles

1. **Decision-First Design:** Every element answers "What decision should I make?" not "What happened?"
2. **Action-Oriented:** Every insight has an immediate action (button, scenario, drill-down)
3. **Executive Velocity:** Information density optimized for C-suite comprehension in <60 seconds
4. **Strategic Context:** Numbers mean nothing without negotiation leverage context

### What This Dashboard Does NOT Include

**Intentionally excluded:**
- Population health metrics (diabetes rates, readmissions, HEDIS scores)
  - *Why:* That's a clinical dashboard, not a financial decision dashboard
  
- Utilization management stats (prior auth approval rates, denial rates)
  - *Why:* UM teams have separate tools; CFOs care about financial impact of UM, not operational metrics

- Claims processing KPIs (adjudication speed, claims backlog)
  - *Why:* Operational metric, not strategic

- Network adequacy ratios, access metrics
  - *Why:* Compliance metric, not financial intelligence

**Design principle:** If it doesn't directly inform a payment policy decision worth >$100K, it doesn't belong on this dashboard.

---

## Layout Structure

```
┌────────────────────────────────────────────────────────────────────────┐
│  TREO IQ Dashboard                              [Date: Feb 7, 2026]    │
├────────────────────────────────────────────────────────────────────────┤
│                                                                         │
│  DECISION READINESS                                                     │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐        │
│  │ Payment         │  │ Contract        │  │ Data            │        │
│  │ Leakage         │  │ Scenarios       │  │ Confidence      │        │
│  │ $327K           │  │ 3 Active        │  │ 92%             │        │
│  │ Detected        │  │ Awaiting        │  │ Excellent       │        │
│  │                 │  │ Decision        │  │                 │        │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘        │
│                                                                         │
│  FINANCIAL EXPOSURE ANALYSIS                                            │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  Top 10 Providers by Payment Variance Opportunity               │  │
│  │  (Difference between contracted vs optimal rates)               │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │  Provider                   Current   Optimal  Δ        Action  │  │
│  │  Premier Cardiology         $12.3M   $10.8M  -$1.5M    [Model] │  │
│  │  Metro Hospital System       $8.7M    $9.2M  +$500K    [Model] │  │
│  │  Valley Orthopedics          $6.1M    $5.2M  -$900K    [Model] │  │
│  │  Advanced Surgery Center     $4.8M    $4.2M  -$600K    [Model] │  │
│  │  ...                                                             │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  CONTRACT NEGOTIATION PRIORITIES                  [Run Scenario →]     │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  Upcoming Contract Renewals (Next 90 Days)                       │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │  🔴 Premier Cardiology                    Expires: 3/15/26       │  │
│  │     Current: $12.3M/yr | Claims: 45K | Network: INN             │  │
│  │     Leakage: $127K detected | Opportunity: -$1.5M               │  │
│  │     [Model 5% Reduction] [Model Network Tier Change]            │  │
│  │                                                                   │  │
│  │  🟡 Valley Orthopedics                    Expires: 4/1/26        │  │
│  │     Current: $6.1M/yr | Claims: 23K | Network: INN              │  │
│  │     Leakage: $89K detected | Opportunity: -$900K                │  │
│  │     [Model Rate Scenarios]                                       │  │
│  │                                                                   │  │
│  │  🟡 Metro Hospital System                 Expires: 4/15/26       │  │
│  │     Current: $8.7M/yr | Claims: 67K | Network: INN              │  │
│  │     Leakage: None | Opportunity: +$500K (underpriced)           │  │
│  │     [Model Rate Increase]                                        │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  PAYMENT INTEGRITY ALERTS                                               │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  🔴 High-Impact Leakage (>$50K annual impact)                    │  │
│  │     CPT 99213 rate mismatch: $127K/year                          │  │
│  │     Affects: Premier Cardiology | 8,234 claims                   │  │
│  │     [Investigate] [Create Fix Scenario]                          │  │
│  │                                                                   │  │
│  │  🟡 Medium Leakage ($10K-$50K)                                   │  │
│  │     Network tier errors: 8 providers, $67K/year                  │  │
│  │     [Review Details]                                             │  │
│  │                                                                   │  │
│  │  💡 INSIGHT: Modifier logic failure on CPT 99214                │  │
│  │     Estimated impact: $89K/year                                  │  │
│  │     [Investigate]                                                │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  STRATEGIC COST DRIVERS                                                 │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  Procedure Codes Driving Cost Growth (YoY)                       │  │
│  │  (Targets for fee schedule optimization)                         │  │
│  ├──────────────────────────────────────────────────────────────────┤  │
│  │  Code    Description              Volume  Cost    Growth  Action│  │
│  │  99213   Office Visit - Est       47K    $4.2M   +12%    [Model]│  │
│  │  99214   Office Visit - Est       23K    $3.8M   +18%    [Model]│  │
│  │  27447   Knee Arthroplasty         1.2K  $3.1M   +24%    [Model]│  │
│  │  99285   ER Visit - High Severity  5.6K  $2.8M   +15%    [Model]│  │
│  │  93000   Electrocardiogram        12K    $1.9M   +8%     [Model]│  │
│  │  ...                                                             │  │
│  │  [Model Fee Schedule Changes for Top 5]                          │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  RECENT SCENARIO ACTIVITY                             [View All →]     │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  Q1 Contract Renewals - 5% Rate Reduction                        │  │
│  │  Impact: -$2.1M annual | Status: Awaiting approval               │  │
│  │  Created: 2/3/26 by J. Smith (CFO)                               │  │
│  │  [View Results] [Share with Team] [Approve & Execute]            │  │
│  │                                                                   │  │
│  │  Network Tier Change - Hospital X to OON                         │  │
│  │  Impact: -$4.3M annual | Status: In negotiation                  │  │
│  │  Created: 2/1/26 by M. Johnson (VP Network)                      │  │
│  │  [View Results] [Refine Scenario]                                │  │
│  │                                                                   │  │
│  │  Deductible Change - PPO Plan                                    │  │
│  │  Impact: -$1.8M annual | Status: Completed                       │  │
│  │  Created: 1/28/26 by J. Smith (CFO)                              │  │
│  │  [View Results] [Create Similar]                                 │  │
│  └──────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  AI-GENERATED INSIGHTS                                                  │
│  ┌──────────────────────────────────────────────────────────────────┐  │
│  │  💡 Premier Cardiology's rate is 18% above regional benchmark    │  │
│  │     for similar specialties. Consider modeling 10% reduction     │  │
│  │     during upcoming renewal (March 15).                          │  │
│  │     [Model This Scenario]                                        │  │
│  │                                                                   │  │
│  │  ⚠️ Valley Orthopedics contract expires in 3 weeks. No scenario  │  │
│  │     modeled yet. Current spend: $6.1M/year.                      │  │
│  │     [Create Renewal Scenario]                                    │  │
│  │                                                                   │  │
│  │  🎯 Quick Win: Fix all high-impact leakage for instant $327K     │  │
│  │     recovery. No member impact, no provider negotiation.         │  │
│  │     [Create Fix Scenario]                                        │  │
│  └──────────────────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## Dashboard Sections Explained

### 1. Decision Readiness (Top KPIs)

**Purpose:** Instant health check—what needs attention RIGHT NOW

**Metrics:**
- **Payment Leakage Detected:** Dollar amount of configuration errors found (drives urgency)
- **Contract Scenarios Awaiting Decision:** Count of modeled scenarios ready for exec review
- **Data Confidence Score:** Overall data quality (92% = "Excellent")

**Why these:** CFO needs to know: 
1. Am I losing money? 
2. What decisions are pending? 
3. Can I trust the data?

**Visual Design:**
- Large number display (48px font)
- Contextual label below (16px, gray)
- Color coding:
  - Leakage: Red (#EF4444) if >$200K, Yellow (#F59E0B) if $50K-$200K, Green (#10B981) if <$50K
  - Scenarios: Blue (#2563EB) with count badge
  - Data Confidence: Green if >90%, Yellow if 80-90%, Red if <80%

**Interactions:**
- Click Leakage card → navigate to `/leakage` page
- Click Scenarios card → navigate to `/scenarios` filtered by "Awaiting Decision"
- Click Data Confidence → navigate to `/data/quality`

---

### 2. Financial Exposure Analysis

**Purpose:** Where is the money? Show provider-level payment variance from optimal rates

**Key Insight:** Premier Cardiology shows -$1.5M opportunity = current rate is $1.5M higher than optimal benchmark

**Column Definitions:**
- **Provider:** Provider name + specialty (hover for NPI)
- **Current:** Annual spend based on actual paid amounts
- **Optimal:** Benchmark rate (regional median for specialty, adjusted for volume)
- **Δ (Delta):** Difference (negative = overpaying, positive = underpaying)
- **Action:** "Model" button to create instant scenario

**Sorting:**
- Default: Absolute value of delta (highest savings opportunity first)
- Clickable headers for alternative sorting

**Visual Design:**
- Delta column:
  - Negative values in red with ↓ arrow
  - Positive values in green with ↑ arrow
  - Font: Tabular numerics for alignment
- Action button: Small blue button "Model" that opens scenario wizard pre-filled

**Actions:**
- Click provider row → drill down to procedure-level detail
- Click "Model" button → opens scenario creation modal with:
  - Provider pre-selected
  - Suggested rate adjustment to reach optimal
  - Claims pre-filtered to this provider
  - One-click "Run Scenario"

**Why this matters:** During contract negotiation, CFO knows EXACT leverage point. "Our data shows you're $1.5M above market benchmark for comparable volume and outcomes."

---

### 3. Contract Negotiation Priorities

**Purpose:** Proactive renewal pipeline with embedded intelligence

**Design Philosophy:** Don't make CFO hunt for upcoming renewals. Surface them with decision-ready context.

**Each contract card shows:**
- **Urgency indicator:** 🔴 <30 days, 🟡 30-90 days, 🟢 >90 days
- **Provider name** (large, bold)
- **Expiration date** (right-aligned, visible)
- **Key metrics:**
  - Current annual spend
  - Claims volume (trailing 12 months)
  - Network status (INN, PRF, OON)
- **Intelligence layer:**
  - Leakage amount (immediate recovery opportunity)
  - Optimization opportunity (renegotiation leverage)
- **Quick action buttons:**
  - "Model 5% Reduction"
  - "Model Network Tier Change"
  - "Model Rate Scenarios" (opens wizard)

**Visual Design:**
- Card format with left border color-coded by urgency
- Two-column layout within card:
  - Left: Provider info + metrics
  - Right: Intelligence + actions
- Buttons: Secondary style (outlined) for quick actions

**Interactions:**
- Click card → expand to show detailed contract terms, claims breakdown, historical rate changes
- Click action button → opens scenario wizard with pre-filled parameters:
  - "Model 5% Reduction" → creates scenario with -5% rate adjustment
  - "Model Network Tier Change" → shows dropdown to select new tier
  - "Model Rate Scenarios" → full wizard with multiple parameter options

**Strategic value:** CFO walks into negotiation with Premier Cardiology knowing:
1. You're already overpaying us $127K due to config error
2. Your rates are $1.5M above optimal
3. Here's the impact of 5% reduction (already modeled, 60 seconds to update)

---

### 4. Payment Integrity Alerts

**Purpose:** Revenue recovery opportunities ranked by financial impact

**Alert Categories:**
- 🔴 **High-impact** (>$50K annual): Immediate action required
- 🟡 **Medium-impact** ($10K-$50K): Prioritize for next review cycle
- 🟢 **Low-impact** (<$10K): Monitor only (hidden by default, show on demand)
- 💡 **AI Insights:** Potential issues flagged by ML, not yet validated

**Each alert shows:**
- Alert type icon + priority color
- Brief description (e.g., "CPT 99213 rate mismatch")
- Estimated annual impact
- Affected entity (provider, procedure, plan)
- Claims count
- Action buttons: "Investigate" | "Create Fix Scenario"

**Key Feature: "Create Fix Scenario" button**
- Automatically generates scenario that corrects the leakage
- Shows member impact (usually $0 or minimal)
- Shows provider impact (reduced payment)
- CFO approves → IT implements fix with confidence
- Tracks ROI: "Leakage fixed via Scenario #127 on 2/15/26"

**Visual Design:**
- Accordion/collapsible format:
  - Collapsed: Show summary (type, impact, brief description)
  - Expanded: Show affected claims sample, root cause analysis, recommended fix
- Impact amount: Large, bold, color-coded
- Action buttons: Primary ("Create Fix Scenario"), Secondary ("Investigate")

**Interactions:**
- "Investigate" → navigate to `/leakage/:id` with full claim-level detail
- "Create Fix Scenario" → opens scenario wizard with fix pre-configured:
  - Example: CPT 99213 rate mismatch
  - Wizard shows: "Change fee schedule rate from $110.46 to $95.00"
  - Run scenario → shows impact (-$127K plan cost, $0 member impact)
- "Dismiss" option for false positives (with reason tracking)

**Why separate from scenarios:** 
- Leakage is **defensive** (stop bleeding)
- Scenarios are **offensive** (strategic optimization)
- Dashboard shows both, but treats differently

---

### 5. Strategic Cost Drivers

**Purpose:** Identify procedure codes ripe for fee schedule optimization

**Column Definitions:**
- **Code:** CPT/HCPCS procedure code
- **Description:** Plain-English service description
- **Volume:** Claim count (trailing 12 months)
- **Cost:** Total paid amount for this code
- **Growth:** YoY change (% and absolute $)
- **Action:** "Model" button for quick scenario creation

**Sorting:**
- Default: Growth % (highest growth first)
- Alternative: Cost (highest absolute cost first)

**Key Insight:** CPT 99213 (office visit) volume +12%, but also appeared in leakage alerts → **double optimization opportunity**
- Fix leakage: +$127K recovery
- Optimize rate: Additional savings potential

**Visual Design:**
- Table format with zebra striping
- Growth column:
  - Positive growth: Red with ↑ arrow (cost increase is bad)
  - Negative growth: Green with ↓ arrow (cost decrease is good)
- Highlight row if code also appears in leakage alerts (yellow background)

**Interactions:**
- Click row → drill down to provider-level breakdown for this code
- Click "Model" button → opens scenario wizard:
  - Pre-filled: Selected procedure code(s)
  - Suggested action: "Reduce rate by 10% to regional median"
  - Shows: Volume, current rate, proposed rate, savings
- "Model Fee Schedule Changes for Top 5" (bulk action) → creates single scenario with all 5 codes adjusted

**Strategic context:** 
Most CFOs don't know which procedure codes drive cost. This table tells them. 

It's not "you spent $47M on office visits" (backwards-looking). 

It's "CPT 99213 is growing 12% YoY and we're overpaying by 16%—here's the scenario to fix it." (forward-looking, actionable)

---

### 6. Recent Scenario Activity

**Purpose:** Decision momentum tracking + quick access to pending work

**Each scenario card shows:**
- **Scenario name** (user-defined)
- **Financial impact** (annual savings/cost)
- **Status:**
  - "Awaiting approval" (decision needed)
  - "In negotiation" (active deal)
  - "Completed" (implemented)
  - "Running" (processing)
- **Creator + timestamp** (attribution)
- **Action buttons:**
  - "View Results" → navigate to scenario details page
  - "Share with Team" → export PDF or send email
  - "Approve & Execute" → workflow trigger (Phase 2)
  - "Refine Scenario" → edit and re-run
  - "Create Similar" → clone parameters

**Visual Design:**
- Card format with left border color-coded by status:
  - Awaiting approval: Yellow (#F59E0B)
  - In negotiation: Blue (#2563EB)
  - Completed: Green (#10B981)
  - Running: Blue with animated pulse
- Impact amount: Large, bold, with +/- indicator
- Metadata (creator, date): Small, gray text

**Share with Team feature:**
Exports executive summary PDF with 3-slide deck:
1. **Slide 1:** Financial impact summary
   - Baseline vs. Scenario costs
   - Total delta
   - Breakdown: Member impact vs. Plan impact
2. **Slide 2:** Member impact distribution
   - Histogram of member liability changes
   - "X members see $0 change, Y members see $1-$50 increase..."
3. **Slide 3:** Provider impact breakdown
   - Table of affected providers with cost deltas
   - Key talking points for negotiation

**Interactions:**
- Click card → expand to show scenario parameters and key results inline
- "View Results" → navigate to `/scenarios/:id`
- "Share with Team" → modal with options:
  - Email to: [select recipients]
  - Format: PDF (default), CSV (claim-level detail), PowerPoint
  - Include: Executive summary, detailed results, claim-level data
- "Approve & Execute" → confirmation modal → triggers workflow:
  - Notify IT team to implement changes
  - Create audit trail
  - Schedule follow-up review (30 days post-implementation)

**Why this section:**
- Avoids "scenario graveyard" problem (modeled but forgotten)
- Surfaces decision bottlenecks (CFO sees 5 scenarios awaiting their approval)
- Tracks decision velocity (how fast are we moving from model → approval → implementation?)

---

### 7. AI-Generated Insights

**Purpose:** Proactive intelligence that CFOs didn't know to ask for

**Insight Types:**

1. **Negotiation Opportunity:**
   ```
   💡 Premier Cardiology's rate is 18% above regional benchmark 
      for similar specialties. Consider modeling 10% reduction 
      during upcoming renewal (March 15).
      [Model This Scenario]
   ```
   - Triggers: Provider rate >15% above benchmark + contract expiring <90 days
   - Action: One-click scenario creation

2. **Risk Alert:**
   ```
   ⚠️ Valley Orthopedics contract expires in 3 weeks. No scenario 
      modeled yet. Current spend: $6.1M/year.
      [Create Renewal Scenario]
   ```
   - Triggers: Contract expiring <30 days + no active scenario for this provider
   - Action: Opens scenario wizard with provider pre-selected

3. **Quick Win:**
   ```
   🎯 Quick Win: Fix all high-impact leakage for instant $327K 
      recovery. No member impact, no provider negotiation.
      [Create Fix Scenario]
   ```
   - Triggers: Leakage total >$200K + no fix scenario created
   - Action: Bulk scenario creation to fix all detected issues

4. **Strategic Pattern:**
   ```
   📊 CPT 99213 and 99214 (office visits) show 12% and 18% cost 
      growth respectively. Combined opportunity: $8M annual spend. 
      Consider fee schedule optimization.
      [Model Combined Scenario]
   ```
   - Triggers: Multiple related codes with high growth + high spend
   - Action: Creates scenario with multiple procedure codes adjusted together

**AI Logic (Backend):**
- Runs nightly batch analysis
- Uses rules engine + ML pattern detection:
  - Provider rate variance >15% above/below benchmark
  - Contract expiration <90 days without scenario
  - High-growth procedure codes (>10% YoY)
  - Leakage total >$100K unaddressed
- Ranks insights by potential financial impact
- Surfaces top 3-5 on dashboard

**Visual Design:**
- Card format with icon + insight text
- Action button (blue, primary style)
- Dismissible (X button) if user disagrees or already acted
- Tracks dismissal reasons (user feedback for AI improvement)

**Interactions:**
- Action button → opens scenario wizard with parameters pre-filled based on insight
- Dismiss (X) → modal asks "Why dismiss?"
  - Already addressed
  - Not relevant
  - Disagree with recommendation
  - Other (free text)
- Tracks click-through rate, scenario creation rate, dismissal reasons for AI tuning

**Why this matters:**
Shifts platform from reactive ("I need to model X") to proactive ("Here's what you should model based on your data patterns"). CFO doesn't need to be claims data expert—AI surfaces the opportunities.

---

## UI Component Specifications

### Color Palette

**Primary Colors:**
- **Action Blue:** `#2563EB` (buttons, links, active states)
- **Success Green:** `#10B981` (positive outcomes, completed status)
- **Warning Yellow:** `#F59E0B` (caution, moderate priority)
- **Danger Red:** `#EF4444` (urgent, negative impact, errors)
- **Neutral Gray:** `#6B7280` (secondary text, borders)

**Background Colors:**
- **Page Background:** `#F9FAFB` (off-white, reduces eye strain)
- **Card Background:** `#FFFFFF` (white)
- **Hover State:** `#F3F4F6` (light gray)

**Semantic Colors:**
- **Financial Loss (Overpaying):** Red `#EF4444`
- **Financial Gain (Underpaying/Savings):** Green `#10B981`
- **Data Quality High:** Green `#10B981`
- **Data Quality Medium:** Yellow `#F59E0B`
- **Data Quality Low:** Red `#EF4444`

### Typography

**Font Family:** `Inter` (sans-serif, excellent readability at all sizes)

**Font Sizes:**
- **Page Title:** 32px (semi-bold)
- **Section Header:** 24px (semi-bold)
- **Card Title:** 18px (semi-bold)
- **Body Text:** 16px (regular)
- **Secondary Text:** 14px (regular)
- **Small Text:** 12px (regular)
- **Large Numbers (KPI):** 48px (semi-bold, tabular numerics)

**Line Heights:**
- Headers: 1.2
- Body: 1.5
- Small text: 1.4

### Spacing System

**Base Unit:** 4px (Tailwind's spacing scale)

**Common Spacings:**
- **Component padding:** 16px (4 units)
- **Section spacing:** 32px (8 units)
- **Card gap:** 24px (6 units)
- **Element margin:** 8px (2 units)

### Component Library

#### 1. KPI Card

**Variant: Decision Readiness**

```tsx
<KPICard
  icon="💰" // or icon component
  label="Payment Leakage"
  value="$327K"
  subtitle="Detected"
  status="danger" // danger, warning, success
  onClick={() => navigate('/leakage')}
/>
```

**Visual Specs:**
- Width: 280px
- Height: 140px
- Border radius: 8px
- Box shadow: `0 1px 3px rgba(0, 0, 0, 0.1)`
- Hover: `box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1)` + cursor pointer
- Icon: 32px, top-left
- Value: 48px, center-aligned, tabular numerics
- Label: 14px, gray, below value
- Subtitle: 12px, lighter gray, below label

**States:**
- Default: White background
- Hover: Slight shadow lift
- Clicked: Brief scale animation (0.98x)

**Color Coding by Status:**
- `danger`: Red icon + red value
- `warning`: Yellow icon + yellow value
- `success`: Green icon + green value
- `neutral`: Blue icon + blue value

---

#### 2. Data Table (Provider Exposure, Cost Drivers)

**Variant: Financial Exposure**

```tsx
<DataTable
  columns={[
    { key: 'provider', label: 'Provider', sortable: true },
    { key: 'current', label: 'Current', sortable: true, format: 'currency' },
    { key: 'optimal', label: 'Optimal', sortable: true, format: 'currency' },
    { key: 'delta', label: 'Δ', sortable: true, format: 'currency', colorCode: true },
    { key: 'action', label: 'Action', render: (row) => <ActionButton row={row} /> }
  ]}
  data={providerData}
  defaultSort={{ key: 'delta', direction: 'desc' }}
  rowsPerPage={10}
/>
```

**Visual Specs:**
- Header row: Background `#F3F4F6`, border-bottom `#E5E7EB`
- Body rows: Zebra striping (alternating white / `#F9FAFB`)
- Row height: 56px
- Cell padding: 16px horizontal, 12px vertical
- Hover row: Background `#F3F4F6`
- Sortable column: Arrow icon on hover

**Delta Column Color Coding:**
- Negative (overpaying): Red text `#EF4444` + ↓ icon
- Positive (underpaying): Green text `#10B981` + ↑ icon
- Zero: Gray text `#6B7280`

**Action Button:**
- Small button (32px height)
- Blue outline (secondary style)
- Text: "Model"
- Hover: Filled blue background

**Responsive:**
- Desktop (>1280px): Show all columns
- Tablet (768-1280px): Hide "Optimal" column, show in row expansion
- Mobile (<768px): Card layout instead of table

---

#### 3. Contract Card (Negotiation Priorities)

**Structure:**

```tsx
<ContractCard
  provider="Premier Cardiology"
  expirationDate="2026-03-15"
  urgency="high" // high (<30 days), medium (30-90), low (>90)
  metrics={{
    annualSpend: 12300000,
    claimsVolume: 45000,
    networkStatus: 'INN'
  }}
  intelligence={{
    leakage: 127000,
    opportunity: -1500000
  }}
  actions={[
    { label: 'Model 5% Reduction', onClick: () => createScenario('rate', -5) },
    { label: 'Model Network Tier Change', onClick: () => createScenario('tier') }
  ]}
/>
```

**Visual Specs:**
- Width: Full width (responsive)
- Min-height: 140px
- Border: Left border 4px solid (red/yellow/green based on urgency)
- Border radius: 8px
- Box shadow: `0 1px 3px rgba(0, 0, 0, 0.1)`
- Padding: 20px

**Layout:**
- Top row: Provider name (left, 18px bold) + Expiration date (right, 14px)
- Middle row: Metrics (3 columns, 14px)
  - Annual spend | Claims | Network status
- Intelligence row: Leakage and Opportunity (14px, color-coded)
  - Leakage: Red if >$50K, yellow if $10K-$50K
  - Opportunity: Red if negative (overpaying), green if positive
- Bottom row: Action buttons (side-by-side)

**Urgency Color Coding:**
- 🔴 High (<30 days): Red border `#EF4444`
- 🟡 Medium (30-90 days): Yellow border `#F59E0B`
- 🟢 Low (>90 days): Green border `#10B981`

**Interactions:**
- Entire card: Clickable (expand to show contract details)
- Action buttons: Independent click handlers
- Hover: Shadow lift

**Expanded State:**
Shows additional contract details:
- Contract start date
- Rate history (last 3 years)
- Top 5 procedures by spend
- Claims trend (sparkline chart)
- Full contract terms link

---

#### 4. Alert Card (Payment Integrity)

**Structure:**

```tsx
<AlertCard
  severity="high" // high, medium, low
  type="leakage" // leakage, insight, risk
  title="CPT 99213 rate mismatch"
  impact={127000} // annual $
  description="Fee schedule rate for CPT 99213 appears incorrect..."
  affectedEntity="Premier Cardiology"
  claimsCount={8234}
  actions={[
    { label: 'Investigate', onClick: () => navigate('/leakage/123') },
    { label: 'Create Fix Scenario', onClick: () => createFixScenario('123') }
  ]}
  dismissible={true}
  onDismiss={(reason) => dismissAlert('123', reason)}
/>
```

**Visual Specs:**
- Width: Full width
- Min-height: 100px
- Border-left: 4px solid (color by severity)
- Border radius: 8px
- Background: White
- Padding: 16px

**Icon + Severity:**
- 🔴 High: Red `#EF4444`
- 🟡 Medium: Yellow `#F59E0B`
- 💡 Insight: Blue `#2563EB`
- ⚠️ Risk: Orange `#F97316`

**Layout:**
- Left: Icon (24px)
- Center: Content
  - Title (16px, semi-bold)
  - Impact (18px, bold, color-coded)
  - Description (14px, gray)
  - Metadata (12px, light gray): Affected entity, claims count
- Right: Actions (button group)

**Collapsible:**
- Default: Collapsed (show title, impact, brief description)
- Expanded: Show full details:
  - Root cause analysis
  - Sample claims table (5 rows)
  - Recommended fix
  - Historical context

**Interactions:**
- Click card → toggle expand/collapse
- Action buttons → independent handlers
- Dismiss (X icon, top-right) → confirmation modal
  - "Why dismiss this alert?"
  - Options: Already addressed, Not relevant, Disagree, Other
  - Tracks dismissal for AI feedback

---

#### 5. Scenario Activity Card

**Structure:**

```tsx
<ScenarioCard
  name="Q1 Contract Renewals - 5% Rate Reduction"
  impact={-2100000} // negative = savings
  status="awaiting_approval" // awaiting_approval, in_negotiation, completed, running
  creator="J. Smith (CFO)"
  createdAt="2026-02-03"
  actions={[
    { label: 'View Results', onClick: () => navigate('/scenarios/456') },
    { label: 'Share with Team', onClick: () => shareScenario('456') },
    { label: 'Approve & Execute', onClick: () => approveScenario('456'), primary: true }
  ]}
/>
```

**Visual Specs:**
- Width: Full width
- Height: 120px
- Border-left: 4px solid (color by status)
- Border radius: 8px
- Background: White
- Padding: 16px

**Status Color Coding:**
- Awaiting approval: Yellow `#F59E0B`
- In negotiation: Blue `#2563EB`
- Completed: Green `#10B981`
- Running: Blue with animated pulse

**Layout:**
- Top row: Scenario name (16px, semi-bold)
- Middle row: 
  - Impact (24px, bold, color-coded: green if negative/savings, red if positive/cost)
  - Status badge (12px, uppercase, background color-coded)
- Bottom row:
  - Creator + date (12px, gray)
  - Action buttons (right-aligned)

**Action Buttons:**
- "View Results": Secondary (outlined)
- "Share with Team": Secondary
- "Approve & Execute": Primary (blue, filled) - only for "awaiting_approval" status

**Share Modal:**
```
Share Scenario: Q1 Contract Renewals - 5% Rate Reduction

Email to:
[Select recipients: CFO, VP Network, Actuarial Director...]

Format:
○ PDF Executive Summary (recommended)
○ CSV Claim-level Detail
○ PowerPoint Presentation

Include:
☑ Financial impact summary
☑ Member impact distribution
☑ Provider impact breakdown
☐ Detailed claim-level data

[Cancel] [Send]
```

---

#### 6. Insight Card (AI-Generated)

**Structure:**

```tsx
<InsightCard
  type="opportunity" // opportunity, risk, quick_win, pattern
  icon="💡"
  title="Premier Cardiology's rate is 18% above regional benchmark"
  description="Consider modeling 10% reduction during upcoming renewal (March 15)."
  action={{
    label: 'Model This Scenario',
    onClick: () => createScenarioFromInsight('insight_123')
  }}
  dismissible={true}
  onDismiss={(reason) => dismissInsight('insight_123', reason)}
/>
```

**Visual Specs:**
- Width: Full width
- Min-height: 80px
- Border: 1px solid `#E5E7EB`
- Border radius: 8px
- Background: `#F9FAFB` (light gray, different from alerts)
- Padding: 16px

**Layout:**
- Left: Icon (32px)
- Center: Content
  - Title (16px, semi-bold)
  - Description (14px, gray)
- Right: Action button

**Insight Types:**
- 💡 Opportunity: Blue icon
- ⚠️ Risk: Orange icon
- 🎯 Quick Win: Green icon
- 📊 Pattern: Purple icon

**Action Button:**
- Primary style (blue, filled)
- Text varies by insight type
- Creates scenario with pre-filled parameters

**Dismiss:**
- X icon (top-right corner)
- Same dismissal modal as Alert Card

---

### Button Styles

**Primary Button:**
```css
background: #2563EB;
color: white;
padding: 10px 20px;
border-radius: 6px;
font-size: 14px;
font-weight: 600;
```
- Hover: Darker blue `#1E40AF`
- Active: Even darker `#1E3A8A`
- Disabled: Gray `#D1D5DB`, cursor not-allowed

**Secondary Button:**
```css
background: white;
color: #2563EB;
border: 1px solid #2563EB;
padding: 10px 20px;
border-radius: 6px;
font-size: 14px;
font-weight: 600;
```
- Hover: Background `#EFF6FF` (light blue)
- Active: Background `#DBEAFE`

**Danger Button:**
```css
background: #EF4444;
color: white;
padding: 10px 20px;
border-radius: 6px;
font-size: 14px;
font-weight: 600;
```
- Used for destructive actions (delete scenario, dismiss alert)

**Small Button:**
- Same styles, but:
  - Padding: `6px 12px`
  - Font size: `12px`
  - Height: `32px`

---

### Icon System

**Source:** Heroicons (outline for general UI, solid for alerts/status)

**Common Icons:**
- Navigation: `ChevronRightIcon`, `ChevronDownIcon`
- Actions: `PlayIcon` (run scenario), `PencilIcon` (edit), `TrashIcon` (delete)
- Status: `CheckCircleIcon` (complete), `ClockIcon` (pending), `XCircleIcon` (failed)
- Alerts: `ExclamationTriangleIcon` (warning), `InformationCircleIcon` (info)
- Data: `ChartBarIcon`, `TableCellsIcon`, `DocumentTextIcon`

**Size:**
- Small: 16px
- Medium: 24px (default)
- Large: 32px (KPI cards, insight cards)

**Color:**
- Inherit from parent (usually gray `#6B7280`)
- Override for semantic meaning (red for danger, green for success)

---

## Data Visualization Guidelines

### Chart Types

#### 1. Histogram (Member Impact Distribution)

**Use case:** Show how many members fall into each cost impact bucket

**Library:** Recharts `<BarChart>`

**Design Specs:**
```tsx
<BarChart data={memberImpactData} width={600} height={300}>
  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
  <XAxis 
    dataKey="range" 
    label={{ value: 'Member Cost Change', position: 'insideBottom', offset: -5 }}
  />
  <YAxis 
    label={{ value: 'Number of Members', angle: -90, position: 'insideLeft' }}
  />
  <Tooltip />
  <Bar dataKey="count" fill="#2563EB" />
</BarChart>
```

**Data Format:**
```javascript
[
  { range: '$0', count: 127493 },
  { range: '$1-$50', count: 189234 },
  { range: '$51-$100', count: 30556 },
  { range: '$100+', count: 5234 }
]
```

**Color:** Single color (blue `#2563EB`)

**Axis:**
- X-axis: Member cost change buckets
- Y-axis: Count of members

**Tooltip:** Show exact count on hover

---

#### 2. Bar Chart (Leakage by Type)

**Use case:** Compare leakage amounts across different anomaly types

**Design Specs:**
```tsx
<BarChart data={leakageByType} width={800} height={400}>
  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
  <XAxis dataKey="type" />
  <YAxis 
    label={{ value: 'Leakage Amount ($)', angle: -90, position: 'insideLeft' }}
    tickFormatter={(value) => `$${value / 1000}K`}
  />
  <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
  <Bar dataKey="amount" fill="#EF4444" />
</BarChart>
```

**Data Format:**
```javascript
[
  { type: 'Fee Schedule', amount: 127000 },
  { type: 'Modifier Logic', amount: 89000 },
  { type: 'Network Tier', amount: 67000 },
  { type: 'Auth Bypass', amount: 44000 }
]
```

**Color:** Red `#EF4444` (leakage is bad)

**Interaction:** Click bar → filter alert table by type

---

#### 3. Sparkline (Claims Trend in Contract Card)

**Use case:** Show claims volume trend over time in compact space

**Design Specs:**
```tsx
<SparklineChart 
  data={claimsTrend} 
  width={120} 
  height={40}
  stroke="#2563EB"
  strokeWidth={2}
/>
```

**Data Format:**
```javascript
[
  { month: 'Jan', volume: 3567 },
  { month: 'Feb', volume: 3689 },
  { month: 'Mar', volume: 3821 },
  // ... 12 months
]
```

**No axes, no labels** - just the trend line

**Color:** Blue `#2563EB`

**Placement:** Inside contract card, next to claims volume metric

---

#### 4. Donut Chart (Data Confidence Breakdown)

**Use case:** Show data quality by data type

**Design Specs:**
```tsx
<PieChart width={200} height={200}>
  <Pie
    data={dataQualityBreakdown}
    dataKey="score"
    nameKey="dataType"
    cx="50%"
    cy="50%"
    innerRadius={60}
    outerRadius={80}
    label
  >
    {dataQualityBreakdown.map((entry, index) => (
      <Cell key={`cell-${index}`} fill={getQualityColor(entry.score)} />
    ))}
  </Pie>
  <Tooltip />
</PieChart>
```

**Data Format:**
```javascript
[
  { dataType: 'Claims', score: 95 },
  { dataType: 'Enrollment', score: 89 },
  { dataType: 'Provider', score: 92 },
  { dataType: 'Benefits', score: 98 }
]
```

**Color Function:**
```javascript
function getQualityColor(score) {
  if (score >= 90) return '#10B981'; // Green
  if (score >= 80) return '#F59E0B'; // Yellow
  return '#EF4444'; // Red
}
```

**Center Text:** Overall score (92%)

---

### Chart Design Principles

1. **Minimal decoration:** No 3D effects, no gradients, no drop shadows
2. **High contrast:** Text and lines must be readable against background
3. **Color with purpose:** Use color to encode meaning, not decoration
4. **Accessible:** WCAG AA compliant contrast ratios
5. **Responsive:** Charts resize gracefully on different screen sizes
6. **Performant:** Render <500ms even with 10K data points

---

### Data Formatting

**Currency:**
```javascript
// Large amounts: Use K/M abbreviation
$2,100,000 → $2.1M
$327,000 → $327K
$89 → $89

// Negative (savings): Show with minus sign
-$2,100,000 → -$2.1M (green)

// Positive (cost): Show with plus sign
+$500,000 → +$500K (red)
```

**Percentages:**
```javascript
0.12 → 12%
0.05 → 5%
-0.18 → -18% (green if cost decrease)
```

**Large Numbers:**
```javascript
1,234,567 → 1.2M
45,000 → 45K
8,234 → 8.2K
```

**Dates:**
```javascript
// Short form (tables, cards)
2026-02-07 → 2/7/26

// Medium form (dashboard header)
2026-02-07 → Feb 7, 2026

// Long form (scenario details)
2026-02-07 → Friday, February 7, 2026
```

**Tabular Numerics:**
All number columns in tables use `font-variant-numeric: tabular-nums` for alignment

---

## Interaction Patterns

### Dashboard Load Sequence

**Goal:** Progressive enhancement - show critical data first, load details asynchronously

**Load Order:**
1. **Instant (<100ms):** Page shell, navigation, section headers
2. **Fast (<500ms):** KPI cards (Decision Readiness) - cached data acceptable
3. **Medium (<1000ms):** Tables (Financial Exposure, Cost Drivers) - first 10 rows
4. **Background (<2000ms):** Charts, insights, scenario cards
5. **Lazy:** Expanded details, drill-downs (load on demand)

**Loading States:**
- KPI cards: Skeleton with pulsing gray boxes
- Tables: Skeleton rows (5 rows)
- Charts: Spinner centered in chart area
- Entire sections: Shimmer effect

**Example Loading Skeleton:**
```
┌─────────────────┐
│ ▓▓▓▓▓▓▓▓        │  ← Pulsing gray box
│ ▓▓▓▓▓▓          │
│                 │
└─────────────────┘
```

---

### Hover States

**Interactive Elements:**
- **Cards:** Shadow lift (`box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1)`)
- **Table rows:** Background color change (`#F3F4F6`)
- **Buttons:** 
  - Primary: Darker background
  - Secondary: Light background fill
- **Links:** Underline appears
- **Chart elements:** Tooltip appears

**Cursor Changes:**
- Clickable: `cursor: pointer`
- Drag-and-drop: `cursor: move`
- Disabled: `cursor: not-allowed`

---

### Click Actions

**Primary Actions (high frequency):**
- **Create Scenario:** Opens scenario wizard modal (3-step)
- **View Results:** Navigate to scenario details page
- **Model [quick action]:** Opens pre-filled scenario wizard

**Secondary Actions:**
- **Share:** Opens share modal (email, PDF, PowerPoint)
- **Export:** Downloads CSV/Excel immediately (no modal)
- **Investigate:** Navigate to leakage details page
- **Dismiss:** Opens dismissal reason modal

**Destructive Actions (low frequency, high risk):**
- **Delete Scenario:** Confirmation modal
  - "Are you sure you want to delete this scenario?"
  - "This action cannot be undone."
  - [Cancel] [Delete]

---

### Drill-Down Pattern

**Scenario:**
CFO sees "Premier Cardiology: -$1.5M opportunity" in Financial Exposure table

**Click Flow:**
1. **Click provider row** → Modal opens (or page navigate)
2. **Modal content:**
   - Provider header (name, NPI, network status)
   - Annual spend trend (sparkline)
   - **Procedure-level breakdown table:**
     ```
     Code    Description          Volume  Current   Optimal   Δ
     99213   Office Visit - Est   12.3K   $110.46   $95.00   -$15.46
     99214   Office Visit - Est    5.6K   $168.32  $155.00   -$13.32
     ...
     ```
   - **Action buttons:**
     - "Model Scenario" (blue, primary)
     - "View Full Contract" (link)
     - "Export Details" (CSV)
3. **Click "Model Scenario"** → Opens scenario wizard with:
   - Provider pre-selected: Premier Cardiology
   - Claims pre-filtered: All claims for this provider
   - Suggested adjustment: "Reduce all rates to optimal benchmark"
   - One-click "Run Scenario"

**Breadcrumb Navigation:**
```
Dashboard > Financial Exposure > Premier Cardiology
```

---

### Scenario Creation Fast Path

**Goal:** From insight to modeled scenario in <60 seconds

**Example: Contract Renewal**

1. **Dashboard:** Contract Negotiation Priorities section
   - See: "🔴 Premier Cardiology | Expires: 3/15/26"
   - Click: "Model 5% Reduction"

2. **Scenario Wizard (Modal):**
   ```
   Create Scenario: Premier Cardiology - 5% Rate Reduction
   
   Claims Selection:
   ☑ All claims for Premier Cardiology (45,623 claims)
   
   Parameters:
   Provider: Premier Cardiology (NPI: 1234567890)
   Rate Adjustment: -5% ▼  [or enter custom %]
   
   Expected Impact: ~$615K annual savings (estimated)
   Processing Time: ~35 seconds
   
   [Cancel]  [Run Scenario]
   ```

3. **Click "Run Scenario":**
   - Modal shows progress bar
   - Estimates completion (35 seconds)
   - Shows real-time progress updates

4. **Completion (35 seconds later):**
   - Modal updates to show results summary:
     ```
     Scenario Complete!
     
     Impact: -$627K annual savings
     Claims Processed: 45,623
     Member Impact: +$12K (minimal)
     
     [View Full Results]  [Share with Team]  [Create Similar]
     ```

5. **Click "View Full Results":**
   - Navigate to `/scenarios/:id`
   - Full breakdown, charts, drill-down

**Total time from dashboard to results:** <90 seconds

---

### Bulk Actions

**Use Case:** "Model Fee Schedule Changes for Top 5" button in Cost Drivers section

**Flow:**
1. **Click button** → Opens scenario wizard
2. **Wizard pre-filled:**
   ```
   Create Scenario: Fee Schedule Optimization - Top 5 Codes
   
   Procedure Codes Selected:
   ☑ 99213 (Office Visit) - Current avg: $110.46 → Proposed: $95.00 (-14%)
   ☑ 99214 (Office Visit) - Current avg: $168.32 → Proposed: $155.00 (-8%)
   ☑ 27447 (Knee Surgery) - Current avg: $2,543.21 → Proposed: $2,300.00 (-10%)
   ☑ 99285 (ER Visit) - Current avg: $456.78 → Proposed: $420.00 (-8%)
   ☑ 93000 (ECG) - Current avg: $67.89 → Proposed: $60.00 (-12%)
   
   Expected Impact: ~$3.2M annual savings
   
   [Adjust Rates Individually]  [Cancel]  [Run Scenario]
   ```

3. **User options:**
   - Accept pre-filled rates → Run scenario
   - Adjust individual rates → Modify → Run scenario
   - Cancel → Return to dashboard

---

### Responsive Interactions

**Desktop (>1280px):**
- Hover states active
- Right-click context menus (advanced users)
- Keyboard shortcuts enabled

**Tablet (768-1280px):**
- Touch-friendly targets (min 44x44px)
- No hover states (tap instead)
- Swipe gestures for tables (horizontal scroll)

**Mobile (<768px):**
- Stack sections vertically
- Collapsible sections (accordion)
- Bottom sheet modals (instead of centered modals)
- Simplified tables (card layout)

---

## Technical Implementation Notes

### Data Refresh Strategy

**Real-Time (WebSocket or polling every 2-5 seconds):**
- Scenario status updates (when scenario is running)
- Progress bars

**Near Real-Time (polling every 5 minutes):**
- Payment integrity alerts
- AI-generated insights

**Periodic (refresh every 15 minutes):**
- Dashboard KPI cards
- Contract priorities

**Daily (nightly batch):**
- Financial exposure analysis
- Strategic cost drivers
- Data quality scores

**On-Demand (user-triggered):**
- Drill-down details
- Scenario results
- Export files

---

### Caching Strategy

**Browser Cache (localStorage):**
- User preferences (default filters, sort order)
- Dismissed insights/alerts (avoid re-showing)
- Recent searches

**Application Cache (React Query):**
- Dashboard data: 15-minute TTL
- Provider data: 4-hour TTL (changes slowly)
- Scenario results: No cache (always fresh)
- Reference data (codes, plan names): 24-hour TTL

**CDN Cache:**
- Static assets (images, CSS, JS): Aggressive caching
- API responses: No caching (use app-level cache instead)

---

### Performance Targets

**Page Load:**
- First Contentful Paint (FCP): <1 second
- Time to Interactive (TTI): <2 seconds
- Largest Contentful Paint (LCP): <2.5 seconds

**Interactions:**
- Button click response: <200ms
- Table sort: <300ms
- Chart render: <500ms
- Modal open: <100ms

**Data Operations:**
- Dashboard initial load: <1.5 seconds (with loading skeletons)
- Scenario creation: <10 seconds end-to-end
- Export CSV: <2 seconds (for 10K rows)

---

### Error Handling

**API Errors:**

**Network timeout:**
```
⚠️ Unable to load data. Please check your connection.
[Retry]
```

**Server error (500):**
```
❌ Something went wrong on our end. Our team has been notified.
Error ID: #123456
[Contact Support]  [Retry]
```

**Authorization error (403):**
```
🔒 You don't have permission to perform this action.
Contact your administrator to request access.
```

**Data validation error:**
```
⚠️ Invalid input: Rate adjustment must be between -50% and +50%
```

**Visual Design:**
- Toast notification (bottom-right)
- Auto-dismiss after 5 seconds (except for critical errors)
- Color: Red for errors, yellow for warnings, blue for info

---

### Accessibility (a11y)

**Keyboard Navigation:**
- All interactive elements accessible via Tab
- Enter/Space to activate buttons
- Escape to close modals
- Arrow keys for table/list navigation

**Screen Reader Support:**
- Semantic HTML (`<table>`, `<button>`, `<nav>`)
- ARIA labels for icons
- ARIA live regions for dynamic content (scenario progress)
- Alt text for charts (text alternative)

**Color Contrast:**
- Text: 4.5:1 minimum (WCAG AA)
- UI components: 3:1 minimum
- Charts: Use patterns in addition to color (for color-blind users)

**Focus Indicators:**
- Visible focus ring (2px solid blue)
- High contrast mode compatible

**Chart Accessibility:**
- Provide text summary below chart
- Data table alternative (hidden by default, accessible via screen reader)
- Example: "Member impact distribution: 127,493 members see no change, 189,234 see $1-$50 increase..."

---

## Mobile Responsive Design

### Breakpoints

- **Desktop Large:** >1920px
- **Desktop:** 1280px - 1920px
- **Laptop:** 1024px - 1280px
- **Tablet:** 768px - 1024px
- **Mobile Large:** 640px - 768px
- **Mobile:** <640px

---

### Mobile Dashboard Layout (iPhone/Android)

**Goal:** Prioritize decision readiness, hide low-value details

```
┌─────────────────────────────────┐
│ TREO IQ        [☰ Menu] [User] │
├─────────────────────────────────┤
│                                 │
│ DECISION READINESS              │
│ (Horizontal scroll, swipe)      │
│ ┌──────┐ ┌──────┐ ┌──────┐     │
│ │$327K │ │ 3    │ │ 92%  │ →   │
│ │Leak  │ │Active│ │Data  │     │
│ └──────┘ └──────┘ └──────┘     │
│                                 │
│ CONTRACT PRIORITIES      [All→]│
│ ┌───────────────────────────┐  │
│ │ 🔴 Premier Cardiology     │  │
│ │ Exp: 3/15 | $12.3M        │  │
│ │ [Model Scenario]          │  │
│ └───────────────────────────┘  │
│ (Show top 3, collapse others)  │
│                                 │
│ PAYMENT ALERTS          [All→] │
│ ┌───────────────────────────┐  │
│ │ 🔴 CPT 99213: $127K       │  │
│ │ [Fix Scenario]            │  │
│ └───────────────────────────┘  │
│                                 │
│ RECENT SCENARIOS        [All→] │
│ ┌───────────────────────────┐  │
│ │ Q1 Renewals: -$2.1M       │  │
│ │ [View]                    │  │
│ └───────────────────────────┘  │
│                                 │
│ (Financial Exposure hidden -   │
│  accessible via "All Data" tab)│
│                                 │
└─────────────────────────────────┘
```

**Mobile Optimizations:**
1. **Horizontal scroll for KPIs:** Swipe to see all 3 cards
2. **Collapse sections:** Show top 3 items, "View All" link for rest
3. **Single-column layout:** Stack all sections vertically
4. **Simplified tables:** Convert to card layout
5. **Bottom sheet modals:** Slide up from bottom (native feel)
6. **Touch targets:** Minimum 44x44px for buttons

---

### Tablet Dashboard Layout (iPad Pro)

**Goal:** Hybrid layout - more density than mobile, less than desktop

```
┌─────────────────────────────────────────────────┐
│ TREO IQ Dashboard              [Date: Feb 7]    │
├─────────────────────────────────────────────────┤
│                                                  │
│ DECISION READINESS (3 cards side-by-side)       │
│ ┌──────────┐  ┌──────────┐  ┌──────────┐       │
│ │ $327K    │  │ 3 Active │  │ 92% Data │       │
│ │ Leakage  │  │ Scenarios│  │ Quality  │       │
│ └──────────┘  └──────────┘  └──────────┘       │
│                                                  │
│ 2-COLUMN LAYOUT                                 │
│ ┌──────────────────┐ ┌───────────────────────┐ │
│ │ CONTRACT         │ │ PAYMENT ALERTS        │ │
│ │ PRIORITIES       │ │                       │ │
│ │                  │ │ 🔴 CPT 99213: $127K   │ │
│ │ 🔴 Premier Card  │ │ 🟡 Network: $67K      │ │
│ │ [Model]          │ │                       │ │
│ │                  │ │ AI INSIGHTS           │ │
│ │ 🟡 Valley Ortho  │ │                       │ │
│ │ [Model]          │ │ 💡 Renewal deadline   │ │
│ └──────────────────┘ └───────────────────────┘ │
│                                                  │
│ FINANCIAL EXPOSURE (simplified table)           │
│ ┌──────────────────────────────────────────────┐│
│ │ Provider            Current   Δ      [Model] ││
│ │ Premier Cardiology  $12.3M   -$1.5M  [Model] ││
│ │ Metro Hospital      $8.7M    +$500K  [Model] ││
│ │ ...                                          ││
│ └──────────────────────────────────────────────┘│
│                                                  │
└─────────────────────────────────────────────────┘
```

**Tablet Optimizations:**
1. **2-column layout:** Utilize landscape width
2. **Simplified tables:** Hide "Optimal" column (show in drill-down)
3. **Touch-friendly:** All targets 44x44px minimum
4. **Gesture support:** Swipe to dismiss alerts/insights
5. **Split-view modals:** Use 60% width modals (not full-screen)

---

### Responsive Tables

**Desktop:**
```
Provider             Current   Optimal   Δ         Action
Premier Cardiology   $12.3M    $10.8M   -$1.5M    [Model]
Metro Hospital       $8.7M     $9.2M    +$500K    [Model]
```

**Tablet:**
```
Provider             Current   Δ         Action
Premier Cardiology   $12.3M   -$1.5M    [Model]
Metro Hospital       $8.7M    +$500K    [Model]
(Tap row to see "Optimal" in expanded view)
```

**Mobile (Card Layout):**
```
┌─────────────────────────────┐
│ Premier Cardiology          │
│ Current: $12.3M             │
│ Opportunity: -$1.5M         │
│ [Model Scenario]            │
└─────────────────────────────┘
┌─────────────────────────────┐
│ Metro Hospital              │
│ Current: $8.7M              │
│ Opportunity: +$500K         │
│ [Model Scenario]            │
└─────────────────────────────┘
```

---

### Mobile Scenario Creation

**Challenge:** Multi-step wizard on small screen

**Solution:** Bottom sheet with progress indicator

```
┌─────────────────────────────┐
│                             │
│ (Dashboard content dimmed)  │
│                             │
│                             │
└─────────────────────────────┘
┌─────────────────────────────┐ ← Bottom sheet slides up
│ ●●○ Step 2 of 3             │
│                             │
│ Scenario Parameters         │
│                             │
│ Provider:                   │
│ [Premier Cardiology     ▼]  │
│                             │
│ Rate Adjustment:            │
│ [-5%                    ▼]  │
│                             │
│ Expected: ~$615K savings    │
│                             │
│ [← Back]      [Next Step →] │
└─────────────────────────────┘
```

**Mobile Wizard Optimizations:**
1. **Bottom sheet:** Native mobile feel
2. **Progress dots:** ●●○ shows step 2 of 3
3. **One input per screen:** Avoid overwhelming user
4. **Large touch targets:** Dropdowns, buttons 56px height
5. **Auto-advance:** After selection, auto-advance to next step (optional)

---

### Performance on Mobile

**Challenge:** Slower network, less powerful CPU

**Optimizations:**
1. **Aggressive caching:** Cache dashboard data for offline viewing
2. **Lazy load images:** Load charts only when scrolled into view
3. **Reduce API calls:** Batch requests where possible
4. **Optimize bundle size:** Code split by route
5. **Service worker:** Pre-cache critical assets

**Target Performance (Mobile):**
- Page load on 4G: <3 seconds
- Interaction response: <300ms
- Chart render: <800ms

---

## Dashboard Intelligence Features

### Auto-Generated Insights

**AI-powered callouts based on data patterns**

#### 1. Negotiation Opportunity

**Trigger Logic:**
```python
if (provider.rate_variance > 0.15 and  # 15% above benchmark
    provider.contract_expiry < 90 days and
    provider.annual_spend > $1M):
    
    generate_insight(
        type="opportunity",
        title=f"{provider.name}'s rate is {variance}% above regional benchmark",
        description=f"Consider modeling {suggested_reduction}% reduction during upcoming renewal ({expiry_date}).",
        action="create_scenario",
        params={
            "provider_npi": provider.npi,
            "rate_adjustment": suggested_reduction
        }
    )
```

**Display:**
```
💡 INSIGHT: Premier Cardiology's rate is 18% above regional benchmark 
   for similar specialties. Consider modeling 10% reduction during 
   upcoming renewal (March 15).
   [Model This Scenario]
```

---

#### 2. Risk Alert

**Trigger Logic:**
```python
if (provider.contract_expiry < 30 days and
    scenarios_for_provider.count == 0 and
    provider.annual_spend > $5M):
    
    generate_insight(
        type="risk",
        title=f"{provider.name} contract expires in {days} days",
        description=f"No scenario modeled yet. Current spend: ${annual_spend}/year.",
        action="create_scenario",
        priority="high"
    )
```

**Display:**
```
⚠️ RISK: Valley Orthopedics contract expires in 3 weeks. No scenario 
   modeled yet. Current spend: $6.1M/year.
   [Create Renewal Scenario]
```

---

#### 3. Quick Win

**Trigger Logic:**
```python
if (total_leakage > $200K and
    fix_scenarios.count == 0):
    
    generate_insight(
        type="quick_win",
        title=f"Fix all high-impact leakage for instant ${leakage_total} recovery",
        description="No member impact, no provider negotiation.",
        action="create_fix_scenario",
        params={"leakage_ids": high_impact_leakage_ids}
    )
```

**Display:**
```
🎯 Quick Win: Fix all high-impact leakage for instant $327K recovery. 
   No member impact, no provider negotiation.
   [Create Fix Scenario]
```

---

#### 4. Strategic Pattern

**Trigger Logic:**
```python
# Find related procedure codes with high growth
related_codes = find_related_codes(code_family="office_visits")
if (sum(related_codes.cost_growth) > 0.10 and  # 10% combined growth
    sum(related_codes.annual_spend) > $5M):
    
    generate_insight(
        type="pattern",
        title=f"{len(related_codes)} related codes show {avg_growth}% cost growth",
        description=f"Combined opportunity: ${total_spend} annual spend.",
        action="create_combined_scenario",
        params={"procedure_codes": related_codes}
    )
```

**Display:**
```
📊 CPT 99213 and 99214 (office visits) show 12% and 18% cost growth 
   respectively. Combined opportunity: $8M annual spend. Consider fee 
   schedule optimization.
   [Model Combined Scenario]
```

---

### Scenario Recommendations

**"Quick Win" scenarios auto-generated based on data patterns**

#### Recommendation Engine Logic

```python
def generate_scenario_recommendations(customer_data):
    recommendations = []
    
    # 1. Fix High-Impact Leakage
    if customer_data.high_impact_leakage_total > $200K:
        recommendations.append({
            "type": "fix_leakage",
            "title": "Fix all high-impact leakage",
            "impact": -customer_data.high_impact_leakage_total,
            "confidence": "high",
            "effort": "low",
            "params": {
                "leakage_ids": customer_data.high_impact_leakage_ids
            }
        })
    
    # 2. Optimize Top Providers to Benchmark
    overpaying_providers = get_providers_above_benchmark(threshold=0.10)
    if len(overpaying_providers) >= 10:
        total_opportunity = sum(p.opportunity for p in overpaying_providers[:10])
        recommendations.append({
            "type": "optimize_top_providers",
            "title": "Optimize top 10 providers to benchmark rates",
            "impact": total_opportunity,
            "confidence": "high",
            "effort": "medium",
            "params": {
                "provider_npis": [p.npi for p in overpaying_providers[:10]]
            }
        })
    
    # 3. Network Tier Steerage
    steerage_opportunity = analyze_tier_steerage(
        preferred_providers=customer_data.preferred_tier_providers
    )
    if steerage_opportunity.savings_potential > $500K:
        recommendations.append({
            "type": "tier_steerage",
            "title": f"Move {steerage_opportunity.target_provider} to preferred tier for {steerage_opportunity.expected_volume_shift}% volume increase",
            "impact": steerage_opportunity.savings_potential,
            "confidence": "medium",
            "effort": "high",
            "params": steerage_opportunity.params
        })
    
    return sorted(recommendations, key=lambda x: x['impact'], reverse=True)
```

**Display on Dashboard:**

```
RECOMMENDED SCENARIOS (Based on your data)

🎯 Quick Win: Fix all high-impact leakage
   Impact: $327K instant recovery
   Effort: Low | Confidence: High
   [Create Scenario]

💰 High Impact: Optimize top 10 providers to benchmark rates
   Impact: -$4.2M annual savings
   Effort: Medium | Confidence: High
   [Create Scenario]

📊 Strategic: Move Hospital X to preferred tier
   Impact: +$890K savings via 15% volume increase
   Effort: High | Confidence: Medium
   [Create Scenario]
```

**Interaction:**
- Click "Create Scenario" → Opens wizard with all parameters pre-filled
- One-click to run → Shows results in <60 seconds
- User can modify parameters before running

---

### Insight Feedback Loop

**Track user actions on insights to improve AI:**

```python
class InsightFeedback:
    insight_id: str
    action_taken: str  # clicked, dismissed, ignored
    dismissal_reason: str  # if dismissed
    scenario_created: bool
    scenario_approved: bool  # if scenario created
    actual_impact: float  # if scenario implemented
    
    # ML training data
    features = {
        "provider_rate_variance": 0.18,
        "contract_expiry_days": 38,
        "annual_spend": 12300000,
        "leakage_amount": 127000,
        # ... more features
    }
    label = "clicked"  # or "dismissed" or "ignored"
```

**Use feedback to:**
1. Rank insights by click-through rate
2. Suppress low-value insights (high dismiss rate)
3. Retrain ML model on what CFOs actually act on
4. Personalize insights per customer

**Example:**
- Customer dismisses "Rate variance" insights 3 times → Stop showing
- Customer clicks all "Contract expiry" insights → Prioritize these

---

## Final Notes

### Design System Governance

**Component Library:**
- All components documented in Storybook
- Design tokens (colors, spacing, typography) in single config file
- No ad-hoc styles - use design system components only

**Consistency Checks:**
- Automated Chromatic visual regression testing
- Accessibility audits (axe-core) on every PR
- Performance budgets enforced (Lighthouse CI)

---

### Future Enhancements (Post-Phase 1)

**Advanced Visualizations:**
- Network graph: Provider relationships, referral patterns
- Geospatial: Claims heatmap by ZIP code
- Sankey diagram: Cash flow (billed → allowed → paid → member)

**Predictive Analytics:**
- "This contract will cost you $X more than last year based on trending"
- "Member impact forecast: 15% will hit OOP max if you make this change"

**Collaboration:**
- Multi-user scenario editing (Google Docs style)
- Comments/annotations on scenarios
- Approval workflows

**Mobile App:**
- Native iOS/Android apps
- Push notifications for contract expirations, leakage alerts
- Offline mode with sync

---

**END OF DASHBOARD DESIGN DOCUMENT**
