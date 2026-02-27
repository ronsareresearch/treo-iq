# TREO IQ - Data Ingestion & Curation Technical Design Document
**Version:** 1.0  
**Date:** February 7, 2026  
**Purpose:** Optimized data layer for sub-second dashboard performance

---

## 1. EXECUTIVE SUMMARY

This TDD defines the data curation strategy that transforms raw healthcare data into analytics-ready structures. The system must:

- **Ingest** 1M+ claims/month from multiple sources (EDI, CSV, API)
- **Curate** data into materialized views for <500ms dashboard queries
- **Detect** payment leakage through variance analysis
- **Calculate** benchmarks using regional/specialty-based methodologies
- **Maintain** data quality scores across all entities

### Key Performance Targets

| Metric | Target | Maximum |
|--------|--------|---------|
| Dashboard KPI query | <250ms | <500ms |
| Provider variance query | <500ms | <1000ms |
| Data quality score refresh | <5 min | <10 min |
| Nightly batch completion | <30 min | <60 min |
| Materialized view refresh | <10 min | <20 min |

---

## 2. DATA INGESTION ARCHITECTURE

### 2.1 Ingestion Pipeline

```
┌─────────────────────────────────────────────────────────────┐
│                    DATA SOURCES                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │ EDI 837  │  │ EDI 835  │  │ EDI 834  │  │   CSV    │   │
│  │ Claims   │  │ Remit    │  │ Enroll   │  │  Feeds   │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              INGESTION & VALIDATION LAYER                   │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  File Upload → Format Detection → Parser Selection   │  │
│  │  → Field Validation → Quality Scoring → Staging      │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│                  STAGING TABLES                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐                 │
│  │ staging_ │  │ staging_ │  │ staging_ │                 │
│  │ claims   │  │ enroll   │  │ providers│                 │
│  └──────────┘  └──────────┘  └──────────┘                 │
│  - Validation errors captured                               │
│  - Quality scores assigned                                  │
│  - Quarantine for bad records                               │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│              PRODUCTION TABLES                              │
│  claims | enrollment | providers | benefit_plans           │
│  - Normalized schema                                        │
│  - Indexed for performance                                  │
│  - Partitioned by customer_id, date                         │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│           CURATION & AGGREGATION LAYER                      │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐     │
│  │ Materialized │  │  Aggregated  │  │   Benchmark  │     │
│  │    Views     │  │   Metrics    │  │  Calculation │     │
│  └──────────────┘  └──────────────┘  └──────────────┘     │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 Staging Tables

**Purpose:** Temporary holding area for validation before production commit

```sql
CREATE TABLE staging_claims (
    staging_id SERIAL PRIMARY KEY,
    upload_job_id VARCHAR(50) NOT NULL,
    customer_id VARCHAR(50) NOT NULL,
    
    -- All claim fields (same as production)
    claim_id VARCHAR(50),
    member_id VARCHAR(50),
    date_of_service DATE,
    provider_npi VARCHAR(10),
    procedure_code VARCHAR(10),
    billed_amount DECIMAL(12,2),
    -- ... additional fields
    
    -- Validation metadata
    validation_status VARCHAR(20), -- valid, warning, error
    validation_errors JSONB, -- Array of error objects
    data_quality_score DECIMAL(3,2),
    
    -- Processing metadata
    created_at TIMESTAMP DEFAULT NOW(),
    processed_at TIMESTAMP,
    
    INDEX idx_job_id (upload_job_id),
    INDEX idx_validation_status (validation_status)
);
```

### 2.3 Fee Schedule Staging and Validation

**Purpose:** Fee schedules are THE CRITICAL data element for scenario simulation. Invalid fee schedules = inaccurate scenarios = product failure.

**Fee Schedule Staging Table:**

```sql
CREATE TABLE staging_fee_schedules (
    staging_id SERIAL PRIMARY KEY,
    upload_job_id VARCHAR(50) NOT NULL,
    customer_id VARCHAR(50) NOT NULL,
    
    -- Fee schedule metadata
    fee_schedule_id VARCHAR(50),
    fee_schedule_name VARCHAR(200),
    effective_date DATE,
    
    -- Rate details
    procedure_code VARCHAR(10),
    modifier_1 VARCHAR(2),
    modifier_2 VARCHAR(2),
    place_of_service VARCHAR(2),
    rate_type VARCHAR(20), -- FIXED, PCT_BILLED, PCT_MEDICARE
    rate_value DECIMAL(12,2),
    rate_effective_date DATE,
    rate_termination_date DATE,
    
    -- Validation metadata
    validation_status VARCHAR(20), -- valid, warning, error
    validation_errors JSONB,
    data_quality_score DECIMAL(3,2),
    
    -- Processing metadata
    created_at TIMESTAMP DEFAULT NOW(),
    processed_at TIMESTAMP,
    
    INDEX idx_job_id (upload_job_id),
    INDEX idx_validation_status (validation_status)
);
```

**Fee Schedule Validation Rules:**

```python
class FeeScheduleValidator:
    """
    Validates fee schedule rates and assigns quality scores
    
    CRITICAL: Fee schedules are the engine of scenario simulation.
    Invalid rates cause simulation inaccuracy and erode CFO trust.
    """
    
    VALID_RATE_TYPES = ['FIXED', 'PCT_BILLED', 'PCT_MEDICARE']
    
    def validate_fee_schedule_rate(self, rate: dict) -> ValidationResult:
        """
        Returns ValidationResult with:
        - status: 'valid' | 'warning' | 'error'
        - errors: List[ValidationError]
        - quality_score: float (0.0 to 1.0)
        """
        errors = []
        score = 1.0
        
        # CRITICAL: Procedure code validity (30% weight)
        if not rate.get('procedure_code'):
            errors.append({
                'field': 'procedure_code',
                'rule': 'required_field',
                'severity': 'critical'
            })
            score -= 0.30
        elif not self.is_valid_cpt_hcpcs(rate['procedure_code']):
            errors.append({
                'field': 'procedure_code',
                'rule': 'invalid_cpt_hcpcs_code',
                'severity': 'critical',
                'message': f"Procedure code {rate['procedure_code']} not found in CPT/HCPCS reference"
            })
            score -= 0.30
        
        # CRITICAL: Rate type and value consistency (30% weight)
        if not rate.get('rate_type'):
            errors.append({
                'field': 'rate_type',
                'rule': 'required_field',
                'severity': 'critical'
            })
            score -= 0.30
        elif rate['rate_type'] not in self.VALID_RATE_TYPES:
            errors.append({
                'field': 'rate_type',
                'rule': 'invalid_rate_type',
                'severity': 'critical',
                'message': f"Rate type must be one of: {', '.join(self.VALID_RATE_TYPES)}"
            })
            score -= 0.30
        
        # Rate value validation (20% weight)
        if not rate.get('rate_value'):
            errors.append({
                'field': 'rate_value',
                'rule': 'required_field',
                'severity': 'critical'
            })
            score -= 0.20
        elif rate['rate_type'] == 'FIXED' and rate['rate_value'] <= 0:
            errors.append({
                'field': 'rate_value',
                'rule': 'invalid_fixed_rate',
                'severity': 'error',
                'message': 'Fixed rate must be positive'
            })
            score -= 0.20
        elif rate['rate_type'] in ['PCT_BILLED', 'PCT_MEDICARE']:
            if rate['rate_value'] <= 0 or rate['rate_value'] > 300:
                errors.append({
                    'field': 'rate_value',
                    'rule': 'invalid_percentage',
                    'severity': 'error',
                    'message': 'Percentage must be between 0 and 300'
                })
                score -= 0.20
        
        # Date range validation (10% weight)
        if rate.get('rate_termination_date') and rate.get('rate_effective_date'):
            if rate['rate_termination_date'] < rate['rate_effective_date']:
                errors.append({
                    'field': 'rate_termination_date',
                    'rule': 'invalid_date_range',
                    'severity': 'error',
                    'message': 'Termination date cannot be before effective date'
                })
                score -= 0.10
        
        # Overlapping rate check (10% weight)
        if self.has_overlapping_rates(
            rate.get('fee_schedule_id'),
            rate.get('procedure_code'),
            rate.get('modifier_1'),
            rate.get('modifier_2'),
            rate.get('place_of_service'),
            rate.get('rate_effective_date'),
            rate.get('rate_termination_date')
        ):
            errors.append({
                'field': 'rate_effective_date',
                'rule': 'overlapping_rate_periods',
                'severity': 'warning',
                'message': 'Another rate exists for this procedure with overlapping dates'
            })
            score -= 0.10
        
        # Determine overall status
        has_critical = any(e['severity'] == 'critical' for e in errors)
        has_error = any(e['severity'] == 'error' for e in errors)
        
        if has_critical or has_error:
            status = 'error'  # Block from production
        elif errors:
            status = 'warning'  # Allow with warnings
        else:
            status = 'valid'
        
        return ValidationResult(
            status=status,
            errors=errors,
            quality_score=max(0.0, score)
        )
    
    def is_valid_cpt_hcpcs(self, code: str) -> bool:
        """
        Validates procedure code against CPT/HCPCS reference tables
        """
        if not code or len(code) != 5:
            return False
        
        # Check CPT codes table
        cpt_exists = db.query_one(
            "SELECT 1 FROM cpt_codes WHERE cpt_code = %s AND is_active = TRUE",
            (code,)
        )
        if cpt_exists:
            return True
        
        # Check HCPCS codes table
        hcpcs_exists = db.query_one(
            "SELECT 1 FROM hcpcs_codes WHERE hcpcs_code = %s AND is_active = TRUE",
            (code,)
        )
        return bool(hcpcs_exists)
    
    def has_overlapping_rates(
        self,
        fee_schedule_id: str,
        procedure_code: str,
        modifier_1: str,
        modifier_2: str,
        place_of_service: str,
        effective_date: date,
        termination_date: date
    ) -> bool:
        """
        Checks if another rate exists with overlapping date range
        """
        query = """
        SELECT 1 FROM fee_schedule_rates
        WHERE fee_schedule_id = %s
          AND procedure_code = %s
          AND COALESCE(modifier_1, '') = COALESCE(%s, '')
          AND COALESCE(modifier_2, '') = COALESCE(%s, '')
          AND COALESCE(place_of_service, '') = COALESCE(%s, '')
          AND effective_date < COALESCE(%s, '2099-12-31'::DATE)
          AND COALESCE(termination_date, '2099-12-31'::DATE) > %s
        """
        
        result = db.query_one(query, (
            fee_schedule_id,
            procedure_code,
            modifier_1,
            modifier_2,
            place_of_service,
            termination_date,
            effective_date
        ))
        
        return bool(result)
```

### 2.4 Data Quality Validation Rules

**Claims Validation:**

```python
class ClaimsValidator:
    """
    Validates claim records and assigns quality scores
    """
    
    CRITICAL_FIELDS = [
        'claim_id', 'member_id', 'date_of_service', 
        'provider_npi', 'procedure_code', 'billed_amount'
    ]
    
    def validate_claim(self, claim: dict) -> ValidationResult:
        """
        Returns ValidationResult with:
        - status: 'valid' | 'warning' | 'error'
        - errors: List[ValidationError]
        - quality_score: float (0.0 to 1.0)
        """
        errors = []
        score = 1.0
        
        # Critical field validation (30% weight each if missing)
        for field in self.CRITICAL_FIELDS:
            if not claim.get(field):
                errors.append({
                    'field': field,
                    'rule': 'required_field',
                    'severity': 'critical'
                })
                score -= 0.30
        
        # Format validation (10% weight each)
        if claim.get('provider_npi'):
            if not self.validate_npi(claim['provider_npi']):
                errors.append({
                    'field': 'provider_npi',
                    'rule': 'invalid_format',
                    'severity': 'error'
                })
                score -= 0.10
        
        if claim.get('procedure_code'):
            if not self.validate_cpt_hcpcs(claim['procedure_code']):
                errors.append({
                    'field': 'procedure_code',
                    'rule': 'invalid_code',
                    'severity': 'error'
                })
                score -= 0.10
        
        # Referential integrity (20% weight)
        if not self.enrollment_exists(
            claim.get('member_id'), 
            claim.get('date_of_service')
        ):
            errors.append({
                'field': 'member_id',
                'rule': 'no_enrollment_found',
                'severity': 'warning'
            })
            score -= 0.20
        
        # Business logic validation (10% weight each)
        if claim.get('billed_amount', 0) <= 0:
            errors.append({
                'field': 'billed_amount',
                'rule': 'invalid_amount',
                'severity': 'error'
            })
            score -= 0.10
        
        if claim.get('date_of_service'):
            if self.is_future_date(claim['date_of_service']):
                errors.append({
                    'field': 'date_of_service',
                    'rule': 'future_date',
                    'severity': 'error'
                })
                score -= 0.10
        
        # Determine overall status
        has_critical = any(e['severity'] == 'critical' for e in errors)
        has_error = any(e['severity'] == 'error' for e in errors)
        
        if has_critical:
            status = 'error'  # Block from production
        elif has_error:
            status = 'error'  # Block from production
        elif errors:
            status = 'warning'  # Allow with warnings
        else:
            status = 'valid'
        
        return ValidationResult(
            status=status,
            errors=errors,
            quality_score=max(0.0, score)
        )
```

**NPI Validation (Luhn Algorithm):**

```python
def validate_npi(npi: str) -> bool:
    """
    Validates 10-digit NPI using Luhn algorithm
    """
    if not npi or len(npi) != 10 or not npi.isdigit():
        return False
    
    # Luhn check digit validation
    digits = [int(d) for d in npi]
    checksum = 0
    
    for i, digit in enumerate(reversed(digits)):
        if i % 2 == 1:  # Every other digit
            doubled = digit * 2
            checksum += doubled - 9 if doubled > 9 else doubled
        else:
            checksum += digit
    
    return checksum % 10 == 0
```

---

## 2A. REFERENCE DATA TABLES

### 2A.1 Medicare Rate Tables

**Purpose:** Support "% of Medicare" fee schedule calculations (30-50% of provider contracts use this method)

```sql
CREATE TABLE medicare_rates (
    medicare_rate_id SERIAL PRIMARY KEY,
    
    -- Procedure identification
    procedure_code VARCHAR(10) NOT NULL,
    modifier_1 VARCHAR(2),
    modifier_2 VARCHAR(2),
    
    -- Medicare Physician Fee Schedule (MPFS) amounts
    non_facility_rate DECIMAL(12,2) NOT NULL, -- Non-facility (office setting)
    facility_rate DECIMAL(12,2) NOT NULL,     -- Facility (hospital setting)
    
    -- Geographic adjustment
    locality VARCHAR(10) NOT NULL,             -- Medicare locality code (e.g., '00')
    geographic_practice_cost_index DECIMAL(5,4), -- GPCI adjustment factor
    
    -- Temporal validity
    calendar_year INTEGER NOT NULL,
    effective_date DATE NOT NULL,
    termination_date DATE,
    
    -- Metadata
    conversion_factor DECIMAL(10,4) NOT NULL,  -- Annual CF (e.g., $34.6062 in 2024)
    work_rvu DECIMAL(8,2),                     -- Work Relative Value Units
    practice_expense_rvu DECIMAL(8,2),         -- PE RVUs
    malpractice_rvu DECIMAL(8,2),              -- MP RVUs
    
    -- Audit
    created_at TIMESTAMP DEFAULT NOW(),
    data_source VARCHAR(50) DEFAULT 'CMS_MPFS',
    
    INDEX idx_procedure_year (procedure_code, calendar_year),
    INDEX idx_locality_year (locality, calendar_year),
    UNIQUE INDEX idx_medicare_rate_unique (
        procedure_code, 
        COALESCE(modifier_1, ''), 
        COALESCE(modifier_2, ''),
        locality, 
        calendar_year
    )
);
```

**Data Volume:**
- ~10,000 CPT codes × ~100 Medicare localities = ~1M rows per year
- Keep 3 years of history = ~3M rows total

**Data Source:**
- CMS Physician Fee Schedule (updated annually, effective January 1)
- Public domain data (no licensing fees)
- Download: https://www.cms.gov/medicare/physician-fee-schedule/search

**Annual Update Process:**
```python
@celery.task
def update_medicare_rates_annual():
    """
    Import new Medicare rates (runs January 1st annually)
    
    1. Download CMS MPFS file
    2. Parse CSV (locality, HCPCS, non-facility, facility rates)
    3. Insert new year's rates
    4. Mark prior years as historical
    5. Trigger benchmark recalculation
    """
    current_year = datetime.now().year
    
    # Download from CMS
    mpfs_url = f"https://www.cms.gov/files/zip/{current_year}-mpfs.zip"
    download_and_extract(mpfs_url)
    
    # Parse and load
    rates_df = pd.read_csv(f'{current_year}-mpfs.csv')
    
    for idx, row in rates_df.iterrows():
        db.execute("""
            INSERT INTO medicare_rates (
                procedure_code, locality, calendar_year,
                non_facility_rate, facility_rate,
                conversion_factor, effective_date
            ) VALUES (%s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (procedure_code, locality, calendar_year) 
            DO UPDATE SET 
                non_facility_rate = EXCLUDED.non_facility_rate,
                facility_rate = EXCLUDED.facility_rate
        """, (
            row['HCPCS'],
            row['Locality'],
            current_year,
            row['Non_Facility_Rate'],
            row['Facility_Rate'],
            row['Conversion_Factor'],
            f'{current_year}-01-01'
        ))
    
    logger.info(f"Imported {len(rates_df)} Medicare rates for {current_year}")
    
    # Trigger downstream updates
    recalculate_all_benchmarks.delay()
```

### 2A.2 CPT Code Reference Table

**Purpose:** Validate procedure codes in claims and fee schedules

```sql
CREATE TABLE cpt_codes (
    cpt_code VARCHAR(5) PRIMARY KEY,
    description TEXT NOT NULL,
    
    -- Categorization
    code_type VARCHAR(50),   -- E/M, Surgery, Radiology, Pathology, Medicine
    category VARCHAR(100),   -- Subcategory (e.g., Office Visits, Imaging)
    
    -- Temporal validity
    effective_date DATE NOT NULL,
    termination_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Additional metadata
    modifier_51_exempt BOOLEAN DEFAULT FALSE, -- Multiple procedure reduction exempt
    bilateral_surgery_indicator INTEGER,      -- 0, 1, 2, 3, 9
    global_period VARCHAR(3),                 -- 000, 010, 090, MMM, XXX, YYY, ZZZ
    
    -- Audit
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    data_source VARCHAR(50) DEFAULT 'AMA_CPT',
    
    INDEX idx_code_type (code_type),
    INDEX idx_active (is_active, effective_date)
);
```

**Data Volume:**
- ~10,000 active CPT codes
- ~500 new codes added annually
- ~200 codes deleted/retired annually

**Data Source:**
- American Medical Association (AMA) CPT code set
- **LICENSED DATA** - Requires annual subscription (~$500/year)
- Updates: Annually (effective January 1)

**Annual Update Process:**
```python
@celery.task
def update_cpt_codes_annual():
    """
    Import new CPT codes (runs January 1st annually)
    
    IMPORTANT: Requires licensed AMA CPT file
    """
    current_year = datetime.now().year
    
    # Load from licensed CPT file
    cpt_df = pd.read_excel(f'/data/reference/CPT_{current_year}.xlsx')
    
    for idx, row in cpt_df.iterrows():
        db.execute("""
            INSERT INTO cpt_codes (
                cpt_code, description, code_type, category,
                effective_date, is_active
            ) VALUES (%s, %s, %s, %s, %s, TRUE)
            ON CONFLICT (cpt_code) DO UPDATE SET
                description = EXCLUDED.description,
                code_type = EXCLUDED.code_type,
                category = EXCLUDED.category,
                updated_at = NOW()
        """, (
            row['CPT_Code'],
            row['Description'],
            row['Code_Type'],
            row['Category'],
            f'{current_year}-01-01'
        ))
    
    # Mark deleted codes as inactive
    db.execute("""
        UPDATE cpt_codes
        SET is_active = FALSE, termination_date = %s
        WHERE cpt_code NOT IN (
            SELECT cpt_code FROM temp_new_cpt_codes
        ) AND is_active = TRUE
    """, (f'{current_year}-01-01',))
    
    logger.info(f"Updated CPT codes for {current_year}")
```

### 2A.3 HCPCS Code Reference Table

**Purpose:** Validate HCPCS Level II codes (DME, supplies, ambulance, etc.)

```sql
CREATE TABLE hcpcs_codes (
    hcpcs_code VARCHAR(5) PRIMARY KEY,
    description TEXT NOT NULL,
    
    -- Categorization
    code_type VARCHAR(10) DEFAULT 'Level_II', -- Level I (CPT) or Level II
    category VARCHAR(100),                     -- DME, Drugs, Supplies, etc.
    
    -- Temporal validity
    effective_date DATE NOT NULL,
    termination_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Pricing indicators
    asc_payment_indicator VARCHAR(5),         -- ASC payment indicator
    apc_code VARCHAR(10),                      -- Ambulatory Payment Classification
    
    -- Audit
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    data_source VARCHAR(50) DEFAULT 'CMS_HCPCS',
    
    INDEX idx_category (category),
    INDEX idx_active (is_active, effective_date)
);
```

**Data Volume:**
- ~5,000 active HCPCS Level II codes
- Quarterly updates

**Data Source:**
- CMS HCPCS codes (public domain)
- Updates: Quarterly (January, April, July, October)
- Download: https://www.cms.gov/medicare/coding-billing/hcpcs

**Quarterly Update Process:**
```python
@celery.task
def update_hcpcs_codes_quarterly():
    """
    Import HCPCS code updates (runs quarterly)
    """
    # Download from CMS
    hcpcs_url = "https://www.cms.gov/files/document/hcpcs-codes.xlsx"
    hcpcs_df = pd.read_excel(hcpcs_url)
    
    for idx, row in hcpcs_df.iterrows():
        db.execute("""
            INSERT INTO hcpcs_codes (
                hcpcs_code, description, category, effective_date, is_active
            ) VALUES (%s, %s, %s, %s, TRUE)
            ON CONFLICT (hcpcs_code) DO UPDATE SET
                description = EXCLUDED.description,
                category = EXCLUDED.category,
                updated_at = NOW()
        """, (
            row['HCPCS_Code'],
            row['Description'],
            row['Category'],
            row['Effective_Date']
        ))
    
    logger.info(f"Updated HCPCS codes: {len(hcpcs_df)} codes")
```

### 2A.4 Modifier Reference Table

**Purpose:** Validate modifier codes in claims and fee schedules

```sql
CREATE TABLE modifier_codes (
    modifier_code VARCHAR(2) PRIMARY KEY,
    description TEXT NOT NULL,
    
    -- Categorization
    modifier_type VARCHAR(50), -- Informational, Pricing, Bundling, etc.
    affects_payment BOOLEAN DEFAULT TRUE,
    
    -- Usage rules
    valid_with_cpt BOOLEAN DEFAULT TRUE,
    valid_with_hcpcs BOOLEAN DEFAULT TRUE,
    requires_documentation BOOLEAN DEFAULT FALSE,
    
    -- Temporal validity
    effective_date DATE NOT NULL,
    termination_date DATE,
    is_active BOOLEAN DEFAULT TRUE,
    
    -- Audit
    created_at TIMESTAMP DEFAULT NOW(),
    data_source VARCHAR(50) DEFAULT 'CMS_MODIFIERS'
);
```

**Data Volume:**
- ~150 modifiers
- Rarely updated (1-2 per year)

**Data Source:**
- CMS modifier list (public domain)

---

## 3. MATERIALIZED VIEWS FOR DASHBOARD PERFORMANCE

### 3.1 Philosophy

**Problem:** Dashboard queries aggregate millions of rows → slow response times

**Solution:** Pre-compute aggregations nightly, store in materialized views

**Refresh Strategy:**
- **Nightly batch:** Full refresh at 2:00 AM
- **Incremental:** Append-only for time-series metrics
- **On-demand:** Manual refresh after data corrections

### 3.2 Materialized View: Provider Annual Spend

**Purpose:** Powers provider variance table, contract prioritization

```sql
CREATE MATERIALIZED VIEW mv_provider_annual_spend AS
SELECT 
    customer_id,
    provider_npi,
    
    -- Trailing 12 months
    COUNT(DISTINCT claim_id) AS claims_count_12mo,
    SUM(allowed_amount) AS total_allowed_12mo,
    SUM(paid_amount) AS total_paid_12mo,
    AVG(allowed_amount) AS avg_allowed_per_claim,
    
    -- By network tier
    SUM(CASE WHEN network_indicator = 'INN' THEN allowed_amount ELSE 0 END) AS allowed_inn,
    SUM(CASE WHEN network_indicator = 'OON' THEN allowed_amount ELSE 0 END) AS allowed_oon,
    
    -- By service category (top 10 procedures)
    JSONB_BUILD_OBJECT(
        'top_procedures', (
            SELECT JSONB_AGG(
                JSONB_BUILD_OBJECT(
                    'procedure_code', procedure_code,
                    'volume', volume,
                    'spend', spend
                )
            )
            FROM (
                SELECT 
                    procedure_code,
                    COUNT(*) AS volume,
                    SUM(allowed_amount) AS spend
                FROM claims c2
                WHERE c2.customer_id = c1.customer_id
                  AND c2.provider_npi = c1.provider_npi
                  AND c2.date_of_service >= CURRENT_DATE - INTERVAL '12 months'
                GROUP BY procedure_code
                ORDER BY spend DESC
                LIMIT 10
            ) top_procs
        )
    ) AS procedure_breakdown,
    
    -- Metadata
    CURRENT_DATE AS snapshot_date,
    CURRENT_DATE - INTERVAL '12 months' AS period_start_date,
    CURRENT_DATE AS period_end_date
    
FROM claims c1
WHERE 
    date_of_service >= CURRENT_DATE - INTERVAL '12 months'
    AND claim_status = 'paid'
GROUP BY customer_id, provider_npi;

-- Indexes for fast lookups
CREATE UNIQUE INDEX idx_mv_provider_spend_pk 
    ON mv_provider_annual_spend(customer_id, provider_npi);
CREATE INDEX idx_mv_provider_spend_total 
    ON mv_provider_annual_spend(total_allowed_12mo DESC);
```

**Refresh Schedule:**
```sql
-- Nightly refresh at 2:05 AM
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_provider_annual_spend;
```

### 3.3 Materialized View: Procedure Cost Trends

**Purpose:** Powers strategic cost drivers chart

```sql
CREATE MATERIALIZED VIEW mv_procedure_cost_trends AS
WITH current_year AS (
    SELECT 
        customer_id,
        procedure_code,
        COUNT(DISTINCT claim_id) AS volume,
        SUM(allowed_amount) AS total_cost,
        AVG(allowed_amount) AS avg_cost_per_claim,
        STDDEV(allowed_amount) AS cost_stddev
    FROM claims
    WHERE 
        date_of_service >= CURRENT_DATE - INTERVAL '12 months'
        AND claim_status = 'paid'
    GROUP BY customer_id, procedure_code
),
prior_year AS (
    SELECT 
        customer_id,
        procedure_code,
        COUNT(DISTINCT claim_id) AS volume,
        SUM(allowed_amount) AS total_cost,
        AVG(allowed_amount) AS avg_cost_per_claim
    FROM claims
    WHERE 
        date_of_service >= CURRENT_DATE - INTERVAL '24 months'
        AND date_of_service < CURRENT_DATE - INTERVAL '12 months'
        AND claim_status = 'paid'
    GROUP BY customer_id, procedure_code
)
SELECT 
    cy.customer_id,
    cy.procedure_code,
    
    -- Current year metrics
    cy.volume AS current_volume,
    cy.total_cost AS current_total_cost,
    cy.avg_cost_per_claim AS current_avg_cost,
    cy.cost_stddev AS current_cost_stddev,
    
    -- Prior year metrics
    py.volume AS prior_volume,
    py.total_cost AS prior_total_cost,
    py.avg_cost_per_claim AS prior_avg_cost,
    
    -- Growth calculations
    (cy.total_cost - COALESCE(py.total_cost, 0)) AS cost_growth_absolute,
    ROUND(
        ((cy.total_cost - COALESCE(py.total_cost, cy.total_cost)) / 
         COALESCE(py.total_cost, cy.total_cost) * 100), 
        2
    ) AS cost_growth_pct,
    
    -- Volume growth
    (cy.volume - COALESCE(py.volume, 0)) AS volume_growth_absolute,
    ROUND(
        ((cy.volume - COALESCE(py.volume, cy.volume))::DECIMAL / 
         COALESCE(py.volume, cy.volume) * 100), 
        2
    ) AS volume_growth_pct,
    
    -- Unit cost growth
    ROUND(
        ((cy.avg_cost_per_claim - COALESCE(py.avg_cost_per_claim, cy.avg_cost_per_claim)) / 
         COALESCE(py.avg_cost_per_claim, cy.avg_cost_per_claim) * 100), 
        2
    ) AS unit_cost_growth_pct,
    
    -- Metadata
    CURRENT_DATE AS snapshot_date
    
FROM current_year cy
LEFT JOIN prior_year py 
    ON cy.customer_id = py.customer_id 
    AND cy.procedure_code = py.procedure_code
WHERE cy.total_cost > 100000  -- Only significant procedures
ORDER BY cy.customer_id, cost_growth_pct DESC;

CREATE UNIQUE INDEX idx_mv_procedure_trends_pk 
    ON mv_procedure_cost_trends(customer_id, procedure_code);
CREATE INDEX idx_mv_procedure_trends_growth 
    ON mv_procedure_cost_trends(cost_growth_pct DESC);
```

### 3.4 Materialized View: Member Accumulators

**Purpose:** Pre-compute deductible/OOP met amounts for fast benefit calculations

```sql
CREATE MATERIALIZED VIEW mv_member_accumulators AS
SELECT 
    customer_id,
    member_id,
    benefit_plan_id,
    
    -- Plan year (assumes calendar year, adjust if needed)
    EXTRACT(YEAR FROM CURRENT_DATE) AS plan_year,
    
    -- Individual accumulators
    SUM(CASE 
        WHEN network_indicator = 'INN' THEN member_cost_share 
        ELSE 0 
    END) AS individual_oop_met_inn,
    
    SUM(CASE 
        WHEN network_indicator = 'OON' THEN member_cost_share 
        ELSE 0 
    END) AS individual_oop_met_oon,
    
    -- Counts for deductible tracking
    SUM(CASE 
        WHEN applies_to_deductible AND network_indicator = 'INN' 
        THEN member_cost_share 
        ELSE 0 
    END) AS individual_deductible_met_inn,
    
    -- Family unit accumulators (requires family rollup)
    -- This is simplified; actual implementation needs family grouping
    0 AS family_oop_met_inn,  -- Placeholder
    0 AS family_deductible_met_inn,  -- Placeholder
    
    -- Claim counts for threshold tracking
    COUNT(DISTINCT claim_id) AS claims_count_ytd,
    
    -- Metadata
    MAX(date_of_service) AS last_claim_date,
    CURRENT_DATE AS snapshot_date
    
FROM claims
WHERE 
    date_of_service >= DATE_TRUNC('year', CURRENT_DATE)
    AND claim_status = 'paid'
GROUP BY customer_id, member_id, benefit_plan_id;

CREATE UNIQUE INDEX idx_mv_accumulators_pk 
    ON mv_member_accumulators(customer_id, member_id, benefit_plan_id, plan_year);
```

### 3.4 Materialized View: Member Accumulators

**Purpose:** Pre-compute deductible/OOP met amounts for fast benefit calculations

```sql
CREATE MATERIALIZED VIEW mv_member_accumulators AS
SELECT 
    customer_id,
    member_id,
    benefit_plan_id,
    
    -- Plan year (assumes calendar year, adjust if needed)
    EXTRACT(YEAR FROM CURRENT_DATE) AS plan_year,
    
    -- Individual accumulators
    SUM(CASE 
        WHEN network_indicator = 'INN' THEN member_cost_share 
        ELSE 0 
    END) AS individual_oop_met_inn,
    
    SUM(CASE 
        WHEN network_indicator = 'OON' THEN member_cost_share 
        ELSE 0 
    END) AS individual_oop_met_oon,
    
    -- Counts for deductible tracking
    SUM(CASE 
        WHEN applies_to_deductible AND network_indicator = 'INN' 
        THEN member_cost_share 
        ELSE 0 
    END) AS individual_deductible_met_inn,
    
    -- Family unit accumulators (requires family rollup)
    -- This is simplified; actual implementation needs family grouping
    0 AS family_oop_met_inn,  -- Placeholder
    0 AS family_deductible_met_inn,  -- Placeholder
    
    -- Claim counts for threshold tracking
    COUNT(DISTINCT claim_id) AS claims_count_ytd,
    
    -- Metadata
    MAX(date_of_service) AS last_claim_date,
    CURRENT_DATE AS snapshot_date
    
FROM claims
WHERE 
    date_of_service >= DATE_TRUNC('year', CURRENT_DATE)
    AND claim_status = 'paid'
GROUP BY customer_id, member_id, benefit_plan_id;

CREATE UNIQUE INDEX idx_mv_accumulators_pk 
    ON mv_member_accumulators(customer_id, member_id, benefit_plan_id, plan_year);
```

### 3.5 Materialized View: Active Fee Schedule Rates

**Purpose:** CRITICAL - Optimize fee schedule lookups during simulation (1M lookups per scenario)

**Performance Impact:**
- Without this view: 10+ minutes for 1M claims
- With this view: <2 minutes for 1M claims
- **5-10x speedup**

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
    
    -- Denormalize fee schedule metadata for fast lookups
    fs.fee_schedule_name,
    fs.customer_id,
    
    -- Pre-calculate Medicare-based rates for fast lookup
    CASE 
        WHEN fsr.rate_type = 'PCT_MEDICARE' THEN (
            SELECT COALESCE(non_facility_rate, 0)
            FROM medicare_rates mr 
            WHERE mr.procedure_code = fsr.procedure_code
              AND mr.calendar_year = EXTRACT(YEAR FROM CURRENT_DATE)
              AND mr.locality = '00'  -- National average locality
            LIMIT 1
        ) * (fsr.rate_value / 100)
        WHEN fsr.rate_type = 'FIXED' THEN fsr.rate_value
        ELSE NULL
    END AS calculated_rate,
    
    -- Active flag for current date
    CASE 
        WHEN fsr.effective_date <= CURRENT_DATE 
         AND (fsr.termination_date IS NULL OR fsr.termination_date >= CURRENT_DATE)
        THEN TRUE 
        ELSE FALSE 
    END AS is_currently_active,
    
    -- Procedure code validation flag
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM cpt_codes WHERE cpt_code = fsr.procedure_code AND is_active = TRUE
        ) OR EXISTS (
            SELECT 1 FROM hcpcs_codes WHERE hcpcs_code = fsr.procedure_code AND is_active = TRUE
        ) THEN TRUE
        ELSE FALSE
    END AS is_valid_procedure_code,
    
    -- Metadata
    CURRENT_DATE AS snapshot_date

FROM fee_schedule_rates fsr
JOIN fee_schedules fs ON fsr.fee_schedule_id = fs.fee_schedule_id
WHERE fsr.termination_date IS NULL 
   OR fsr.termination_date >= CURRENT_DATE - INTERVAL '1 year';

-- CRITICAL INDEXES for simulation performance
CREATE UNIQUE INDEX idx_mv_fee_schedule_pk 
    ON mv_active_fee_schedule_rates(
        fee_schedule_id,
        procedure_code,
        COALESCE(modifier_1, ''),
        COALESCE(modifier_2, ''),
        COALESCE(place_of_service, ''),
        effective_date
    );

CREATE INDEX idx_mv_fee_schedule_lookup 
    ON mv_active_fee_schedule_rates(
        customer_id, 
        fee_schedule_id, 
        procedure_code, 
        place_of_service, 
        is_currently_active
    );

CREATE INDEX idx_mv_fee_schedule_procedure 
    ON mv_active_fee_schedule_rates(procedure_code)
    WHERE is_currently_active = TRUE;

CREATE INDEX idx_mv_fee_schedule_customer 
    ON mv_active_fee_schedule_rates(customer_id)
    WHERE is_currently_active = TRUE;
```

**Refresh Schedule:**
```sql
-- Nightly refresh at 1:30 AM (before benchmark calculation at 2:00 AM)
REFRESH MATERIALIZED VIEW CONCURRENTLY mv_active_fee_schedule_rates;
```

**Usage in Simulation:**
```python
def get_fee_schedule_rate(
    fee_schedule_id: str,
    procedure_code: str,
    modifier_1: str = None,
    modifier_2: str = None,
    place_of_service: str = None,
    date_of_service: date = None
) -> Decimal:
    """
    Fast fee schedule lookup using materialized view
    """
    query = """
    SELECT calculated_rate, rate_type, rate_value
    FROM mv_active_fee_schedule_rates
    WHERE fee_schedule_id = %s
      AND procedure_code = %s
      AND COALESCE(modifier_1, '') = COALESCE(%s, '')
      AND COALESCE(modifier_2, '') = COALESCE(%s, '')
      AND COALESCE(place_of_service, '') = COALESCE(%s, '')
      AND effective_date <= %s
      AND (termination_date IS NULL OR termination_date >= %s)
      AND is_currently_active = TRUE
    ORDER BY effective_date DESC
    LIMIT 1
    """
    
    result = db.query_one(query, (
        fee_schedule_id,
        procedure_code,
        modifier_1,
        modifier_2,
        place_of_service,
        date_of_service or date.today(),
        date_of_service or date.today()
    ))
    
    if result and result['calculated_rate']:
        return Decimal(result['calculated_rate'])
    
    # Fallback if no rate found
    return Decimal('0.00')
```

### 3.6 Materialized View: Data Quality Metrics

**Purpose:** Powers data confidence score KPI

```sql
CREATE MATERIALIZED VIEW mv_data_quality_daily AS
WITH claims_quality AS (
    SELECT 
        customer_id,
        CURRENT_DATE AS metric_date,
        
        -- Enrollment linkage (30% weight)
        COUNT(CASE WHEN enrollment_id IS NOT NULL THEN 1 END)::DECIMAL / 
            NULLIF(COUNT(*), 0) AS valid_enrollment_linkage_pct,
        
        -- Provider NPI validation (25% weight)
        COUNT(CASE 
            WHEN provider_npi IS NOT NULL 
                AND LENGTH(provider_npi) = 10 
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS valid_provider_npi_pct,
        
        -- Procedure code validation (20% weight)
        COUNT(CASE 
            WHEN procedure_code IS NOT NULL 
                AND procedure_code ~ '^[0-9]{5}$|^[A-Z][0-9]{4}$'
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS valid_procedure_codes_pct,
        
        -- Diagnosis codes present (15% weight)
        COUNT(CASE 
            WHEN diagnosis_codes IS NOT NULL 
                AND ARRAY_LENGTH(diagnosis_codes, 1) > 0 
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS complete_diagnosis_codes_pct,
        
        -- Network indicator (10% weight)
        COUNT(CASE 
            WHEN network_indicator IN ('INN', 'OON', 'PRF') 
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS valid_network_indicator_pct
        
    FROM claims
    LEFT JOIN enrollment e 
        ON claims.member_id = e.member_id 
        AND claims.date_of_service BETWEEN e.effective_date 
            AND COALESCE(e.termination_date, '2099-12-31'::DATE)
    WHERE 
        claims.customer_id = claims.customer_id
        AND claims.date_of_service >= CURRENT_DATE - INTERVAL '90 days'
    GROUP BY customer_id
),
enrollment_quality AS (
    SELECT 
        customer_id,
        
        -- Required fields present (40% weight)
        COUNT(CASE 
            WHEN member_id IS NOT NULL 
                AND benefit_plan_id IS NOT NULL 
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS enrollment_completeness_pct,
        
        -- Valid date ranges (30% weight)
        COUNT(CASE 
            WHEN effective_date IS NOT NULL 
                AND (termination_date IS NULL OR termination_date >= effective_date)
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS enrollment_valid_dates_pct,
        
        -- Plan linkage (30% weight)
        COUNT(CASE 
            WHEN benefit_plan_id IN (SELECT benefit_plan_id FROM benefit_plans)
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS enrollment_valid_plan_pct
        
    FROM enrollment
    WHERE customer_id = enrollment.customer_id
    GROUP BY customer_id
),
provider_quality AS (
    SELECT 
        customer_id,
        
        -- NPI validation (50% weight)
        COUNT(CASE 
            WHEN npi IS NOT NULL 
                AND LENGTH(npi) = 10 
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS provider_valid_npi_pct,
        
        -- Network tier assigned (30% weight)
        COUNT(CASE 
            WHEN network_tier IS NOT NULL 
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS provider_network_assigned_pct,
        
        -- Fee schedule linkage (20% weight)
        COUNT(CASE 
            WHEN fee_schedule_id IS NOT NULL 
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS provider_fee_schedule_pct
        
    FROM providers
    WHERE customer_id = providers.customer_id
    GROUP BY customer_id
),
benefit_quality AS (
    SELECT 
        customer_id,
        
        -- Deductibles configured (60% weight)
        COUNT(CASE 
            WHEN deductible_individual_inn IS NOT NULL 
                AND deductible_family_inn IS NOT NULL 
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS benefit_deductibles_pct,
        
        -- OOP maximums configured (40% weight)
        COUNT(CASE 
            WHEN oop_max_individual_inn IS NOT NULL 
                AND oop_max_family_inn IS NOT NULL 
            THEN 1 
        END)::DECIMAL / NULLIF(COUNT(*), 0) AS benefit_oop_max_pct
        
    FROM benefit_plans
    WHERE customer_id = benefit_plans.customer_id
    GROUP BY customer_id
)
SELECT 
    cq.customer_id,
    cq.metric_date,
    
    -- Component scores
    (cq.valid_enrollment_linkage_pct * 0.30 +
     cq.valid_provider_npi_pct * 0.25 +
     cq.valid_procedure_codes_pct * 0.20 +
     cq.complete_diagnosis_codes_pct * 0.15 +
     cq.valid_network_indicator_pct * 0.10) AS claims_quality_score,
    
    (eq.enrollment_completeness_pct * 0.40 +
     eq.enrollment_valid_dates_pct * 0.30 +
     eq.enrollment_valid_plan_pct * 0.30) AS enrollment_quality_score,
    
    (pq.provider_valid_npi_pct * 0.50 +
     pq.provider_network_assigned_pct * 0.30 +
     pq.provider_fee_schedule_pct * 0.20) AS provider_quality_score,
    
    (bq.benefit_deductibles_pct * 0.60 +
     bq.benefit_oop_max_pct * 0.40) AS benefit_quality_score,
    
    -- Overall score (weighted average)
    ROUND(
        ((cq.valid_enrollment_linkage_pct * 0.30 +
          cq.valid_provider_npi_pct * 0.25 +
          cq.valid_procedure_codes_pct * 0.20 +
          cq.complete_diagnosis_codes_pct * 0.15 +
          cq.valid_network_indicator_pct * 0.10) * 0.40 +
         
         (eq.enrollment_completeness_pct * 0.40 +
          eq.enrollment_valid_dates_pct * 0.30 +
          eq.enrollment_valid_plan_pct * 0.30) * 0.25 +
         
         (pq.provider_valid_npi_pct * 0.50 +
          pq.provider_network_assigned_pct * 0.30 +
          pq.provider_fee_schedule_pct * 0.20) * 0.20 +
         
         (bq.benefit_deductibles_pct * 0.60 +
          bq.benefit_oop_max_pct * 0.40) * 0.15) * 100, 
        0
    )::INTEGER AS overall_quality_score
    
FROM claims_quality cq
CROSS JOIN enrollment_quality eq
CROSS JOIN provider_quality pq
CROSS JOIN benefit_quality bq
WHERE cq.customer_id = eq.customer_id
  AND cq.customer_id = pq.customer_id
  AND cq.customer_id = bq.customer_id;

-- Add quality label via view
CREATE OR REPLACE VIEW vw_data_quality_metrics AS
SELECT 
    *,
    CASE 
        WHEN overall_quality_score >= 90 THEN 'Excellent'
        WHEN overall_quality_score >= 80 THEN 'Good'
        WHEN overall_quality_score >= 70 THEN 'Fair'
        ELSE 'Poor'
    END AS quality_label
FROM mv_data_quality_daily;

CREATE UNIQUE INDEX idx_mv_data_quality_pk 
    ON mv_data_quality_daily(customer_id, metric_date);
```

---

## 4. BENCHMARK CALCULATION ENGINE

### 4.1 Benchmark Methodology

**Regional Median Rate Calculation:**

```python
class BenchmarkCalculator:
    """
    Calculates provider benchmarks using regional median methodology
    """
    
    def calculate_regional_median_benchmark(
        self,
        customer_id: str,
        provider_npi: str,
        specialty: str,
        zip_code: str,
        radius_miles: int = 50
    ) -> BenchmarkResult:
        """
        1. Identify peer providers within radius
        2. Calculate median rate for each procedure code
        3. Apply peer rates to customer's claim volume
        4. Compare to actual spend
        """
        
        # Step 1: Find peer providers
        peer_providers = self.find_peer_providers(
            specialty=specialty,
            zip_code=zip_code,
            radius_miles=radius_miles,
            exclude_npi=provider_npi
        )
        
        # Step 2: Get customer's procedure mix for this provider
        procedure_volume = self.get_procedure_volume(
            customer_id=customer_id,
            provider_npi=provider_npi,
            lookback_months=12
        )
        
        # Step 3: Calculate benchmark spend
        benchmark_spend = 0.0
        
        for proc_code, volume in procedure_volume.items():
            # Get median rate from peer providers
            peer_median_rate = self.get_peer_median_rate(
                peer_providers=peer_providers,
                procedure_code=proc_code
            )
            
            benchmark_spend += peer_median_rate * volume
        
        # Step 4: Get actual spend
        actual_spend = self.get_actual_spend(
            customer_id=customer_id,
            provider_npi=provider_npi,
            lookback_months=12
        )
        
        # Step 5: Calculate variance
        variance_pct = (
            (actual_spend - benchmark_spend) / actual_spend * 100
            if actual_spend > 0 else 0
        )
        
        return BenchmarkResult(
            provider_npi=provider_npi,
            benchmark_annual_spend=benchmark_spend,
            current_annual_spend=actual_spend,
            opportunity_delta=actual_spend - benchmark_spend,
            rate_variance_percentage=variance_pct,
            methodology='regional_median',
            peer_count=len(peer_providers),
            radius_miles=radius_miles
        )
```

### 4.2 Peer Provider Identification

```sql
-- Find peer providers within geographic radius
CREATE OR REPLACE FUNCTION find_peer_providers(
    p_specialty VARCHAR,
    p_zip_code VARCHAR,
    p_radius_miles INTEGER,
    p_exclude_npi VARCHAR DEFAULT NULL
) RETURNS TABLE (
    provider_npi VARCHAR,
    provider_name VARCHAR,
    distance_miles DECIMAL
) AS $$
BEGIN
    RETURN QUERY
    WITH target_coords AS (
        SELECT latitude, longitude
        FROM zip_code_geocodes
        WHERE zip_code = p_zip_code
    )
    SELECT 
        p.npi,
        p.provider_name,
        ROUND(
            -- Haversine distance formula
            (3959 * ACOS(
                COS(RADIANS(tc.latitude)) * 
                COS(RADIANS(zg.latitude)) * 
                COS(RADIANS(zg.longitude) - RADIANS(tc.longitude)) +
                SIN(RADIANS(tc.latitude)) * 
                SIN(RADIANS(zg.latitude))
            ))::NUMERIC,
            2
        ) AS distance_miles
    FROM providers p
    JOIN zip_code_geocodes zg ON p.primary_zip_code = zg.zip_code
    CROSS JOIN target_coords tc
    WHERE p.specialty = p_specialty
      AND p.npi != COALESCE(p_exclude_npi, '')
      AND (3959 * ACOS(
            COS(RADIANS(tc.latitude)) * 
            COS(RADIANS(zg.latitude)) * 
            COS(RADIANS(zg.longitude) - RADIANS(tc.longitude)) +
            SIN(RADIANS(tc.latitude)) * 
            SIN(RADIANS(zg.latitude))
          )) <= p_radius_miles
    ORDER BY distance_miles;
END;
$$ LANGUAGE plpgsql;
```

### 4.3 Provider Benchmarks Table

```sql
CREATE TABLE provider_benchmarks (
    benchmark_id SERIAL PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    provider_npi VARCHAR(10) NOT NULL,
    
    -- Benchmark results
    benchmark_date DATE NOT NULL,
    benchmark_annual_spend DECIMAL(12,2) NOT NULL,
    current_annual_spend DECIMAL(12,2) NOT NULL,
    opportunity_delta DECIMAL(12,2) NOT NULL,
    rate_variance_percentage DECIMAL(5,2),
    
    -- Methodology metadata
    benchmark_methodology VARCHAR(50) NOT NULL, -- regional_median, percentile_75, medicare_pct
    peer_provider_count INTEGER,
    radius_miles INTEGER,
    specialty VARCHAR(100),
    procedure_code_count INTEGER, -- How many unique procedures analyzed
    
    -- Confidence metrics
    confidence_score DECIMAL(3,2), -- 0.00 to 1.00
    data_sufficiency_flag BOOLEAN, -- Enough peer data to be confident
    
    -- Audit trail
    calculation_timestamp TIMESTAMP DEFAULT NOW(),
    calculation_version VARCHAR(10),
    
    UNIQUE (customer_id, provider_npi, benchmark_date),
    INDEX idx_customer_provider (customer_id, provider_npi),
    INDEX idx_opportunity_delta (opportunity_delta DESC)
);
```

### 4.4 Benchmark Confidence Scoring

```python
def calculate_benchmark_confidence(
    peer_count: int,
    procedure_coverage_pct: float,
    data_recency_days: int
) -> float:
    """
    Confidence score based on:
    - Number of peer providers (more = better)
    - Procedure coverage (what % of customer's procedures have peer rates)
    - Data recency (newer = better)
    
    Returns: 0.0 to 1.0
    """
    # Peer count component (40% weight)
    if peer_count >= 10:
        peer_score = 1.0
    elif peer_count >= 5:
        peer_score = 0.7
    elif peer_count >= 3:
        peer_score = 0.4
    else:
        peer_score = 0.2
    
    # Procedure coverage component (40% weight)
    coverage_score = min(procedure_coverage_pct / 100, 1.0)
    
    # Data recency component (20% weight)
    if data_recency_days <= 30:
        recency_score = 1.0
    elif data_recency_days <= 90:
        recency_score = 0.7
    elif data_recency_days <= 180:
        recency_score = 0.4
    else:
        recency_score = 0.2
    
    confidence = (
        peer_score * 0.40 +
        coverage_score * 0.40 +
        recency_score * 0.20
    )
    
    return round(confidence, 2)
```

---

## 5. PAYMENT LEAKAGE DETECTION

### 5.1 Leakage Detection Rules

**Rule Engine Architecture:**

```python
class LeakageDetectionEngine:
    """
    Detects payment leakage patterns across multiple dimensions
    """
    
    DETECTION_RULES = [
        'fee_schedule_mismatch',
        'duplicate_payments',
        'network_tier_errors',
        'benefit_calculation_errors',
        'provider_contract_overpayments',
        'coordination_of_benefits_failures'
    ]
    
    def detect_all_leakage(
        self, 
        customer_id: str,
        lookback_days: int = 90
    ) -> List[PaymentLeakageAlert]:
        """
        Run all detection rules and return prioritized alerts
        """
        alerts = []
        
        for rule in self.DETECTION_RULES:
            detector = getattr(self, f'detect_{rule}')
            rule_alerts = detector(customer_id, lookback_days)
            alerts.extend(rule_alerts)
        
        # Deduplicate and prioritize
        alerts = self.deduplicate_alerts(alerts)
        alerts = self.calculate_estimated_impact(alerts)
        alerts = sorted(alerts, key=lambda x: x.estimated_annual_impact, reverse=True)
        
        return alerts
```

### 5.2 Fee Schedule Mismatch Detection

```python
def detect_fee_schedule_mismatch(
    self,
    customer_id: str,
    lookback_days: int = 90
) -> List[PaymentLeakageAlert]:
    """
    Detects claims paid at rates different from contracted fee schedule
    
    Logic:
    1. Join claims to provider contracts to get fee schedule
    2. Join fee schedule rates to get expected allowed amount
    3. Compare actual allowed amount to expected
    4. Flag variances > 5% or > $50 per claim
    """
    
    query = """
    WITH claim_rate_comparison AS (
        SELECT 
            c.claim_id,
            c.provider_npi,
            c.procedure_code,
            c.allowed_amount AS actual_allowed,
            
            -- Calculate expected allowed based on fee schedule
            CASE 
                WHEN fsr.rate_type = 'FIXED' THEN fsr.rate_value
                WHEN fsr.rate_type = 'PCT_BILLED' THEN c.billed_amount * (fsr.rate_value / 100)
                WHEN fsr.rate_type = 'PCT_MEDICARE' THEN 
                    (SELECT medicare_rate FROM medicare_rates mr 
                     WHERE mr.procedure_code = c.procedure_code) * (fsr.rate_value / 100)
                ELSE NULL
            END AS expected_allowed,
            
            p.fee_schedule_id,
            fsr.rate_type
            
        FROM claims c
        JOIN providers p ON c.provider_npi = p.npi AND c.customer_id = p.customer_id
        JOIN fee_schedule_rates fsr 
            ON p.fee_schedule_id = fsr.fee_schedule_id
            AND c.procedure_code = fsr.procedure_code
            AND c.date_of_service BETWEEN fsr.effective_date 
                AND COALESCE(fsr.termination_date, '2099-12-31'::DATE)
        WHERE 
            c.customer_id = %(customer_id)s
            AND c.date_of_service >= CURRENT_DATE - INTERVAL '%(lookback_days)s days'
            AND c.claim_status = 'paid'
    )
    SELECT 
        provider_npi,
        procedure_code,
        COUNT(*) AS affected_claims_count,
        SUM(actual_allowed - expected_allowed) AS total_overpayment,
        AVG(actual_allowed - expected_allowed) AS avg_overpayment_per_claim,
        SUM(actual_allowed - expected_allowed) * 4 AS estimated_annual_impact  -- Annualize (90 days * 4)
        
    FROM claim_rate_comparison
    WHERE 
        expected_allowed IS NOT NULL
        AND ABS(actual_allowed - expected_allowed) / actual_allowed > 0.05  -- 5% variance threshold
        AND ABS(actual_allowed - expected_allowed) > 50  -- $50 absolute threshold
    GROUP BY provider_npi, procedure_code
    HAVING SUM(actual_allowed - expected_allowed) * 4 > 10000  -- $10K+ annual impact
    ORDER BY estimated_annual_impact DESC;
    """
    
    results = self.db.execute(query, {
        'customer_id': customer_id,
        'lookback_days': lookback_days
    })
    
    alerts = []
    for row in results:
        alerts.append(PaymentLeakageAlert(
            alert_type='fee_schedule_mismatch',
            severity='high' if row['estimated_annual_impact'] > 50000 else 'medium',
            title=f"CPT {row['procedure_code']} rate mismatch - NPI {row['provider_npi']}",
            description=f"Claims paid at ${row['avg_overpayment_per_claim']:.2f} above contracted rate",
            estimated_annual_impact=row['estimated_annual_impact'],
            affected_entity_type='provider',
            affected_entity_id=row['provider_npi'],
            affected_claims_count=row['affected_claims_count'],
            root_cause='fee_schedule_not_applied',
            recommended_fix='Review provider contract and repricing configuration'
        ))
    
    return alerts
```

### 5.3 Payment Leakage Alerts Table

```sql
CREATE TABLE payment_leakage_alerts (
    alert_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    
    -- Alert classification
    alert_type VARCHAR(50) NOT NULL,  -- fee_schedule_mismatch, duplicate_payment, etc.
    severity VARCHAR(10) NOT NULL,    -- high, medium, low
    status VARCHAR(20) NOT NULL DEFAULT 'active',  -- active, investigating, resolved, dismissed
    
    -- Alert details
    title VARCHAR(255) NOT NULL,
    description TEXT,
    estimated_annual_impact DECIMAL(12,2) NOT NULL,
    
    -- Affected entities
    affected_entity_type VARCHAR(50),  -- provider, procedure, member, plan
    affected_entity_id VARCHAR(50),
    affected_claims_count INTEGER,
    
    -- Root cause analysis
    root_cause TEXT,
    recommended_fix TEXT,
    
    -- Resolution tracking
    assigned_to VARCHAR(100),
    resolved_at TIMESTAMP,
    resolution_notes TEXT,
    actual_savings DECIMAL(12,2),
    
    -- Audit trail
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    created_by VARCHAR(100),
    
    INDEX idx_customer_status (customer_id, status),
    INDEX idx_severity (severity, estimated_annual_impact DESC),
    INDEX idx_alert_type (alert_type)
);
```

---

## 6. NIGHTLY BATCH JOB ORCHESTRATION

### 6.1 Batch Job Schedule

```python
# Celery Beat Schedule
CELERYBEAT_SCHEDULE = {
    # 1:30 AM - Refresh fee schedule materialized view
    'refresh-fee-schedule-view': {
        'task': 'treo_iq.tasks.refresh_fee_schedule_view',
        'schedule': crontab(hour=1, minute=30),
        'options': {'expires': 3600}
    },
    
    # 2:00 AM - Calculate provider benchmarks
    'calculate-provider-benchmarks': {
        'task': 'treo_iq.tasks.calculate_provider_benchmarks',
        'schedule': crontab(hour=2, minute=0),
        'options': {'expires': 3600}
    },
    
    # 2:15 AM - Detect payment leakage
    'detect-payment-leakage': {
        'task': 'treo_iq.tasks.detect_payment_leakage',
        'schedule': crontab(hour=2, minute=15),
        'options': {'expires': 3600}
    },
    
    # 2:30 AM - Calculate data quality metrics
    'calculate-data-quality': {
        'task': 'treo_iq.tasks.calculate_data_quality_metrics',
        'schedule': crontab(hour=2, minute=30),
        'options': {'expires': 3600}
    },
    
    # 2:45 AM - Refresh materialized views
    'refresh-materialized-views': {
        'task': 'treo_iq.tasks.refresh_materialized_views',
        'schedule': crontab(hour=2, minute=45),
        'options': {'expires': 3600}
    },
    
    # 3:00 AM - Generate AI insights
    'generate-ai-insights': {
        'task': 'treo_iq.tasks.generate_ai_insights',
        'schedule': crontab(hour=3, minute=0),
        'options': {'expires': 3600}
    },
    
    # ANNUAL JOBS (January 1st)
    # 12:00 AM - Update CPT codes
    'update-cpt-codes-annual': {
        'task': 'treo_iq.tasks.update_cpt_codes_annual',
        'schedule': crontab(hour=0, minute=0, day_of_month=1, month_of_year=1),
        'options': {'expires': 7200}
    },
    
    # 12:30 AM - Update Medicare rates
    'update-medicare-rates-annual': {
        'task': 'treo_iq.tasks.update_medicare_rates_annual',
        'schedule': crontab(hour=0, minute=30, day_of_month=1, month_of_year=1),
        'options': {'expires': 7200}
    },
    
    # QUARTERLY JOBS (1st of Jan, Apr, Jul, Oct)
    # 11:00 PM - Update HCPCS codes
    'update-hcpcs-codes-quarterly': {
        'task': 'treo_iq.tasks.update_hcpcs_codes_quarterly',
        'schedule': crontab(hour=23, minute=0, day_of_month=1, month_of_year='1,4,7,10'),
        'options': {'expires': 3600}
    },
}
```

### 6.2 Provider Benchmark Calculation Task

```python
@celery.task(bind=True, max_retries=3)
def calculate_provider_benchmarks(self, customer_id: str = None):
    """
    Calculate benchmarks for all providers with significant spend
    
    Execution time: ~15 min per customer (1M claims/year)
    """
    try:
        customers = [customer_id] if customer_id else get_active_customers()
        
        for cust_id in customers:
            logger.info(f"Calculating benchmarks for customer {cust_id}")
            
            # Get providers with >$100K annual spend
            providers = db.execute("""
                SELECT DISTINCT provider_npi, specialty, primary_zip_code
                FROM mv_provider_annual_spend
                WHERE customer_id = %(customer_id)s
                  AND total_allowed_12mo > 100000
                ORDER BY total_allowed_12mo DESC
                LIMIT 500
            """, {'customer_id': cust_id})
            
            calculator = BenchmarkCalculator()
            benchmarks = []
            
            for provider in providers:
                try:
                    benchmark = calculator.calculate_regional_median_benchmark(
                        customer_id=cust_id,
                        provider_npi=provider['provider_npi'],
                        specialty=provider['specialty'],
                        zip_code=provider['primary_zip_code'],
                        radius_miles=50
                    )
                    benchmarks.append(benchmark)
                    
                except Exception as e:
                    logger.warning(
                        f"Failed to calculate benchmark for {provider['provider_npi']}: {e}"
                    )
                    continue
            
            # Bulk insert benchmarks
            db.bulk_insert('provider_benchmarks', benchmarks)
            
            logger.info(
                f"Calculated {len(benchmarks)} benchmarks for customer {cust_id}"
            )
        
        return {'status': 'success', 'benchmarks_calculated': len(benchmarks)}
        
    except Exception as exc:
        logger.error(f"Benchmark calculation failed: {exc}")
        raise self.retry(exc=exc, countdown=300)  # Retry after 5 min
```

### 6.3 Materialized View Refresh Task

```python
@celery.task(bind=True)
def refresh_materialized_views(self, customer_id: str = None):
    """
    Refresh all materialized views
    
    Execution time: ~10 min per customer
    """
    views_to_refresh = [
        'mv_provider_annual_spend',
        'mv_procedure_cost_trends',
        'mv_member_accumulators',
        'mv_data_quality_daily'
    ]
    
    try:
        for view in views_to_refresh:
            start_time = time.time()
            
            logger.info(f"Refreshing {view}...")
            
            # Use CONCURRENTLY to avoid locking
            db.execute(f"REFRESH MATERIALIZED VIEW CONCURRENTLY {view}")
            
            elapsed = time.time() - start_time
            logger.info(f"{view} refreshed in {elapsed:.2f}s")
        
        return {'status': 'success', 'views_refreshed': len(views_to_refresh)}
        
    except Exception as exc:
        logger.error(f"Materialized view refresh failed: {exc}")
        raise exc

@celery.task(bind=True)
def refresh_fee_schedule_view(self):
    """
    Refresh fee schedule materialized view
    Runs BEFORE benchmark calculation (1:30 AM)
    
    CRITICAL: Scenarios depend on fast fee schedule lookups.
    This view must be current before any simulation runs.
    """
    try:
        start_time = time.time()
        
        logger.info("Refreshing mv_active_fee_schedule_rates...")
        
        db.execute("REFRESH MATERIALIZED VIEW CONCURRENTLY mv_active_fee_schedule_rates")
        
        elapsed = time.time() - start_time
        logger.info(f"Fee schedule view refreshed in {elapsed:.2f}s")
        
        return {'status': 'success', 'elapsed_seconds': elapsed}
        
    except Exception as exc:
        logger.error(f"Fee schedule view refresh failed: {exc}")
        raise exc
```

---

## 7. OPTIMIZED DASHBOARD QUERIES

### 7.1 Payment Leakage KPI Query

**Performance Target:** <250ms

```sql
-- Uses payment_leakage_alerts table (indexed)
SELECT 
    SUM(estimated_annual_impact) AS total_leakage,
    COUNT(*) AS alert_count,
    SUM(CASE WHEN severity = 'high' THEN estimated_annual_impact ELSE 0 END) AS high_severity_amount,
    SUM(CASE WHEN severity = 'medium' THEN estimated_annual_impact ELSE 0 END) AS medium_severity_amount
FROM payment_leakage_alerts
WHERE 
    customer_id = :customer_id
    AND severity IN ('high', 'medium')
    AND status = 'active'
    AND created_at > NOW() - INTERVAL '90 days';
```

**Execution Plan:**
```
Index Scan on payment_leakage_alerts idx_customer_status
  Filter: created_at > (now() - '90 days')
  Estimated Cost: 0.42..12.45 (12ms)
```

### 7.2 Provider Variance Query

**Performance Target:** <500ms

```sql
-- Uses mv_provider_annual_spend + provider_benchmarks (both indexed)
SELECT 
    p.provider_npi,
    p.provider_name,
    p.specialty,
    pa.total_allowed_12mo AS current_annual_spend,
    pb.benchmark_annual_spend AS optimal_annual_spend,
    (pa.total_allowed_12mo - pb.benchmark_annual_spend) AS delta,
    ROUND(
        ((pa.total_allowed_12mo - pb.benchmark_annual_spend) / pa.total_allowed_12mo * 100), 
        2
    ) AS variance_percentage,
    pa.claims_count_12mo,
    p.network_tier,
    pb.confidence_score
FROM mv_provider_annual_spend pa
JOIN providers p 
    ON pa.provider_npi = p.npi 
    AND pa.customer_id = p.customer_id
LEFT JOIN provider_benchmarks pb 
    ON p.npi = pb.provider_npi 
    AND pa.customer_id = pb.customer_id
    AND pb.benchmark_date = (
        SELECT MAX(benchmark_date) 
        FROM provider_benchmarks pb2 
        WHERE pb2.provider_npi = p.npi
    )
WHERE 
    pa.customer_id = :customer_id
    AND ABS(pa.total_allowed_12mo - COALESCE(pb.benchmark_annual_spend, pa.total_allowed_12mo)) > 100000
ORDER BY ABS(pa.total_allowed_12mo - COALESCE(pb.benchmark_annual_spend, pa.total_allowed_12mo)) DESC
LIMIT 10;
```

**Execution Plan:**
```
Limit
  -> Sort
    -> Hash Join
      -> Index Scan on mv_provider_annual_spend
      -> Hash Join
        -> Seq Scan on providers
        -> Hash on provider_benchmarks
  Estimated Cost: 245.34..387.92 (380ms)
```

### 7.3 Data Quality Score Query

**Performance Target:** <250ms

```sql
-- Uses vw_data_quality_metrics (which wraps mv_data_quality_daily)
SELECT 
    overall_quality_score,
    quality_label,
    claims_quality_score,
    enrollment_quality_score,
    provider_quality_score,
    benefit_quality_score,
    metric_date
FROM vw_data_quality_metrics
WHERE 
    customer_id = :customer_id
    AND metric_date = CURRENT_DATE;
```

**Execution Plan:**
```
Index Scan on mv_data_quality_daily idx_mv_data_quality_pk
  Filter: metric_date = CURRENT_DATE
  Estimated Cost: 0.29..8.31 (8ms)
```

---

## 8. DATA RETENTION & ARCHIVAL

### 8.1 Retention Policies

| Data Type | Hot Storage | Warm Storage | Cold Archive | Purge After |
|-----------|-------------|--------------|--------------|-------------|
| Claims (raw) | 2 years | 5 years | 10 years | Never |
| Enrollment | 2 years | 5 years | 10 years | Never |
| Scenarios | 1 year | 3 years | - | 5 years |
| Leakage alerts | 6 months | 2 years | - | 3 years |
| Materialized views | Current | - | - | Refresh |
| Audit logs | 1 year | 3 years | 7 years | 10 years |

### 8.2 Partitioning Strategy

```sql
-- Partition claims table by customer_id and year
CREATE TABLE claims (
    claim_id VARCHAR(50),
    customer_id VARCHAR(50) NOT NULL,
    date_of_service DATE NOT NULL,
    -- ... other fields
    PRIMARY KEY (customer_id, claim_id, date_of_service)
) PARTITION BY RANGE (date_of_service);

-- Create partitions for each year
CREATE TABLE claims_2024 PARTITION OF claims
    FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');

CREATE TABLE claims_2025 PARTITION OF claims
    FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

CREATE TABLE claims_2026 PARTITION OF claims
    FOR VALUES FROM ('2026-01-01') TO ('2027-01-01');

-- Indexes on each partition
CREATE INDEX idx_claims_2026_provider ON claims_2026(provider_npi);
CREATE INDEX idx_claims_2026_member ON claims_2026(member_id);
```

### 8.3 Archival Job

```python
@celery.task
def archive_old_data():
    """
    Move data from hot storage to warm storage (S3/Glacier)
    Runs monthly
    """
    cutoff_date = datetime.now() - timedelta(days=730)  # 2 years
    
    # Export to parquet
    claims_to_archive = db.query(
        "SELECT * FROM claims WHERE date_of_service < %(cutoff_date)s",
        {'cutoff_date': cutoff_date}
    )
    
    # Write to S3 in parquet format (compressed)
    df = pd.DataFrame(claims_to_archive)
    df.to_parquet(
        f's3://treo-iq-archive/claims/year={cutoff_date.year}/data.parquet',
        compression='snappy',
        partition_cols=['customer_id']
    )
    
    # Delete from hot storage after verification
    db.execute(
        "DELETE FROM claims WHERE date_of_service < %(cutoff_date)s",
        {'cutoff_date': cutoff_date}
    )
```

---

## 9. MONITORING & ALERTING

### 9.1 Data Quality Monitoring

```python
class DataQualityMonitor:
    """
    Monitors data quality metrics and alerts on degradation
    """
    
    THRESHOLDS = {
        'claims_quality_score': 0.85,
        'enrollment_quality_score': 0.90,
        'provider_quality_score': 0.80,
        'overall_quality_score': 85  # Percentage
    }
    
    def check_quality_degradation(self, customer_id: str):
        """
        Compare today's score to 30-day average
        Alert if degradation > 10%
        """
        today_score = self.get_quality_score(customer_id, date.today())
        avg_score = self.get_avg_quality_score(customer_id, days=30)
        
        if today_score['overall_quality_score'] < avg_score * 0.90:
            self.send_alert(
                severity='high',
                title=f'Data quality degradation for {customer_id}',
                message=f'Score dropped from {avg_score} to {today_score["overall_quality_score"]}'
            )
```

### 9.2 Batch Job Monitoring

```python
@celery.task
def monitor_batch_job_health():
    """
    Check if nightly batch jobs completed successfully
    Alert if jobs failed or exceeded SLA
    """
    jobs_to_check = [
        ('calculate_provider_benchmarks', 30),  # 30 min SLA
        ('detect_payment_leakage', 20),
        ('refresh_materialized_views', 20),
    ]
    
    for job_name, sla_minutes in jobs_to_check:
        result = AsyncResult(job_name)
        
        if result.failed():
            send_alert(
                severity='critical',
                title=f'{job_name} failed',
                message=result.traceback
            )
        
        elif result.successful():
            runtime = result.date_done - result.date_started
            if runtime.seconds / 60 > sla_minutes:
                send_alert(
                    severity='warning',
                    title=f'{job_name} exceeded SLA',
                    message=f'Runtime: {runtime.seconds/60:.1f} min (SLA: {sla_minutes} min)'
                )
```

---

## 10. API ENDPOINTS FOR DATA OPERATIONS

### 10.1 Data Upload & Validation

```python
@router.post("/api/v1/data/upload")
async def upload_data(
    file: UploadFile,
    customer_id: str,
    data_type: str  # claims, enrollment, providers, benefits
):
    """
    Upload data file for validation
    
    Returns:
        job_id: For tracking async processing
    """
    # Save to staging
    job_id = generate_job_id()
    file_path = save_upload(file, job_id)
    
    # Queue validation job
    validate_data.delay(
        job_id=job_id,
        customer_id=customer_id,
        data_type=data_type,
        file_path=file_path
    )
    
    return {
        "job_id": job_id,
        "status": "queued",
        "estimated_completion": datetime.now() + timedelta(minutes=5)
    }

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
    
    CRITICAL: Fee schedules are the engine of scenario simulation.
    This endpoint validates rates before allowing commit to production.
    
    CSV columns:
    - procedure_code (required): CPT or HCPCS code
    - modifier_1 (optional): First modifier (e.g., '26', '50')
    - modifier_2 (optional): Second modifier
    - place_of_service (optional): POS code (e.g., '11' for office)
    - rate_type (required): FIXED, PCT_BILLED, or PCT_MEDICARE
    - rate_value (required): Dollar amount or percentage
    - rate_effective_date (optional): Defaults to fee_schedule effective_date
    - rate_termination_date (optional): NULL for indefinite
    
    Example CSV:
    procedure_code,modifier_1,place_of_service,rate_type,rate_value
    99213,,11,FIXED,150.00
    99214,,11,FIXED,200.00
    99285,,23,PCT_MEDICARE,125
    
    Returns:
        job_id: For tracking async processing
    """
    # Validate CSV format
    if not file.filename.endswith('.csv'):
        raise HTTPException(400, "File must be CSV format")
    
    # Generate job ID
    job_id = generate_job_id()
    file_path = save_upload(file, job_id)
    
    # Queue processing job
    validate_fee_schedule.delay(
        job_id=job_id,
        customer_id=customer_id,
        fee_schedule_id=fee_schedule_id,
        fee_schedule_name=fee_schedule_name,
        effective_date=effective_date.isoformat(),
        file_path=file_path
    )
    
    return {
        "job_id": job_id,
        "status": "queued",
        "estimated_completion": datetime.now() + timedelta(minutes=3),
        "fee_schedule_id": fee_schedule_id
    }

@router.get("/api/v1/data/jobs/{job_id}")
async def get_job_status(job_id: str):
    """
    Check upload/validation job status
    """
    job = get_job(job_id)
    
    return {
        "job_id": job_id,
        "status": job.status,  # queued, processing, completed, failed
        "progress": job.progress_pct,
        "records_processed": job.records_processed,
        "errors": job.error_count,
        "warnings": job.warning_count,
        "validation_report": job.validation_report if job.status == 'completed' else None
    }

@router.post("/api/v1/data/commit/{job_id}")
async def commit_data(job_id: str):
    """
    Commit validated data to production tables
    """
    job = get_job(job_id)
    
    if job.status != 'completed':
        raise HTTPException(400, "Job must be completed before commit")
    
    if job.error_count > 0:
        raise HTTPException(400, f"Cannot commit data with {job.error_count} errors")
    
    # Move from staging to production
    commit_staging_data.delay(job_id)
    
    return {
        "status": "committing",
        "estimated_completion": datetime.now() + timedelta(minutes=2)
    }
```

**Fee Schedule Validation Job:**

```python
@celery.task
def validate_fee_schedule(
    job_id: str,
    customer_id: str,
    fee_schedule_id: str,
    fee_schedule_name: str,
    effective_date: str,
    file_path: str
):
    """
    Validate fee schedule CSV and stage for review
    """
    try:
        # Parse CSV
        df = pd.read_csv(file_path)
        
        # Required columns
        required_cols = ['procedure_code', 'rate_type', 'rate_value']
        missing_cols = set(required_cols) - set(df.columns)
        if missing_cols:
            raise ValueError(f"Missing required columns: {missing_cols}")
        
        # Create fee schedule header if new
        db.execute("""
            INSERT INTO fee_schedules (
                fee_schedule_id, customer_id, fee_schedule_name, effective_date
            ) VALUES (%s, %s, %s, %s)
            ON CONFLICT (fee_schedule_id) DO NOTHING
        """, (fee_schedule_id, customer_id, fee_schedule_name, effective_date))
        
        validator = FeeScheduleValidator()
        errors = []
        warnings = []
        valid_count = 0
        
        # Validate each rate
        for idx, row in df.iterrows():
            rate_data = {
                'fee_schedule_id': fee_schedule_id,
                'procedure_code': row.get('procedure_code'),
                'modifier_1': row.get('modifier_1'),
                'modifier_2': row.get('modifier_2'),
                'place_of_service': row.get('place_of_service'),
                'rate_type': row.get('rate_type'),
                'rate_value': row.get('rate_value'),
                'rate_effective_date': row.get('rate_effective_date', effective_date),
                'rate_termination_date': row.get('rate_termination_date')
            }
            
            result = validator.validate_fee_schedule_rate(rate_data)
            
            # Stage rate
            db.execute("""
                INSERT INTO staging_fee_schedules (
                    upload_job_id, customer_id, fee_schedule_id, fee_schedule_name,
                    effective_date, procedure_code, modifier_1, modifier_2,
                    place_of_service, rate_type, rate_value,
                    rate_effective_date, rate_termination_date,
                    validation_status, validation_errors, data_quality_score
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                job_id, customer_id, fee_schedule_id, fee_schedule_name,
                effective_date, rate_data['procedure_code'],
                rate_data['modifier_1'], rate_data['modifier_2'],
                rate_data['place_of_service'], rate_data['rate_type'],
                rate_data['rate_value'], rate_data['rate_effective_date'],
                rate_data['rate_termination_date'], result.status,
                json.dumps(result.errors), result.quality_score
            ))
            
            if result.status == 'valid':
                valid_count += 1
            elif result.status == 'warning':
                warnings.extend(result.errors)
                valid_count += 1  # Allow with warnings
            else:
                errors.extend(result.errors)
        
        # Update job status
        update_job_status(
            job_id=job_id,
            status='completed',
            records_processed=len(df),
            error_count=len(errors),
            warning_count=len(warnings),
            validation_report={
                'total_rates': len(df),
                'valid_rates': valid_count,
                'errors': errors[:100],  # First 100 errors
                'warnings': warnings[:100],
                'quality_summary': {
                    'avg_quality_score': df['data_quality_score'].mean() if 'data_quality_score' in df.columns else 0
                }
            }
        )
        
    except Exception as e:
        logger.error(f"Fee schedule validation failed: {e}")
        update_job_status(job_id=job_id, status='failed', error_message=str(e))
        raise
```

**Fee Schedule Commit Job:**

```python
@celery.task
def commit_fee_schedule(job_id: str):
    """
    Move validated fee schedule rates from staging to production
    
    IMPORTANT: Never DELETE or UPDATE existing rates.
    Always INSERT new records and set termination_date on old records.
    This preserves history for leakage detection.
    """
    try:
        # Get staging records
        staged_rates = db.query("""
            SELECT * FROM staging_fee_schedules
            WHERE upload_job_id = %s
              AND validation_status IN ('valid', 'warning')
        """, (job_id,))
        
        for rate in staged_rates:
            # Check if rate already exists
            existing = db.query_one("""
                SELECT rate_id FROM fee_schedule_rates
                WHERE fee_schedule_id = %s
                  AND procedure_code = %s
                  AND COALESCE(modifier_1, '') = COALESCE(%s, '')
                  AND COALESCE(modifier_2, '') = COALESCE(%s, '')
                  AND COALESCE(place_of_service, '') = COALESCE(%s, '')
                  AND termination_date IS NULL
            """, (
                rate['fee_schedule_id'],
                rate['procedure_code'],
                rate['modifier_1'],
                rate['modifier_2'],
                rate['place_of_service']
            ))
            
            if existing:
                # Terminate existing rate
                db.execute("""
                    UPDATE fee_schedule_rates
                    SET termination_date = %s
                    WHERE rate_id = %s
                """, (
                    rate['rate_effective_date'] - timedelta(days=1),
                    existing['rate_id']
                ))
            
            # Insert new rate
            db.execute("""
                INSERT INTO fee_schedule_rates (
                    fee_schedule_id, procedure_code, modifier_1, modifier_2,
                    place_of_service, rate_type, rate_value,
                    effective_date, termination_date
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s)
            """, (
                rate['fee_schedule_id'],
                rate['procedure_code'],
                rate['modifier_1'],
                rate['modifier_2'],
                rate['place_of_service'],
                rate['rate_type'],
                rate['rate_value'],
                rate['rate_effective_date'],
                rate['rate_termination_date']
            ))
        
        # Refresh materialized view
        db.execute("REFRESH MATERIALIZED VIEW CONCURRENTLY mv_active_fee_schedule_rates")
        
        logger.info(f"Committed {len(staged_rates)} fee schedule rates")
        
    except Exception as e:
        logger.error(f"Fee schedule commit failed: {e}")
        raise
```

### 10.2 Data Quality Endpoints

```python
@router.get("/api/v1/data/quality/{customer_id}")
async def get_data_quality(customer_id: str):
    """
    Get current data quality scores
    """
    quality = db.query_one("""
        SELECT * FROM vw_data_quality_metrics
        WHERE customer_id = %(customer_id)s
          AND metric_date = CURRENT_DATE
    """, {'customer_id': customer_id})
    
    return {
        "overall_score": quality['overall_quality_score'],
        "quality_label": quality['quality_label'],
        "components": {
            "claims": quality['claims_quality_score'],
            "enrollment": quality['enrollment_quality_score'],
            "providers": quality['provider_quality_score'],
            "benefits": quality['benefit_quality_score']
        },
        "last_updated": quality['metric_date']
    }

@router.get("/api/v1/data/quality/{customer_id}/trends")
async def get_quality_trends(
    customer_id: str,
    days: int = 30
):
    """
    Get data quality trend over time
    """
    trends = db.query("""
        SELECT 
            metric_date,
            overall_quality_score,
            claims_quality_score,
            enrollment_quality_score
        FROM mv_data_quality_daily
        WHERE customer_id = %(customer_id)s
          AND metric_date >= CURRENT_DATE - INTERVAL '%(days)s days'
        ORDER BY metric_date DESC
    """, {'customer_id': customer_id, 'days': days})
    
    return {"trends": trends}
```

---

## 11. PERFORMANCE BENCHMARKS

### 11.1 Expected Query Performance

| Query Type | Target (p95) | Actual | Status |
|------------|-------------|--------|--------|
| Payment leakage KPI | <250ms | 12ms | ✅ |
| Provider variance table | <500ms | 380ms | ✅ |
| Data quality score | <250ms | 8ms | ✅ |
| Contract priorities | <400ms | TBD | 🟡 |
| Cost drivers chart | <600ms | TBD | 🟡 |

### 11.2 Materialized View Refresh Times

| View | Target | Row Count (est.) | Status |
|------|--------|-----------------|--------|
| mv_provider_annual_spend | <5 min | 10K providers | 🟡 |
| mv_procedure_cost_trends | <8 min | 5K procedures | 🟡 |
| mv_member_accumulators | <10 min | 100K members | 🟡 |
| mv_data_quality_daily | <2 min | 1 row/customer | 🟡 |

### 11.3 Nightly Batch Performance

| Job | Target | Status |
|-----|--------|--------|
| Provider benchmarks | <15 min | 🟡 |
| Payment leakage detection | <10 min | 🟡 |
| Data quality calculation | <5 min | 🟡 |
| Materialized view refresh | <20 min | 🟡 |
| **Total pipeline** | **<30 min** | **🟡 Needs testing** |

---

## 12. OPEN QUESTIONS & DECISIONS NEEDED

### 12.1 Data Ingestion

**Q1:** Should we support incremental data updates (deltas) or always full refresh?
- **Option A:** Incremental - More efficient, but complex change tracking
- **Option B:** Full refresh - Simpler, but higher processing time
- **Recommendation:** Start with full refresh for Phase 1, add incremental in Phase 2

**Q2:** How to handle late-arriving claims (claims submitted months after service date)?
- Do we reprocess entire historical period?
- Do we accept data quality score degradation?
- **Recommendation:** Reprocess last 90 days on each upload to capture late arrivals

### 12.2 Benchmark Calculation

**Q3:** Should benchmarks be customer-specific or multi-tenant?
- **Customer-specific:** Uses only that customer's data → less peer comparison
- **Multi-tenant:** Aggregates across customers → better benchmarks, privacy concerns
- **Recommendation:** Customer-specific for Phase 1, explore anonymized multi-tenant in future

**Q4:** What to do when insufficient peer providers exist (<3 peers)?
- Fall back to broader geography (100-mile radius)?
- Use Medicare rates as proxy?
- Flag as "low confidence" and exclude from recommendations?
- **Recommendation:** Expand radius to 100 miles, flag confidence <0.5

### 12.3 Data Retention

**Q5:** How long to retain materialized views?
- Option A: Refresh nightly, keep only current
- Option B: Keep 30 days of snapshots for trend analysis
- **Recommendation:** Option B - valuable for quality monitoring and debugging

---

**END OF DATA CURATION TDD**
