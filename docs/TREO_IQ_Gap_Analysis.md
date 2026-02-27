# TREO IQ - CRITICAL GAP ANALYSIS
**Date:** February 7, 2026  
**Status:** 🔴 GAPS IDENTIFIED - IMMEDIATE ATTENTION REQUIRED

---

## EXECUTIVE SUMMARY

**YOU WERE RIGHT** - Fee schedules are the ENGINE of this product, and I missed critical data curation requirements.

### Critical Gaps Found

1. ✅ **Fee schedules exist in Backend TDD** but missing from Data Curation TDD
2. ❌ **No fee schedule materialized views** for fast scenario creation
3. ❌ **No fee schedule validation** in data quality scoring
4. ❌ **No fee schedule change tracking** for leakage detection
5. ❌ **Missing Medicare rate tables** (required for % of Medicare calculations)
6. ❌ **Missing procedure code reference tables** (CPT/HCPCS validation)
7. ❌ **No scenario-specific data structures** in curation layer

---

## DETAILED GAP ANALYSIS

### GAP #1: Fee Schedule Curation - CRITICAL ❌

**What's Missing:**

The Data Curation TDD has ZERO coverage of fee schedules, which are:
- The PRIMARY input for scenario modeling
- Required for payment leakage detection
- Complex (multi-dimensional: procedure + modifier + POS + date range)
- High-volume (10K-100K rates per customer)

**Backend TDD Has:**
```sql
CREATE TABLE fee_schedules (
    fee_schedule_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    fee_schedule_name VARCHAR(200),
    effective_date DATE NOT NULL,
    termination_date DATE
);

CREATE TABLE fee_schedule_rates (
    rate_id SERIAL PRIMARY KEY,
    fee_schedule_id VARCHAR(50) NOT NULL,
    procedure_code VARCHAR(10) NOT NULL,
    modifier_1 VARCHAR(2),
    modifier_2 VARCHAR(2),
    place_of_service VARCHAR(2),
    rate_type VARCHAR(20), -- FIXED, PCT_BILLED, PCT_MEDICARE
    rate_value DECIMAL(12,2),
    effective_date DATE NOT NULL,
    termination_date DATE
);
```

**Data Curation TDD Missing:**
1. Fee schedule ingestion validation rules
2. Fee schedule quality scoring
3. Fee schedule indexing strategy
4. Materialized views for fast lookups
5. Fee schedule change history tracking

**Impact:** 
- Scenarios can't run without fee schedules
- Payment leakage detection (fee schedule mismatch) won't work
- Dashboard benchmark calculation incomplete

---

### GAP #2: Fee Schedule Validation - CRITICAL ❌

**What's Missing:**

No validation rules for fee schedule data quality. Fee schedules are THE MOST CRITICAL data element for simulation accuracy.

**Required Validation Rules:**

```python
class FeeScheduleValidator:
    """
    Missing from Data Curation TDD Section 2.3
    """
    
    def validate_fee_schedule(self, schedule: dict) -> ValidationResult:
        errors = []
        score = 1.0
        
        # Critical: Procedure code validity (30% weight)
        if not self.is_valid_cpt_hcpcs(schedule['procedure_code']):
            errors.append({
                'field': 'procedure_code',
                'rule': 'invalid_cpt_hcpcs',
                'severity': 'critical'
            })
            score -= 0.30
        
        # Critical: Rate type and value consistency (30% weight)
        if schedule['rate_type'] == 'FIXED' and schedule['rate_value'] <= 0:
            errors.append({
                'field': 'rate_value',
                'rule': 'invalid_fixed_rate',
                'severity': 'critical'
            })
            score -= 0.30
        
        if schedule['rate_type'] == 'PCT_BILLED' and (
            schedule['rate_value'] <= 0 or schedule['rate_value'] > 200
        ):
            errors.append({
                'field': 'rate_value',
                'rule': 'invalid_percentage',
                'severity': 'error'
            })
            score -= 0.20
        
        # Critical: Date range validity (20% weight)
        if schedule['termination_date']:
            if schedule['termination_date'] < schedule['effective_date']:
                errors.append({
                    'field': 'termination_date',
                    'rule': 'invalid_date_range',
                    'severity': 'critical'
                })
                score -= 0.20
        
        # Warning: Overlapping rates (10% weight)
        if self.has_overlapping_rates(
            schedule['fee_schedule_id'],
            schedule['procedure_code'],
            schedule['effective_date'],
            schedule['termination_date']
        ):
            errors.append({
                'field': 'effective_date',
                'rule': 'overlapping_rate_periods',
                'severity': 'warning'
            })
            score -= 0.10
        
        status = 'error' if score < 0.7 else ('warning' if errors else 'valid')
        
        return ValidationResult(
            status=status,
            errors=errors,
            quality_score=max(0.0, score)
        )
```

**Impact:**
- Invalid fee schedules = inaccurate scenarios = CFO makes wrong decision
- This is a TRUST issue - if scenarios are wrong, product is worthless

---

### GAP #3: Medicare Rate Tables - CRITICAL ❌

**What's Missing:**

Many provider contracts are "X% of Medicare". The Backend TDD references Medicare rates but they're not in the data model.

**Product Blueprint Says:**
> "Rate structure (fee schedule ref, **% Medicare**, case rates)"

**Backend TDD References:**
```python
elif rate.rate_type == "PCT_MEDICARE":
    medicare_rate = self._get_medicare_rate(claim.procedure_code)
    return medicare_rate * (rate.rate_value / 100)
```

**But There's NO medicare_rates table!**

**Required Table:**
```sql
CREATE TABLE medicare_rates (
    medicare_rate_id SERIAL PRIMARY KEY,
    procedure_code VARCHAR(10) NOT NULL,
    modifier_1 VARCHAR(2),
    modifier_2 VARCHAR(2),
    place_of_service VARCHAR(2),
    
    -- Medicare Physician Fee Schedule (MPFS) amounts
    non_facility_rate DECIMAL(12,2), -- Non-facility (office)
    facility_rate DECIMAL(12,2),     -- Facility (hospital)
    
    -- Geographic adjustment
    locality VARCHAR(10),             -- Medicare locality code
    
    -- Effective period
    calendar_year INTEGER NOT NULL,
    effective_date DATE NOT NULL,
    termination_date DATE,
    
    -- Metadata
    conversion_factor DECIMAL(10,4),  -- Annual CF (e.g., $34.6062 in 2024)
    
    INDEX idx_procedure_year (procedure_code, calendar_year),
    INDEX idx_locality (locality, procedure_code)
);
```

**Data Source:**
- CMS Physician Fee Schedule (published annually)
- ~10K procedure codes × ~100 localities = ~1M rows/year
- Must be updated annually (January)

**Impact:**
- ANY provider with "% of Medicare" contracts → simulation fails
- This is probably 30-50% of all providers
- SHOWSTOPPER for product

---

### GAP #4: Procedure Code Reference Tables - CRITICAL ❌

**What's Missing:**

The Data Curation TDD validates procedure codes but has no reference table.

**Current Approach (WRONG):**
```python
if claim.procedure_code and not validate_cpt_hcpcs(claim.procedure_code):
    # How does this function work without a reference table?
```

**Required Tables:**

```sql
-- CPT Codes (American Medical Association)
CREATE TABLE cpt_codes (
    cpt_code VARCHAR(5) PRIMARY KEY,
    description TEXT NOT NULL,
    code_type VARCHAR(20), -- E/M, Surgery, Radiology, etc.
    category VARCHAR(50),
    effective_date DATE NOT NULL,
    termination_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    
    INDEX idx_code_type (code_type)
);

-- HCPCS Codes (CMS)
CREATE TABLE hcpcs_codes (
    hcpcs_code VARCHAR(5) PRIMARY KEY,
    description TEXT NOT NULL,
    code_type VARCHAR(10), -- Level I (CPT) or Level II
    effective_date DATE NOT NULL,
    termination_date DATE,
    is_active BOOLEAN DEFAULT TRUE
);

-- Modifier Codes
CREATE TABLE modifier_codes (
    modifier_code VARCHAR(2) PRIMARY KEY,
    description TEXT NOT NULL,
    modifier_type VARCHAR(50), -- Informational, pricing, etc.
    is_active BOOLEAN DEFAULT TRUE
);
```

**Data Volume:**
- ~10K CPT codes
- ~5K HCPCS codes
- ~150 modifiers

**Data Source:**
- AMA CPT code set (licensed, ~$500/year)
- CMS HCPCS codes (public domain)
- CMS modifier list (public domain)

**Update Frequency:**
- CPT: Annual (January 1)
- HCPCS: Quarterly
- Modifiers: As needed (rare)

**Impact:**
- Can't validate procedure codes → bad data gets through
- Can't build fee schedules UI (no autocomplete/dropdown)
- Can't detect invalid procedure codes in leakage detection

---

### GAP #5: Fee Schedule Materialized Views - HIGH ❌

**What's Missing:**

Fee schedule lookups during simulation are CRITICAL PATH. For 1M claims:
- 1M × fee_schedule_rates lookups
- Each lookup joins: procedure + modifier + POS + date range
- Without optimization → simulation takes 10+ minutes (unacceptable)

**Required Materialized View:**

```sql
CREATE MATERIALIZED VIEW mv_active_fee_schedule_rates AS
SELECT 
    fsr.fee_schedule_id,
    fsr.procedure_code,
    fsr.modifier_1,
    fsr.modifier_2,
    fsr.place_of_service,
    fsr.rate_type,
    fsr.rate_value,
    fsr.effective_date,
    fsr.termination_date,
    
    -- Denormalize for fast lookups
    fs.fee_schedule_name,
    fs.customer_id,
    
    -- Pre-calculate for PCT_MEDICARE rates
    CASE 
        WHEN fsr.rate_type = 'PCT_MEDICARE' THEN (
            SELECT non_facility_rate 
            FROM medicare_rates mr 
            WHERE mr.procedure_code = fsr.procedure_code
              AND mr.calendar_year = EXTRACT(YEAR FROM CURRENT_DATE)
            LIMIT 1
        ) * (fsr.rate_value / 100)
        WHEN fsr.rate_type = 'FIXED' THEN fsr.rate_value
        ELSE NULL
    END AS calculated_rate,
    
    -- Active flag
    CASE 
        WHEN fsr.effective_date <= CURRENT_DATE 
         AND (fsr.termination_date IS NULL OR fsr.termination_date >= CURRENT_DATE)
        THEN TRUE 
        ELSE FALSE 
    END AS is_currently_active

FROM fee_schedule_rates fsr
JOIN fee_schedules fs ON fsr.fee_schedule_id = fs.fee_schedule_id
WHERE fsr.termination_date IS NULL 
   OR fsr.termination_date >= CURRENT_DATE - INTERVAL '1 year';

-- Critical indexes
CREATE INDEX idx_mv_fee_schedule_lookup 
    ON mv_active_fee_schedule_rates(
        customer_id, 
        fee_schedule_id, 
        procedure_code, 
        place_of_service, 
        is_currently_active
    );

CREATE INDEX idx_mv_fee_schedule_procedure 
    ON mv_active_fee_schedule_rates(procedure_code);
```

**Refresh Strategy:**
- Nightly at 1:30 AM (before benchmark calculation)
- Or after fee schedule uploads

**Performance Impact:**
- Without view: 10+ min for 1M claims
- With view: <2 min for 1M claims
- 5-10x speedup

---

### GAP #6: Scenario Data Structures - HIGH ❌

**What's Missing:**

Scenarios modify fee schedules, benefits, networks, etc. The Data Curation TDD has no strategy for:
1. Cloning fee schedules for scenario-specific modifications
2. Storing scenario-modified rates
3. Caching scenario environments for fast re-runs

**Backend TDD Approach:**
```python
# Clone fee schedules
env.fee_schedules = self._clone_fee_schedules(scenario.customer_id)

# Apply scenario modifications
for change in scenario.parameters.get('fee_schedule_changes', []):
    env.fee_schedules.apply_rate_adjustment(...)
```

**But How Is This Persisted?**

**Required Table:**
```sql
CREATE TABLE scenario_fee_schedule_overrides (
    override_id SERIAL PRIMARY KEY,
    scenario_id VARCHAR(50) NOT NULL,
    fee_schedule_id VARCHAR(50) NOT NULL,
    procedure_code VARCHAR(10) NOT NULL,
    
    -- Original rate
    original_rate_type VARCHAR(20),
    original_rate_value DECIMAL(12,2),
    
    -- Modified rate
    modified_rate_type VARCHAR(20),
    modified_rate_value DECIMAL(12,2),
    
    -- Adjustment method
    adjustment_type VARCHAR(20), -- PERCENTAGE, FIXED_AMOUNT, ABSOLUTE_VALUE
    adjustment_value DECIMAL(12,2),
    
    -- Metadata
    created_at TIMESTAMP DEFAULT NOW(),
    
    FOREIGN KEY (scenario_id) REFERENCES scenarios(scenario_id),
    INDEX idx_scenario_procedure (scenario_id, procedure_code)
);
```

**Caching Strategy:**
```python
class ScenarioEnvironmentCache:
    """
    Cache scenario environments in Redis for fast re-runs
    """
    
    def cache_scenario_environment(
        self, 
        scenario_id: str, 
        environment: ScenarioEnvironment
    ):
        """
        Serialize scenario environment to Redis
        TTL: 24 hours
        """
        cache_key = f"scenario_env:{scenario_id}"
        
        serialized = {
            'fee_schedules': environment.fee_schedules.to_dict(),
            'benefit_plans': environment.benefit_plans.to_dict(),
            'providers': environment.providers.to_dict()
        }
        
        redis.setex(
            cache_key, 
            86400,  # 24 hours
            json.dumps(serialized)
        )
    
    def get_cached_environment(
        self, 
        scenario_id: str
    ) -> Optional[ScenarioEnvironment]:
        """
        Retrieve cached scenario environment
        """
        cache_key = f"scenario_env:{scenario_id}"
        cached = redis.get(cache_key)
        
        if cached:
            data = json.loads(cached)
            return ScenarioEnvironment.from_dict(data)
        
        return None
```

**Impact:**
- First scenario run: 2 minutes (create environment)
- Subsequent runs: 30 seconds (use cached environment)
- Users can tweak scenarios and re-run quickly

---

### GAP #7: Fee Schedule Quality in Data Confidence Score - MEDIUM ❌

**What's Missing:**

The data quality score (dashboard KPI) includes claims, enrollment, providers, benefits — but NOT fee schedules!

**Current Formula (Data Curation TDD Section 3.5):**
```
Overall = (claims * 0.40) + (enrollment * 0.25) + 
          (providers * 0.20) + (benefits * 0.15)
```

**Should Be:**
```
Overall = (claims * 0.35) + (enrollment * 0.20) + 
          (providers * 0.15) + (benefits * 0.15) + 
          (fee_schedules * 0.15)
```

**Fee Schedule Quality Score:**
```sql
WITH fee_schedule_quality AS (
    SELECT 
        customer_id,
        
        -- Valid procedure codes (40% weight)
        COUNT(CASE 
            WHEN procedure_code IN (SELECT cpt_code FROM cpt_codes)
              OR procedure_code IN (SELECT hcpcs_code FROM hcpcs_codes)
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS valid_procedure_codes_pct,
        
        -- Valid rate types and values (30% weight)
        COUNT(CASE 
            WHEN rate_type IN ('FIXED', 'PCT_BILLED', 'PCT_MEDICARE')
             AND rate_value > 0
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS valid_rate_values_pct,
        
        -- No overlapping date ranges (20% weight)
        1.0 - (
            COUNT(DISTINCT overlapping_rate_id) / NULLIF(COUNT(*), 0)
        ) AS no_overlapping_rates_pct,
        
        -- Coverage of high-volume procedures (10% weight)
        (
            SELECT COUNT(DISTINCT procedure_code)
            FROM (
                SELECT procedure_code
                FROM claims
                WHERE customer_id = fsr.customer_id
                GROUP BY procedure_code
                ORDER BY COUNT(*) DESC
                LIMIT 100
            ) top_procs
            WHERE procedure_code IN (
                SELECT procedure_code 
                FROM fee_schedule_rates 
                WHERE customer_id = fsr.customer_id
            )
        )::DECIMAL / 100 AS top_procedure_coverage_pct
        
    FROM fee_schedule_rates fsr
    GROUP BY customer_id
)
SELECT 
    (valid_procedure_codes_pct * 0.40 +
     valid_rate_values_pct * 0.30 +
     no_overlapping_rates_pct * 0.20 +
     top_procedure_coverage_pct * 0.10) AS fee_schedule_quality_score
FROM fee_schedule_quality;
```

**Impact:**
- Fee schedules could be garbage and dashboard shows "92% Excellent"
- Misleading confidence score → CFO trusts bad data

---

### GAP #8: Fee Schedule Change Tracking for Leakage Detection - MEDIUM ❌

**What's Missing:**

Payment leakage detection needs to compare:
- What was SUPPOSED to be paid (fee schedule rate)
- What was ACTUALLY paid (claim.allowed_amount)

But there's no historical fee schedule tracking.

**Problem:**

Claims have `date_of_service` in the past. To detect leakage, we need to know:
> "What was the fee schedule rate on the date of service?"

If fee schedules are updated (rates change), we lose historical rates.

**Required Approach:**

```sql
-- Never DELETE or UPDATE fee_schedule_rates
-- Always INSERT new records with new effective_date
-- Keep full history

-- When rate changes:
-- 1. Set termination_date on old record
UPDATE fee_schedule_rates
SET termination_date = '2026-03-31'
WHERE rate_id = 12345;

-- 2. Insert new record
INSERT INTO fee_schedule_rates (
    fee_schedule_id,
    procedure_code,
    rate_type,
    rate_value,
    effective_date,
    termination_date
) VALUES (
    'FS_001',
    '99213',
    'FIXED',
    150.00,
    '2026-04-01',
    NULL
);
```

**Leakage Detection Query (FIXED):**
```sql
-- Join to fee_schedule_rates with date range matching
SELECT 
    c.claim_id,
    c.procedure_code,
    c.allowed_amount AS actual_allowed,
    fsr.rate_value AS expected_allowed,
    (c.allowed_amount - fsr.rate_value) AS variance
FROM claims c
JOIN providers p 
    ON c.provider_npi = p.npi
JOIN fee_schedule_rates fsr 
    ON p.fee_schedule_id = fsr.fee_schedule_id
    AND c.procedure_code = fsr.procedure_code
    AND c.date_of_service BETWEEN fsr.effective_date 
        AND COALESCE(fsr.termination_date, '2099-12-31'::DATE)
WHERE c.customer_id = :customer_id
  AND ABS(c.allowed_amount - fsr.rate_value) > 50;
```

**Impact:**
- Without historical rates, leakage detection is IMPOSSIBLE
- This is a core product feature

---

### GAP #9: Fee Schedule Ingestion API - MEDIUM ❌

**What's Missing:**

The Data Curation TDD has upload endpoints for claims, enrollment, providers — but not fee schedules.

**Required Endpoint:**

```python
@router.post("/api/v1/data/upload/fee-schedules")
async def upload_fee_schedules(
    file: UploadFile,
    customer_id: str,
    fee_schedule_id: str,
    fee_schedule_name: str,
    effective_date: date
):
    """
    Upload fee schedule rates (CSV format)
    
    CSV columns:
    - procedure_code (required)
    - modifier_1 (optional)
    - modifier_2 (optional)
    - place_of_service (optional)
    - rate_type (required: FIXED, PCT_BILLED, PCT_MEDICARE)
    - rate_value (required)
    
    Returns:
        job_id: For tracking async processing
    """
    # Validate CSV format
    # Queue processing job
    # Return job_id
```

**Processing Flow:**
1. Parse CSV
2. Validate each rate (procedure code, rate type, value)
3. Check for duplicates/overlaps
4. Stage in staging_fee_schedule_rates table
5. Generate validation report
6. Await user confirmation
7. Commit to production fee_schedule_rates table
8. Refresh mv_active_fee_schedule_rates

**Impact:**
- Users can't upload fee schedules
- Product is unusable

---

### GAP #10: Reference Data Refresh Strategy - LOW ⚠️

**What's Missing:**

Medicare rates and procedure codes change annually. No refresh strategy documented.

**Required Process:**

**Annual CPT/HCPCS Update (January 1):**
1. Download new CPT code set from AMA (licensed)
2. Download new HCPCS codes from CMS (public)
3. Run diff against current codes
4. Insert new codes, mark deleted codes as inactive
5. Notify customers of changes via email
6. Flag fee schedules with obsolete procedure codes

**Annual Medicare Rate Update (January 1):**
1. Download Medicare Physician Fee Schedule from CMS
2. Import all ~1M rows (all localities)
3. Update medicare_rates table
4. Recalculate all benchmarks using new rates
5. Re-run leakage detection with new rates
6. Notify customers of material changes

**Quarterly HCPCS Update:**
1. Download quarterly HCPCS updates
2. Import changes
3. Validate against existing fee schedules

**Impact:**
- Without updates, product becomes stale and inaccurate
- Medicare rates change annually → all "% of Medicare" benchmarks wrong

---

## SUMMARY OF GAPS BY SEVERITY

### CRITICAL (Product Broken Without These) 🔴

1. ❌ Fee schedule validation and quality scoring
2. ❌ Medicare rate tables and annual updates
3. ❌ Procedure code reference tables (CPT/HCPCS)
4. ❌ Fee schedule change history tracking
5. ❌ Fee schedule ingestion API

### HIGH (Product Works But Slow/Limited) 🟡

6. ❌ Fee schedule materialized views (performance)
7. ❌ Scenario data structures and caching
8. ❌ Fee schedule quality in data confidence score

### MEDIUM (Nice to Have, Affects UX) 🟢

9. ⚠️ Reference data refresh automation
10. ⚠️ Fee schedule bulk update tools

---

## RECOMMENDED IMMEDIATE ACTIONS

### Week 1: Critical Infrastructure
1. Add medicare_rates table to Backend TDD
2. Add cpt_codes and hcpcs_codes tables to Backend TDD
3. Add fee schedule validation to Data Curation TDD
4. Add fee schedule quality scoring to Data Curation TDD

### Week 2: Data Ingestion
5. Add fee schedule upload API to Data Curation TDD
6. Add fee schedule staging table
7. Add fee schedule validation rules
8. Add reference data seeding scripts

### Week 3: Performance Optimization
9. Add mv_active_fee_schedule_rates to Data Curation TDD
10. Add scenario environment caching strategy
11. Add scenario_fee_schedule_overrides table

### Week 4: Quality & Monitoring
12. Update data quality score formula to include fee schedules
13. Add fee schedule change tracking documentation
14. Add reference data refresh schedule

---

## RISK ASSESSMENT

**Without These Fixes:**

- **Scenario simulation:** Fails completely (no fee schedule lookups)
- **Payment leakage detection:** Fails completely (no historical rates)
- **Benchmarks:** Incomplete (no % of Medicare calculations)
- **Data quality score:** Misleading (missing 15% of quality)
- **Product launch:** Impossible

**With These Fixes:**

- **Scenario simulation:** <2 min for 1M claims ✅
- **Payment leakage detection:** Works with historical accuracy ✅
- **Benchmarks:** Complete and accurate ✅
- **Data quality score:** Comprehensive ✅
- **Product launch:** Q2 2026 achievable ✅

---

**END OF CRITICAL GAP ANALYSIS**
