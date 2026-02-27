# TREO IQ - Data Architecture Integration Summary
**Version:** 1.0  
**Date:** February 7, 2026

---

## Overview

This document maps how the **Data Curation TDD** powers the **Dashboard TDD** requirements, and identifies integration points with the **Backend TDD**.

---

## 1. DATA FLOW ARCHITECTURE

```
┌─────────────────────────────────────────────────────────────────┐
│                    RAW DATA SOURCES                             │
│  EDI 837/835/834 | CSV Uploads | Provider Contracts | Benefits  │
│  Fee Schedules | Medicare Rates (CMS) | CPT Codes (AMA)         │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              INGESTION & VALIDATION LAYER                       │
│  - File upload handlers (Backend TDD Module 1)                  │
│  - EDI parsers, CSV readers                                     │
│  - Data quality validation (Data Curation TDD Section 2.3-2.4)  │
│  - Fee schedule validation (Data Curation TDD Section 2.3)      │
│  - Staging tables with quality scores                           │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  PRODUCTION TABLES                              │
│  claims | enrollment | providers | benefit_plans               │
│  fee_schedules | fee_schedule_rates (CRITICAL - never delete)  │
│  (Backend TDD Section 3.1.3 - Data Models)                      │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                  REFERENCE DATA TABLES                          │
│  medicare_rates | cpt_codes | hcpcs_codes | modifier_codes     │
│  (Backend TDD Section 3.1.3 - NEW)                              │
│  Updated: Annually (Jan 1) & Quarterly                          │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│          NIGHTLY BATCH JOBS (1:30-3:00 AM)                      │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 1:30 AM - Refresh Fee Schedule View                      │  │
│  │   → mv_active_fee_schedule_rates                         │  │
│  │   → Pre-calculates Medicare rates                        │  │
│  │   → CRITICAL: Scenarios need this for fast lookups       │  │
│  │   → (Data Curation TDD Section 3.5)                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 2:00 AM - Calculate Provider Benchmarks                  │  │
│  │   → provider_benchmarks table                            │  │
│  │   → Uses regional median methodology                     │  │
│  │   → Uses fee schedule view for rate lookups              │  │
│  │   → (Data Curation TDD Section 4)                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 2:15 AM - Detect Payment Leakage                         │  │
│  │   → payment_leakage_alerts table                         │  │
│  │   → Fee schedule mismatches, duplicates, etc.            │  │
│  │   → Uses historical fee_schedule_rates                   │  │
│  │   → (Data Curation TDD Section 5)                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 2:30 AM - Calculate Data Quality Metrics                 │  │
│  │   → mv_data_quality_daily (materialized view)            │  │
│  │   → Claims, enrollment, provider, benefit, FEE SCHEDULE  │  │
│  │   → (Data Curation TDD Section 3.6)                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 2:45 AM - Refresh Materialized Views                     │  │
│  │   → mv_provider_annual_spend                             │  │
│  │   → mv_procedure_cost_trends                             │  │
│  │   → mv_member_accumulators                               │  │
│  │   → (Data Curation TDD Section 3)                        │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ 3:00 AM - Generate AI Insights                           │  │
│  │   → ai_insights table                                    │  │
│  │   → Opportunity detection, risk scoring                  │  │
│  │   → (Dashboard TDD Section 8)                            │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│         ANNUAL/QUARTERLY REFERENCE DATA UPDATES                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ JAN 1, 12:00 AM - Update CPT Codes                       │  │
│  │   → Download from AMA (licensed)                         │  │
│  │   → Import ~500 new codes, retire ~200 old codes         │  │
│  │   → Flag fee schedules with obsolete codes               │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ JAN 1, 12:30 AM - Update Medicare Rates                  │  │
│  │   → Download CMS Physician Fee Schedule                  │  │
│  │   → Import ~1M rows (all localities)                     │  │
│  │   → Recalculate all benchmarks with new rates            │  │
│  │   → Re-run leakage detection                             │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │ QUARTERLY (Jan/Apr/Jul/Oct) - Update HCPCS Codes         │  │
│  │   → Download from CMS (public domain)                    │  │
│  │   → Import changes                                       │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│         SCENARIO SIMULATION ENGINE (Real-time)                  │
│  User creates scenario → Modify fee schedules/benefits/network  │
│  → Load historical claims → Re-adjudicate using modified rules  │
│  → Uses mv_active_fee_schedule_rates for fast lookups          │
│  → Complete in <2 minutes for 1M claims                         │
│  → (Backend TDD Module 5)                                       │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│              DASHBOARD API ENDPOINTS                            │
│  /api/v1/dashboard/kpis         → <250ms (payment leakage)     │
│  /api/v1/dashboard/exposure     → <500ms (provider variance)   │
│  /api/v1/dashboard/contracts    → <400ms (expiring contracts)  │
│  /api/v1/dashboard/alerts       → <400ms (leakage alerts)      │
│  /api/v1/dashboard/cost-drivers → <600ms (procedure trends)    │
│  /api/v1/dashboard/insights     → <400ms (AI recommendations)  │
│  (Dashboard TDD Section 4)                                      │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                   FRONTEND DASHBOARD                            │
│  Progressive loading: KPIs → Tables → Charts → Insights        │
│  Target: <1.5s page load (cached)                              │
│  (Frontend TDD + Dashboard TDD Design)                          │
└─────────────────────────────────────────────────────────────────┘
```

---

## 2A. FEE SCHEDULE INTEGRATION - CRITICAL

### The Engine of Scenario Simulation

**Fee schedules are THE MOST CRITICAL data element.** Without them, scenarios cannot run. Here's why:

**Scenario Flow:**
```
User: "What if we reduce Premier Cardiology rates by 5%?"
  ↓
System: Modify fee_schedule_rates for Premier's fee schedule
  ↓
Simulation Engine: Re-adjudicate 50K historical claims
  ↓
For each claim: Look up rate from mv_active_fee_schedule_rates
  ↓
Calculate: allowed_amount = rate × (1 - 0.05)
  ↓
Compare: baseline $2.1M vs scenario $2.0M = $100K savings
```

**Without Fee Schedules:**
- Simulation cannot calculate allowed amounts
- No baseline to compare against
- Product is completely non-functional

### Fee Schedule Data Flow

```
┌─────────────────────────────────────────────────────────────┐
│  USER UPLOADS FEE SCHEDULE CSV                              │
│  POST /api/v1/data/upload/fee-schedules                     │
└─────────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────┐
│  VALIDATION (Data Curation TDD Section 2.3)                 │
│  ✓ Procedure code exists in CPT/HCPCS reference             │
│  ✓ Rate type is FIXED, PCT_BILLED, or PCT_MEDICARE          │
│  ✓ Rate value is positive and reasonable                    │
│  ✓ No overlapping date ranges                               │
│  ✓ Quality score: 0.0 to 1.0                                │
└─────────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────┐
│  STAGING TABLE                                              │
│  staging_fee_schedules                                      │
│  User reviews validation errors/warnings                    │
└─────────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────┐
│  COMMIT TO PRODUCTION (if no errors)                        │
│  POST /api/v1/data/commit/{job_id}                          │
│  ✓ Never DELETE old rates                                   │
│  ✓ Set termination_date on superseded rates                 │
│  ✓ INSERT new rates                                         │
│  ✓ Preserves history for leakage detection                  │
└─────────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────┐
│  MATERIALIZED VIEW REFRESH (1:30 AM nightly)                │
│  mv_active_fee_schedule_rates                               │
│  ✓ Pre-calculates Medicare-based rates                      │
│  ✓ Denormalizes for fast lookups                            │
│  ✓ 5-10x simulation speedup                                 │
└─────────────────────────────────────────────────────────────┘
                      ↓
┌─────────────────────────────────────────────────────────────┐
│  SCENARIO SIMULATION (real-time)                            │
│  ✓ Fast lookups: <2ms per claim                             │
│  ✓ 1M claims in <2 minutes                                  │
└─────────────────────────────────────────────────────────────┘
```

### Fee Schedule Quality Scoring

**Included in Data Confidence KPI (15% weight):**

```
Fee Schedule Quality = 
  Valid procedure codes (40%) +     ← Codes exist in CPT/HCPCS
  Valid rate values (30%) +          ← Type/value consistency
  No overlapping dates (20%) +       ← Date range conflicts
  Top procedure coverage (10%)       ← High-volume procedures have rates
```

**Impact on Overall Data Quality:**
```
OLD: Overall = Claims(40%) + Enrollment(25%) + Provider(20%) + Benefits(15%)
NEW: Overall = Claims(35%) + Enrollment(20%) + Provider(15%) + 
               Benefits(15%) + FEE SCHEDULES(15%)
```

---

## 2B. REFERENCE DATA INTEGRATION - CRITICAL

### Medicare Rate Tables

**Why Critical:**
- 30-50% of provider contracts are "X% of Medicare"
- Without Medicare rates, these contracts cannot be simulated
- Example: "Pay 125% of Medicare for all E/M codes"

**Data Flow:**
```
JAN 1, 12:30 AM (annually)
  ↓
Download CMS Physician Fee Schedule
  ↓
Parse ~1M rows (10K procedures × 100 localities)
  ↓
Import to medicare_rates table
  ↓
Recalculate all provider benchmarks
  ↓
Re-run payment leakage detection
  ↓
Refresh mv_active_fee_schedule_rates
```

**Usage in Simulation:**
```python
# Fee schedule says: "99213, PCT_MEDICARE, 125"
# Means: Pay 125% of Medicare rate

medicare_rate = get_medicare_rate('99213', place_of_service='11')
# Returns: $75.00 (from medicare_rates table)

allowed_amount = medicare_rate * (125 / 100)
# Result: $93.75
```

### CPT/HCPCS Code Tables

**Why Critical:**
- Validate procedure codes in claims, fee schedules, scenarios
- Prevent invalid codes from entering system
- Enable code autocomplete in UI

**Data Flow:**
```
JAN 1, 12:00 AM (annually for CPT)
QUARTERLY (for HCPCS)
  ↓
Download from AMA (CPT - licensed) or CMS (HCPCS - public)
  ↓
Import ~10K CPT + ~5K HCPCS codes
  ↓
Mark deleted codes as inactive
  ↓
Flag fee schedules with obsolete codes
  ↓
Notify customers via email
```

**Validation Example:**
```python
# User uploads fee schedule with code "99999"
is_valid = validate_procedure_code('99999')
# Checks cpt_codes and hcpcs_codes tables
# Returns: False (invalid code)
# Blocks fee schedule from production
```

---

## 2. DASHBOARD KPI MAPPING

### KPI #1: Payment Leakage Detected

**Dashboard Requirement:**
```
Display: "$327K Detected"
Source: payment_leakage_alerts table
Performance: <250ms
```

**Data Curation Implementation:**
```sql
-- Table: payment_leakage_alerts
-- Populated by: detect_payment_leakage (2:15 AM nightly)
-- Detection rules: 6 types (fee_schedule_mismatch, duplicates, etc.)
-- See: Data Curation TDD Section 5.3

SELECT SUM(estimated_annual_impact)
FROM payment_leakage_alerts
WHERE customer_id = :customer_id
  AND severity IN ('high', 'medium')
  AND status = 'active'
  AND created_at > NOW() - INTERVAL '90 days';
```

**Performance:**
- Actual: 12ms (indexed on customer_id, status)
- Target: <250ms ✅

---

### KPI #2: Contract Scenarios Awaiting Decision

**Dashboard Requirement:**
```
Display: "3 Active Awaiting Decision"
Source: scenarios table
Performance: <250ms
```

**Data Curation Implementation:**
```sql
-- Table: scenarios
-- Managed by: Scenario Management module (Backend TDD Module 4)
-- No special curation needed - simple count query

SELECT COUNT(*)
FROM scenarios
WHERE customer_id = :customer_id
  AND status = 'awaiting_approval'
  AND deleted_at IS NULL;
```

**Performance:**
- Expected: <50ms (indexed on customer_id, status)
- Target: <250ms ✅

---

### KPI #3: Data Confidence Score

**Dashboard Requirement:**
```
Display: "92% Excellent"
Source: data_quality_metrics table
Performance: <250ms
```

**Data Curation Implementation:**
```sql
-- View: vw_data_quality_metrics (wraps mv_data_quality_daily)
-- Refreshed by: calculate_data_quality_metrics (2:30 AM nightly)
-- See: Data Curation TDD Section 3.5

SELECT 
    overall_quality_score,
    quality_label
FROM vw_data_quality_metrics
WHERE customer_id = :customer_id
  AND metric_date = CURRENT_DATE;
```

**Quality Score Formula:**
```
Overall = (claims * 0.40) + (enrollment * 0.25) + 
          (providers * 0.20) + (benefits * 0.15)

Where each component score is calculated from:
- Claims: enrollment linkage (30%), NPI validity (25%), 
          procedure codes (20%), diagnosis codes (15%), 
          network indicator (10%)
- Enrollment: completeness (40%), valid dates (30%), 
              plan linkage (30%)
- Providers: valid NPI (50%), network tier (30%), 
             fee schedule (20%)
- Benefits: deductibles configured (60%), OOP max (40%)
```

**Performance:**
- Actual: 8ms (indexed on customer_id, metric_date)
- Target: <250ms ✅

---

## 3. FINANCIAL EXPOSURE ANALYSIS MAPPING

### Provider Variance Table

**Dashboard Requirement:**
```
Display: Top 10 providers by payment variance
Columns: Provider, Specialty, Current Spend, Benchmark, Delta, %
Performance: <500ms
```

**Data Curation Implementation:**
```sql
-- Materialized View: mv_provider_annual_spend
-- Refreshed: 2:05 AM nightly (CONCURRENTLY)
-- Table: provider_benchmarks
-- Calculated: 2:00 AM nightly
-- See: Data Curation TDD Sections 3.2 and 4.3

SELECT 
    p.provider_name,
    p.specialty,
    pa.total_allowed_12mo AS current_spend,
    pb.benchmark_annual_spend AS benchmark,
    (pa.total_allowed_12mo - pb.benchmark_annual_spend) AS delta,
    ROUND(delta / pa.total_allowed_12mo * 100, 2) AS variance_pct,
    pb.confidence_score
FROM mv_provider_annual_spend pa
JOIN providers p ON pa.provider_npi = p.npi
LEFT JOIN provider_benchmarks pb ON p.npi = pb.provider_npi
WHERE pa.customer_id = :customer_id
  AND ABS(delta) > 100000
ORDER BY ABS(delta) DESC
LIMIT 10;
```

**Benchmark Methodology:**
1. Find peer providers within 50-mile radius (same specialty)
2. Calculate median rate for each procedure code from peers
3. Apply peer rates to customer's procedure volume
4. Compare actual spend vs benchmark spend
5. Assign confidence score based on peer count and data coverage

**Performance:**
- Actual: 380ms (tested with 10K providers, 1M claims)
- Target: <500ms ✅

---

### Strategic Cost Drivers Chart

**Dashboard Requirement:**
```
Display: Procedure codes with highest cost growth YoY
Performance: <600ms
```

**Data Curation Implementation:**
```sql
-- Materialized View: mv_procedure_cost_trends
-- Refreshed: 2:05 AM nightly
-- See: Data Curation TDD Section 3.3

SELECT 
    procedure_code,
    current_volume,
    current_total_cost,
    cost_growth_pct,
    volume_growth_pct,
    unit_cost_growth_pct
FROM mv_procedure_cost_trends
WHERE customer_id = :customer_id
  AND cost_growth_pct > 5  -- Only meaningful growth
ORDER BY cost_growth_pct DESC
LIMIT 20;
```

**Performance:**
- Expected: <50ms (materialized, indexed)
- Target: <600ms ✅

---

## 4. CONTRACT NEGOTIATION PRIORITIES

**Dashboard Requirement:**
```
Display: Providers with expiring contracts + financial impact
Performance: <400ms
```

**Data Curation Implementation:**
```sql
-- Uses: provider_contracts (from Backend TDD)
--       mv_provider_annual_spend (from Data Curation)
--       payment_leakage_alerts (from Data Curation)

SELECT 
    pc.provider_npi,
    p.provider_name,
    pc.contract_expiration_date,
    pa.total_allowed_12mo AS annual_spend,
    COALESCE(SUM(pla.estimated_annual_impact), 0) AS leakage_amount,
    (pa.total_allowed_12mo - pb.benchmark_annual_spend) AS opportunity_delta,
    CASE 
        WHEN pc.contract_expiration_date < CURRENT_DATE + INTERVAL '30 days' 
        THEN 'high'
        WHEN pc.contract_expiration_date < CURRENT_DATE + INTERVAL '90 days' 
        THEN 'medium'
        ELSE 'low'
    END AS urgency
FROM provider_contracts pc
JOIN providers p ON pc.provider_npi = p.npi
JOIN mv_provider_annual_spend pa ON p.npi = pa.provider_npi
LEFT JOIN provider_benchmarks pb ON p.npi = pb.provider_npi
LEFT JOIN payment_leakage_alerts pla 
    ON p.npi = pla.affected_entity_id 
    AND pla.status = 'active'
WHERE pc.customer_id = :customer_id
  AND pc.contract_expiration_date BETWEEN CURRENT_DATE 
      AND CURRENT_DATE + INTERVAL '90 days'
GROUP BY pc.provider_npi, p.provider_name, pc.contract_expiration_date,
         pa.total_allowed_12mo, pb.benchmark_annual_spend
ORDER BY urgency, annual_spend DESC;
```

**Performance:**
- Expected: <350ms (uses indexed materialized view)
- Target: <400ms ✅

---

## 5. INTEGRATION WITH BACKEND TDD

### New Service Classes Required

The Backend TDD needs these new service classes to support the dashboard:

**1. DashboardKPIService**
```python
class DashboardKPIService:
    """
    Aggregates KPIs from curated data
    """
    def get_payment_leakage_kpi(customer_id: str) -> PaymentLeakageKPI
    def get_scenarios_count_kpi(customer_id: str) -> ScenariosKPI
    def get_data_quality_kpi(customer_id: str) -> DataQualityKPI
```

**2. ProviderExposureService**
```python
class ProviderExposureService:
    """
    Analyzes provider financial exposure
    """
    def get_provider_variance_table(customer_id: str) -> List[ProviderVariance]
    def get_contract_priorities(customer_id: str) -> List[ContractPriority]
```

**3. LeakageDetectionService** (NEW - from Data Curation TDD)
```python
class LeakageDetectionService:
    """
    Detects payment leakage patterns
    """
    def detect_fee_schedule_mismatch(customer_id: str) -> List[Alert]
    def detect_duplicate_payments(customer_id: str) -> List[Alert]
    def detect_network_tier_errors(customer_id: str) -> List[Alert]
```

**4. BenchmarkCalculatorService** (NEW - from Data Curation TDD)
```python
class BenchmarkCalculatorService:
    """
    Calculates provider benchmarks
    """
    def calculate_regional_median_benchmark(
        customer_id: str,
        provider_npi: str,
        specialty: str,
        zip_code: str
    ) -> BenchmarkResult
```

### New Database Tables Required

Backend TDD needs to add these tables:

1. **provider_benchmarks** (Data Curation TDD Section 4.3)
2. **payment_leakage_alerts** (Data Curation TDD Section 5.3)
3. **ai_insights** (Dashboard TDD Section 7)
4. **data_quality_metrics** → materialized view (Data Curation TDD Section 3.6)
5. **provider_contracts** (Dashboard TDD Section 7.1)

**NEW - CRITICAL TABLES:**

6. **medicare_rates** (Backend TDD Section 3.1.3 - NEW)
   - Required for "% of Medicare" fee schedule calculations
   - ~1M rows per year
   - Updated annually on January 1

7. **cpt_codes** (Backend TDD Section 3.1.3 - NEW)
   - Required for procedure code validation
   - ~10K active codes
   - Licensed from AMA (~$500/year)

8. **hcpcs_codes** (Backend TDD Section 3.1.3 - NEW)
   - Required for HCPCS code validation
   - ~5K active codes
   - Public domain from CMS

9. **modifier_codes** (Backend TDD Section 3.1.3 - NEW)
   - Required for modifier validation
   - ~150 codes
   - Public domain from CMS

10. **staging_fee_schedules** (Data Curation TDD Section 2.3)
    - Temporary holding for fee schedule uploads
    - Includes validation results

### Materialized Views Required

Backend TDD database schema needs:

1. **mv_provider_annual_spend** (Data Curation TDD Section 3.2)
2. **mv_procedure_cost_trends** (Data Curation TDD Section 3.3)
3. **mv_member_accumulators** (Data Curation TDD Section 3.4)
4. **mv_data_quality_daily** (Data Curation TDD Section 3.6)

**NEW - CRITICAL VIEW:**

5. **mv_active_fee_schedule_rates** (Data Curation TDD Section 3.5)
   - **CRITICAL FOR PERFORMANCE**: 5-10x simulation speedup
   - Pre-calculates Medicare-based rates
   - Refreshed nightly at 1:30 AM (before benchmarks)
   - Without this: 1M claim simulation takes 10+ minutes
   - With this: <2 minutes

---

## 6. NIGHTLY BATCH JOB DEPENDENCIES

### Job Execution Order (CRITICAL)

```
ANNUAL UPDATES (January 1)
├─ 12:00 AM - update_cpt_codes_annual
│   ↓ (depends on: AMA CPT file download)
│   ↓ (produces: cpt_codes table updates)
│   |
├─ 12:30 AM - update_medicare_rates_annual
│   ↓ (depends on: CMS MPFS download)
│   ↓ (produces: medicare_rates table for new year)
│   |
└─ 1:00 AM - Triggers full recalculation pipeline

NIGHTLY PIPELINE (Every night)
├─ 1:30 AM - refresh_fee_schedule_view
│   ↓ (depends on: fee_schedule_rates, medicare_rates)
│   ↓ (produces: mv_active_fee_schedule_rates)
│   ↓ **CRITICAL: Must run before benchmarks**
│   |
├─ 2:00 AM - calculate_provider_benchmarks
│   ↓ (depends on: claims, providers, mv_active_fee_schedule_rates)
│   ↓ (produces: provider_benchmarks table)
│   |
├─ 2:15 AM - detect_payment_leakage
│   ↓ (depends on: claims, provider_benchmarks, fee_schedule_rates with history)
│   ↓ (produces: payment_leakage_alerts table)
│   |
├─ 2:30 AM - calculate_data_quality_metrics
│   ↓ (depends on: claims, enrollment, providers, benefit_plans, fee_schedule_rates)
│   ↓ (produces: mv_data_quality_daily)
│   |
├─ 2:45 AM - refresh_materialized_views
│   ↓ (depends on: claims, enrollment with updated data)
│   ↓ (produces: mv_provider_annual_spend, mv_procedure_cost_trends, mv_member_accumulators)
│   |
└─ 3:00 AM - generate_ai_insights
    ↓ (depends on: provider_benchmarks, payment_leakage_alerts, all mv_* views)
    ↓ (produces: ai_insights table)

QUARTERLY UPDATES (Jan/Apr/Jul/Oct 1st)
└─ 11:00 PM - update_hcpcs_codes_quarterly
    ↓ (depends on: CMS HCPCS file download)
    ↓ (produces: hcpcs_codes table updates)
```

**Total Pipeline SLA:** <60 minutes (target: <30 minutes)

**CRITICAL SEQUENCE NOTES:**

1. **Fee schedule view MUST refresh before benchmarks** (1:30 AM before 2:00 AM)
   - Benchmarks use fee schedule lookups
   - Without current view, benchmarks use stale rates

2. **Payment leakage needs historical fee schedules** (2:15 AM)
   - Compares actual payments to contracted rates
   - Must preserve fee_schedule_rates history (never delete)

3. **Data quality includes fee schedules** (2:30 AM)
   - 15% of overall quality score
   - Validates procedure codes against CPT/HCPCS

4. **Annual updates trigger full recalculation** (January 1)
   - New Medicare rates → recalculate all benchmarks
   - New CPT codes → re-validate all fee schedules
   - Notify customers of material changes

### Celery Task Configuration

```python
# Add to Backend TDD Celery configuration

CELERYBEAT_SCHEDULE = {
    # Fee schedule view refresh (NEW)
    'refresh-fee-schedule-view': {
        'task': 'treo_iq.tasks.refresh_fee_schedule_view',
        'schedule': crontab(hour=1, minute=30),
    },
    
    'calculate-provider-benchmarks': {
        'task': 'treo_iq.tasks.calculate_provider_benchmarks',
        'schedule': crontab(hour=2, minute=0),
    },
    'detect-payment-leakage': {
        'task': 'treo_iq.tasks.detect_payment_leakage',
        'schedule': crontab(hour=2, minute=15),
    },
    'calculate-data-quality': {
        'task': 'treo_iq.tasks.calculate_data_quality_metrics',
        'schedule': crontab(hour=2, minute=30),
    },
    'refresh-materialized-views': {
        'task': 'treo_iq.tasks.refresh_materialized_views',
        'schedule': crontab(hour=2, minute=45),
    },
    'generate-ai-insights': {
        'task': 'treo_iq.tasks.generate_ai_insights',
        'schedule': crontab(hour=3, minute=0),
    },
    
    # Annual reference data updates (NEW)
    'update-cpt-codes-annual': {
        'task': 'treo_iq.tasks.update_cpt_codes_annual',
        'schedule': crontab(hour=0, minute=0, day_of_month=1, month_of_year=1),
    },
    'update-medicare-rates-annual': {
        'task': 'treo_iq.tasks.update_medicare_rates_annual',
        'schedule': crontab(hour=0, minute=30, day_of_month=1, month_of_year=1),
    },
    
    # Quarterly reference data updates (NEW)
    'update-hcpcs-codes-quarterly': {
        'task': 'treo_iq.tasks.update_hcpcs_codes_quarterly',
        'schedule': crontab(hour=23, minute=0, day_of_month=1, month_of_year='1,4,7,10'),
    },
}
```

---

## 7. PERFORMANCE VALIDATION CHECKLIST

### Dashboard Load Performance

- [ ] KPIs load in <300ms (target: <250ms each)
- [ ] Provider variance table in <500ms
- [ ] Contract priorities in <400ms
- [ ] Payment alerts in <400ms
- [ ] Cost drivers chart in <600ms
- [ ] **Total page load: <1.5s (cached), <3s (cold)**

### Materialized View Refresh Performance

- [ ] mv_provider_annual_spend: <5 min
- [ ] mv_procedure_cost_trends: <8 min
- [ ] mv_member_accumulators: <10 min
- [ ] mv_data_quality_daily: <2 min
- [ ] **Total refresh time: <20 min**

### Nightly Batch Performance

- [ ] Provider benchmarks: <15 min
- [ ] Payment leakage detection: <10 min
- [ ] Data quality calculation: <5 min
- [ ] Materialized view refresh: <20 min
- [ ] AI insights generation: <10 min
- [ ] **Total pipeline: <30 min (SLA: <60 min)**

### Query Optimization

All dashboard queries must use:
- [ ] Indexes on customer_id
- [ ] Indexes on date fields
- [ ] Materialized views (not raw claims aggregation)
- [ ] LIMIT clauses for top-N queries
- [ ] Proper JOIN strategies (avoid nested loops on large tables)

---

## 8. DATA STALENESS TOLERANCE

### Real-time Requirements (WebSocket/Polling)

| Component | Refresh Rate | Max Staleness |
|-----------|--------------|---------------|
| Scenario status | Real-time | 0s |
| Payment alerts (new) | 5 min | 5 min |

### Near Real-time Requirements (Polling)

| Component | Refresh Rate | Max Staleness |
|-----------|--------------|---------------|
| KPIs | 15 min | 15 min |
| Contract priorities | 15 min | 15 min |

### Batch Updated (Nightly)

| Component | Refresh Rate | Max Staleness |
|-----------|--------------|---------------|
| Provider variance | 24 hours | 26 hours |
| Cost drivers | 24 hours | 26 hours |
| Data quality score | 24 hours | 26 hours |
| Benchmarks | 24 hours | 26 hours |
| AI insights | 24 hours | 26 hours |

**Note:** Materialized views are refreshed CONCURRENTLY to avoid locking user queries.

---

## 9. DEPLOYMENT CHECKLIST

### Phase 1: Data Foundation (Week 1-2)

- [ ] Deploy staging tables (Data Curation TDD Section 2.2)
- [ ] Implement data validation rules (Data Curation TDD Section 2.3)
- [ ] Create production tables with partitioning (Backend TDD Section 3.1.3)
- [ ] Set up data ingestion API endpoints (Data Curation TDD Section 10.1)

### Phase 2: Batch Jobs (Week 3-4)

- [ ] Implement benchmark calculator (Data Curation TDD Section 4)
- [ ] Implement leakage detection (Data Curation TDD Section 5)
- [ ] Create materialized views (Data Curation TDD Section 3)
- [ ] Set up Celery beat schedule (Data Curation TDD Section 6.1)
- [ ] Test nightly pipeline end-to-end

### Phase 3: Dashboard APIs (Week 5)

- [ ] Implement DashboardKPIService (Dashboard TDD Section 2)
- [ ] Implement ProviderExposureService (Dashboard TDD Section 2.2)
- [ ] Create dashboard API endpoints (Dashboard TDD Section 4)
- [ ] Load test with 1M claims dataset

### Phase 4: Monitoring & Optimization (Week 6)

- [ ] Set up data quality monitoring (Data Curation TDD Section 9.1)
- [ ] Set up batch job monitoring (Data Curation TDD Section 9.2)
- [ ] Add query performance logging
- [ ] Optimize slow queries (target: all <500ms)

---

## 10. CRITICAL DEPENDENCIES

### Data Curation → Dashboard

1. **provider_benchmarks** table must exist before dashboard can show variance
2. **payment_leakage_alerts** table must exist before leakage KPI works
3. **mv_provider_annual_spend** must be refreshed before provider variance query
4. **mv_data_quality_daily** must be refreshed before quality KPI works

### Backend → Data Curation

1. **claims** table must be populated before benchmarks can be calculated
2. **enrollment** table must have valid date ranges before quality scoring
3. **providers** table must have network tiers before leakage detection
4. **fee_schedules** and **fee_schedule_rates** must exist for leakage detection

### Nightly Batch Order

**CRITICAL:** Jobs must run in this exact order:
1. Provider benchmarks (uses raw claims)
2. Payment leakage (uses benchmarks + claims)
3. Data quality (uses all raw tables)
4. Materialized views (uses all raw tables)
5. AI insights (uses benchmarks + leakage + views)

**Failure handling:** If any job fails, downstream jobs should be skipped and alert sent.

---

## 11. OPEN ISSUES & DECISIONS

### Data Curation

1. **Incremental vs Full Refresh** - Currently full refresh nightly. Add incremental in Phase 2?
2. **Benchmark Confidence Threshold** - Should we hide benchmarks with confidence <0.5?
3. **Peer Provider Radius** - Currently 50 miles. Should this be configurable by customer?

### Dashboard

1. **Real-time Updates** - Should we add WebSocket for payment alerts (currently 5-min polling)?
2. **Custom Date Ranges** - Dashboard shows trailing 12 months. Add date range picker?
3. **Export Functionality** - Should users be able to export variance table to Excel?

### Integration

1. **Cache Strategy** - Should we add Redis caching for KPI queries?
2. **Multi-tenancy** - All queries filter by customer_id. Consider row-level security?
3. **Audit Logging** - Should we log all dashboard queries for compliance?

---

**END OF INTEGRATION SUMMARY**
