# TREO IQ - Backend Technical Design Document
**Version:** 1.0  
**Date:** February 2026  
**Status:** Phase 1 Blueprint

---

## 1. EXECUTIVE SUMMARY

TREO IQ is a decision intelligence platform that enables healthcare payer CFOs to model payment policy scenarios in real-time. The backend system must process 1M+ claims in under 2 minutes with >95% accuracy while detecting payment leakage through configuration variance analysis.

### Core Technical Requirements
- **Performance:** <2 minutes for 1M claims simulation
- **Accuracy:** >95% match to actual adjudication outcomes
- **Scale:** Support 100K-5M claims/year, 10K-500K members
- **Availability:** >99% uptime
- **Security:** HIPAA-compliant data handling, PHI protection

---

## 2. SYSTEM ARCHITECTURE

### 2.1 High-Level Architecture

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                     API Gateway Layer                        â”‚
â”‚  - Authentication/Authorization (OAuth 2.0 + JWT)           â”‚
â”‚  - Rate Limiting & Throttling                               â”‚
â”‚  - Request Validation                                        â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                            â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                   Application Layer                          â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”     â”‚
â”‚  â”‚   Scenario    â”‚  â”‚  Simulation  â”‚  â”‚   Leakage    â”‚     â”‚
â”‚  â”‚  Management   â”‚  â”‚    Engine    â”‚  â”‚  Detection   â”‚     â”‚
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜     â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                            â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                    Core Engine Layer                         â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”     â”‚
â”‚  â”‚  Adjudication â”‚  â”‚  Benefit     â”‚  â”‚  Provider    â”‚     â”‚
â”‚  â”‚    Rules      â”‚  â”‚ Calculation  â”‚  â”‚   Network    â”‚     â”‚
â”‚  â”‚    Engine     â”‚  â”‚    Engine    â”‚  â”‚   Resolver   â”‚     â”‚
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜     â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                            â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                    Data Access Layer                         â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”     â”‚
â”‚  â”‚  Claims      â”‚  â”‚  Enrollment  â”‚  â”‚  Benefit     â”‚     â”‚
â”‚  â”‚  Repository  â”‚  â”‚  Repository  â”‚  â”‚  Repository  â”‚     â”‚
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜     â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                            â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                  Data Storage Layer                          â”‚
â”‚  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”  â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”     â”‚
â”‚  â”‚  PostgreSQL  â”‚  â”‚   Redis      â”‚  â”‚  S3/Blob     â”‚     â”‚
â”‚  â”‚  (Primary)   â”‚  â”‚  (Cache)     â”‚  â”‚  Storage     â”‚     â”‚
â”‚  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜  â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜     â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

### 2.2 Technology Stack

**Runtime & Framework:**
- Language: Python 3.11+ (for data processing, ML capabilities)
- Framework: FastAPI (async, high-performance REST API)
- Alternative: Node.js + TypeScript for microservices requiring extreme concurrency

**Data Storage:**
- Primary Database: PostgreSQL 15+ (ACID compliance, JSON support)
- Caching: Redis 7+ (session, computation cache)
- Object Storage: AWS S3 / Azure Blob (raw file uploads, exports)
- Time-Series: TimescaleDB (performance metrics, audit logs)

**Processing & Compute:**
- Background Jobs: Celery + RabbitMQ
- Data Processing: Pandas, NumPy (vectorized operations)
- Rules Engine: Custom Python rules engine OR Drools (Java-based)

**Infrastructure:**
- Container: Docker
- Orchestration: Kubernetes (production)
- Cloud: AWS (primary), Azure (alternative)
- CI/CD: GitHub Actions / GitLab CI

---

## 3. MODULE SPECIFICATIONS

---

### MODULE 1: DATA INGESTION & VALIDATION

**Purpose:** Ingest, validate, and normalize customer data from multiple sources (EDI 837/835/834, CSV, database extracts).

#### 3.1.1 Data Sources

| Source Type | Format | Standard | Priority |
|-------------|--------|----------|----------|
| Claims | EDI 837I/P/D, CSV | HIPAA 5010 | P0 |
| Remittance | EDI 835, CSV | HIPAA 5010 | P0 |
| Enrollment | EDI 834, CSV | HIPAA 5010 | P0 |
| Provider Data | CSV, JSON, Database | Custom | P0 |
| Benefit Plans | JSON, Excel, Database | Custom | P0 |
| Fee Schedules | CSV, Database | Custom | P0 |

#### 3.1.2 Sub-Components

**A. File Upload Handler**
```python
class FileUploadHandler:
    def accept_file(file: UploadFile, customer_id: str) -> JobId
    def validate_format(file: File) -> ValidationResult
    def quarantine_invalid(file: File, errors: List[Error]) -> None
```

**B. EDI Parser**
- Library: `pyx12` (Python X12 parser) OR custom parser
- Supports: 837 (Claims), 835 (Remittance), 834 (Enrollment)
- Outputs: Normalized JSON structure

**C. Data Validator**
```python
class DataValidator:
    def validate_claims(data: ClaimsDataFrame) -> ValidationReport
    def validate_enrollment(data: EnrollmentDataFrame) -> ValidationReport
    def validate_benefit_plans(data: BenefitPlanData) -> ValidationReport
    
    # Rule examples:
    # - Required fields present
    # - Date format validation (ISO 8601)
    # - NPI validation (10 digits, Luhn check)
    # - CPT/HCPCS code format validation
    # - Cross-reference integrity (Member ID in claims exists in enrollment)
```

#### 3.1.3 Data Models

**Claims Table**
```sql
CREATE TABLE claims (
    claim_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    claim_line_number INTEGER NOT NULL,
    member_id VARCHAR(50) NOT NULL,
    date_of_service DATE NOT NULL,
    provider_npi VARCHAR(10) NOT NULL,
    provider_tax_id VARCHAR(20),
    procedure_code VARCHAR(10) NOT NULL, -- CPT/HCPCS
    modifier_1 VARCHAR(2),
    modifier_2 VARCHAR(2),
    modifier_3 VARCHAR(2),
    modifier_4 VARCHAR(2),
    diagnosis_codes TEXT[], -- Array of ICD-10 codes
    place_of_service VARCHAR(2),
    revenue_code VARCHAR(4), -- For institutional claims
    billed_amount DECIMAL(12,2) NOT NULL,
    allowed_amount DECIMAL(12,2),
    paid_amount DECIMAL(12,2),
    member_cost_share DECIMAL(12,2),
    network_indicator VARCHAR(3), -- INN, OON, PRF
    data_quality_score DECIMAL(3,2), -- 0.00 to 1.00
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    INDEX idx_member_id (member_id),
    INDEX idx_provider_npi (provider_npi),
    INDEX idx_date_of_service (date_of_service),
    INDEX idx_procedure_code (procedure_code)
);
```

**Enrollment Table**
```sql
CREATE TABLE enrollment (
    enrollment_id SERIAL PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    member_id VARCHAR(50) NOT NULL,
    benefit_plan_id VARCHAR(50) NOT NULL,
    effective_date DATE NOT NULL,
    termination_date DATE,
    age INTEGER,
    gender VARCHAR(1),
    zip_code VARCHAR(10),
    coverage_type VARCHAR(20), -- individual, family, employee+spouse, etc.
    network_tier VARCHAR(20), -- standard, preferred, narrow
    subscriber_id VARCHAR(50), -- For family dependencies
    relationship_code VARCHAR(2), -- 01=subscriber, 03=spouse, 19=child
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE (customer_id, member_id, effective_date),
    INDEX idx_member_benefit_plan (member_id, benefit_plan_id),
    INDEX idx_effective_dates (effective_date, termination_date)
);
```

**Benefit Plans Table**
```sql
CREATE TABLE benefit_plans (
    benefit_plan_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    plan_name VARCHAR(200) NOT NULL,
    plan_type VARCHAR(50), -- HMO, PPO, EPO, POS
    effective_date DATE NOT NULL,
    termination_date DATE,
    
    -- Deductibles
    deductible_individual_inn DECIMAL(10,2),
    deductible_family_inn DECIMAL(10,2),
    deductible_individual_oon DECIMAL(10,2),
    deductible_family_oon DECIMAL(10,2),
    
    -- Out-of-Pocket Maximums
    oop_max_individual_inn DECIMAL(10,2),
    oop_max_family_inn DECIMAL(10,2),
    oop_max_individual_oon DECIMAL(10,2),
    oop_max_family_oon DECIMAL(10,2),
    
    -- Configuration JSONB for complex rules
    benefit_configuration JSONB, -- Coinsurance, copays, limits by service category
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    INDEX idx_customer_plan (customer_id, benefit_plan_id)
);
```

**Provider Network Table**
```sql
CREATE TABLE providers (
    provider_id SERIAL PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    npi VARCHAR(10) NOT NULL,
    tax_id VARCHAR(20),
    provider_name VARCHAR(200),
    provider_type VARCHAR(50), -- Facility, Professional
    network_tier VARCHAR(20), -- in-network, preferred, out-of-network
    contract_type VARCHAR(50), -- FFS, capitation, value-based
    contract_effective_date DATE,
    contract_termination_date DATE,
    fee_schedule_id VARCHAR(50), -- References fee schedule
    rate_structure JSONB, -- % of Medicare, fixed rates, case rates
    service_area_zip_codes TEXT[], -- Array of ZIP codes
    
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    UNIQUE (customer_id, npi),
    INDEX idx_npi (npi),
    INDEX idx_network_tier (network_tier)
);
```

**Fee Schedules Table**
```sql
CREATE TABLE fee_schedules (
    fee_schedule_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    fee_schedule_name VARCHAR(200),
    effective_date DATE NOT NULL,
    termination_date DATE,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE fee_schedule_rates (
    rate_id SERIAL PRIMARY KEY,
    fee_schedule_id VARCHAR(50) NOT NULL,
    procedure_code VARCHAR(10) NOT NULL,
    modifier_1 VARCHAR(2),
    modifier_2 VARCHAR(2),
    place_of_service VARCHAR(2),
    rate_type VARCHAR(20), -- FIXED, PCT_BILLED, PCT_MEDICARE
    rate_value DECIMAL(12,2), -- Dollar amount or percentage
    effective_date DATE NOT NULL,
    termination_date DATE,
    
    FOREIGN KEY (fee_schedule_id) REFERENCES fee_schedules(fee_schedule_id),
    INDEX idx_fee_schedule_procedure (fee_schedule_id, procedure_code, place_of_service),
    INDEX idx_fee_schedule_dates (effective_date, termination_date)
);
```

**CRITICAL: Fee Schedule Change History**

Fee schedule rates must NEVER be deleted or updated. Always insert new records and set `termination_date` on old records. This preserves history for:
- Payment leakage detection (compare historical rates to actual payments)
- Audit trails
- Scenario historical analysis

**Medicare Rate Tables** (NEW - CRITICAL)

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
    locality VARCHAR(10) NOT NULL,             -- Medicare locality code (e.g., '00' for national)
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

**Data Volume:** ~1M rows per year (10K procedures × 100 localities)
**Data Source:** CMS Physician Fee Schedule (public domain, updated January 1 annually)
**Update Process:** Automated annual import from CMS (see Data Curation TDD Section 2A.1)

**CPT Code Reference Table** (NEW - CRITICAL)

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

**Data Volume:** ~10,000 active codes
**Data Source:** AMA CPT code set (LICENSED - ~$500/year)
**Update Process:** Annual import (January 1)

**HCPCS Code Reference Table** (NEW - CRITICAL)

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

**Data Volume:** ~5,000 active codes
**Data Source:** CMS HCPCS codes (public domain)
**Update Process:** Quarterly updates (Jan, Apr, Jul, Oct)

**Modifier Reference Table** (NEW)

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

**Data Volume:** ~150 modifiers
**Data Source:** CMS modifier list (public domain)
**Update Process:** Rarely (1-2 per year)

---

**Reference Data Update Strategy:**

All reference tables (Medicare rates, CPT codes, HCPCS codes) are updated via automated Celery jobs:
- **Annual (January 1):** Medicare rates, CPT codes
- **Quarterly:** HCPCS codes
- See Data Curation TDD Section 2A for implementation details



#### 3.1.4 Data Quality Scoring

Each imported record receives a quality score (0.00-1.00):

```python
def calculate_data_quality_score(claim: Claim) -> float:
    score = 1.0
    
    # Missing critical fields
    if not claim.member_id: score -= 0.3
    if not claim.provider_npi: score -= 0.2
    if not claim.procedure_code: score -= 0.3
    
    # Invalid formats
    if claim.npi and not validate_npi(claim.npi): score -= 0.1
    if claim.procedure_code and not validate_cpt_hcpcs(claim.procedure_code): score -= 0.1
    
    # Missing enrollment link
    if not find_enrollment(claim.member_id, claim.date_of_service): score -= 0.2
    
    return max(0.0, score)
```

#### 3.1.5 API Endpoints

```
POST /api/v1/data/upload
- Upload CSV, EDI, Excel files
- Returns: job_id for async processing

GET /api/v1/data/jobs/{job_id}
- Check upload/processing status
- Returns: progress, errors, warnings

POST /api/v1/data/validate
- Validate data before final import
- Returns: validation report with errors/warnings

POST /api/v1/data/commit/{job_id}
- Commit validated data to production tables
```

#### 3.1.6 **[DISCUSSION NEEDED]**

1. **EDI Parser Selection:** Should we use open-source `pyx12` or build custom parser? Trade-offs:
   - `pyx12`: Mature, but limited documentation and maintenance
   - Custom: Full control, optimized for our use cases, but higher dev cost

2. **Incremental Data Updates:** How to handle partial data refreshes (e.g., only new claims from last week)? Need strategy for:
   - Identifying changed records
   - Handling historical data corrections
   - Managing effective date logic

3. **Data Retention Policy:** How long to keep raw uploaded files vs. normalized data? HIPAA considerations.

---

### MODULE 2: ENROLLMENT & ELIGIBILITY ENGINE

**Purpose:** Determine member eligibility, benefit plan assignment, and coverage status at any point in time.

#### 3.2.1 Core Functionality

```python
class EnrollmentEngine:
    def get_active_enrollment(
        member_id: str, 
        date_of_service: date,
        customer_id: str
    ) -> Enrollment | None:
        """
        Retrieves active enrollment record for member on specific date.
        Handles:
        - Date ranges (effective_date <= DOS <= termination_date)
        - Multiple enrollment records (retroactive corrections)
        - Coverage gaps
        """
        pass
    
    def get_benefit_plan(
        enrollment: Enrollment
    ) -> BenefitPlan:
        """Returns full benefit plan configuration"""
        pass
    
    def get_family_unit(
        member_id: str,
        date_of_service: date
    ) -> List[Enrollment]:
        """Returns all family members for accumulator logic"""
        pass
```

#### 3.2.2 Data Models

**Member Demographics Table**
```sql
CREATE TABLE members (
    member_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    subscriber_id VARCHAR(50), -- For dependents
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    date_of_birth DATE,
    gender VARCHAR(1),
    address JSONB,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    
    INDEX idx_subscriber (subscriber_id)
);
```

#### 3.2.3 Business Logic

**Coverage Determination:**
1. Check enrollment record exists for DOS
2. Verify benefit plan is active
3. Check network tier assignment
4. Return coverage status + benefit configuration

**Edge Cases:**
- **Retroactive Enrollment Changes:** Member enrolled 1/1 but retroactively changed to different plan on 2/15 effective 1/1
  - Solution: Track `enrollment_version_date` to determine which plan was active at time of original adjudication
  
- **Coverage Gaps:** Member not enrolled on DOS
  - Solution: Return `NO_COVERAGE` status, allow manual override in simulation

- **Multiple Concurrent Enrollments:** Member has both Medicare + Commercial coverage
  - Solution: Support coordination of benefits (COB) logic
  - **[DISCUSSION NEEDED]:** Phase 1 priority?

#### 3.2.4 Performance Optimization

```python
# Cache frequently accessed enrollments
@cache(ttl=3600)
def get_enrollment_cached(member_id, date_of_service):
    return db.query(Enrollment).filter(...).first()

# Pre-load enrollments for batch claim processing
def preload_enrollments_for_claims(claims: List[Claim]) -> Dict[str, Enrollment]:
    member_ids = set(c.member_id for c in claims)
    enrollments = db.query(Enrollment).filter(
        Enrollment.member_id.in_(member_ids)
    ).all()
    return {e.member_id: e for e in enrollments}
```

---

### MODULE 3: BENEFIT CALCULATION ENGINE

**Purpose:** Calculate member liability (deductible, coinsurance, copay, OOP max) and plan payment based on benefit rules.

#### 3.3.1 Core Calculation Flow

```
1. Determine Allowed Amount
   â””â”€> Fee schedule lookup OR % of billed amount
   
2. Apply Deductible
   â””â”€> Check accumulator â†’ Apply remaining deductible â†’ Update accumulator
   
3. Apply Coinsurance/Copay
   â””â”€> Service category rules (PCP=$20 copay, Specialist=20% coinsurance)
   
4. Apply Out-of-Pocket Maximum
   â””â”€> Check OOP accumulator â†’ Cap member liability â†’ Update OOP accumulator
   
5. Calculate Plan Payment
   â””â”€> Allowed Amount - Member Liability = Plan Payment
```

#### 3.3.2 Data Models

**Accumulators Table**
```sql
CREATE TABLE accumulators (
    accumulator_id SERIAL PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    member_id VARCHAR(50) NOT NULL,
    family_unit_id VARCHAR(50), -- For family-level accumulators
    benefit_plan_id VARCHAR(50) NOT NULL,
    accumulator_type VARCHAR(50) NOT NULL, -- DEDUCTIBLE_INN, OOP_MAX_INN, etc.
    year INTEGER NOT NULL,
    accumulated_amount DECIMAL(12,2) DEFAULT 0.00,
    last_updated TIMESTAMP DEFAULT NOW(),
    
    UNIQUE (customer_id, member_id, benefit_plan_id, accumulator_type, year),
    INDEX idx_member_year (member_id, year)
);
```

**Service Category Rules Table**
```sql
CREATE TABLE service_category_rules (
    rule_id SERIAL PRIMARY KEY,
    benefit_plan_id VARCHAR(50) NOT NULL,
    service_category VARCHAR(100) NOT NULL, -- PCP_VISIT, SPECIALIST_VISIT, ER, URGENT_CARE
    network_tier VARCHAR(20), -- INN, OON
    
    -- Member liability rules
    copay_amount DECIMAL(10,2),
    coinsurance_pct DECIMAL(5,2), -- 20.00 = 20%
    applies_to_deductible BOOLEAN DEFAULT TRUE,
    applies_to_oop_max BOOLEAN DEFAULT TRUE,
    
    -- Procedure code mappings (which CPT codes belong to this category)
    procedure_codes TEXT[], -- Array of CPT/HCPCS codes
    
    FOREIGN KEY (benefit_plan_id) REFERENCES benefit_plans(benefit_plan_id)
);
```

#### 3.3.3 Calculation Engine Implementation

```python
from dataclasses import dataclass
from decimal import Decimal
from typing import Optional

@dataclass
class BenefitCalculationResult:
    allowed_amount: Decimal
    deductible_applied: Decimal
    coinsurance_applied: Decimal
    copay_applied: Decimal
    member_liability: Decimal
    plan_payment: Decimal
    oop_applied: Decimal
    remaining_deductible: Decimal
    remaining_oop: Decimal

class BenefitCalculationEngine:
    def calculate(
        self,
        claim: Claim,
        enrollment: Enrollment,
        benefit_plan: BenefitPlan,
        fee_schedule: FeeSchedule
    ) -> BenefitCalculationResult:
        
        # Step 1: Determine allowed amount
        allowed_amount = self._get_allowed_amount(
            claim, fee_schedule, benefit_plan
        )
        
        # Step 2: Get current accumulators
        deductible_acc = self._get_accumulator(
            enrollment.member_id, 
            f"DEDUCTIBLE_{claim.network_indicator}",
            claim.date_of_service.year
        )
        oop_acc = self._get_accumulator(
            enrollment.member_id,
            f"OOP_MAX_{claim.network_indicator}",
            claim.date_of_service.year
        )
        
        # Step 3: Apply deductible
        remaining_deductible = benefit_plan.get_deductible(
            network=claim.network_indicator,
            coverage_type=enrollment.coverage_type
        ) - deductible_acc.accumulated_amount
        
        deductible_applied = min(allowed_amount, remaining_deductible)
        amount_after_deductible = allowed_amount - deductible_applied
        
        # Step 4: Apply coinsurance/copay
        service_category = self._determine_service_category(claim, benefit_plan)
        
        if service_category.copay_amount:
            member_liability = service_category.copay_amount
        else:
            coinsurance_rate = service_category.coinsurance_pct / 100
            member_liability = amount_after_deductible * coinsurance_rate
        
        member_liability += deductible_applied
        
        # Step 5: Apply OOP max
        remaining_oop = benefit_plan.get_oop_max(
            network=claim.network_indicator,
            coverage_type=enrollment.coverage_type
        ) - oop_acc.accumulated_amount
        
        if member_liability > remaining_oop:
            oop_applied = member_liability - remaining_oop
            member_liability = remaining_oop
        else:
            oop_applied = Decimal(0)
        
        # Step 6: Calculate plan payment
        plan_payment = allowed_amount - member_liability
        
        # Update accumulators (in transaction)
        self._update_accumulator(deductible_acc, deductible_applied)
        self._update_accumulator(oop_acc, member_liability)
        
        return BenefitCalculationResult(
            allowed_amount=allowed_amount,
            deductible_applied=deductible_applied,
            coinsurance_applied=member_liability - deductible_applied - copay,
            copay_applied=copay if service_category.copay_amount else Decimal(0),
            member_liability=member_liability,
            plan_payment=plan_payment,
            oop_applied=oop_applied,
            remaining_deductible=remaining_deductible - deductible_applied,
            remaining_oop=remaining_oop - member_liability
        )
    
    def _get_allowed_amount(
        self, 
        claim: Claim, 
        fee_schedule: FeeSchedule,
        benefit_plan: BenefitPlan
    ) -> Decimal:
        """
        Determine allowed amount using fee schedule or contract rates.
        Priority:
        1. Procedure-specific rate in fee schedule
        2. Provider contract rate (% of Medicare, % of billed)
        3. Fallback: % of billed amount
        """
        # Look up in fee schedule
        rate = fee_schedule.get_rate(
            procedure_code=claim.procedure_code,
            modifiers=[claim.modifier_1, claim.modifier_2],
            place_of_service=claim.place_of_service
        )
        
        if rate:
            if rate.rate_type == "FIXED":
                return rate.rate_value
            elif rate.rate_type == "PCT_BILLED":
                return claim.billed_amount * (rate.rate_value / 100)
            elif rate.rate_type == "PCT_MEDICARE":
                # NEW: Look up Medicare rate from medicare_rates table
                medicare_rate = self._get_medicare_rate(
                    procedure_code=claim.procedure_code,
                    place_of_service=claim.place_of_service
                )
                if medicare_rate:
                    return medicare_rate * (rate.rate_value / 100)
        
        # Fallback
        return claim.billed_amount * Decimal("0.80")  # 80% of billed
    
    def _get_medicare_rate(
        self,
        procedure_code: str,
        place_of_service: str = None
    ) -> Optional[Decimal]:
        """
        Look up Medicare rate from medicare_rates table
        
        Args:
            procedure_code: CPT or HCPCS code
            place_of_service: '11' for office, '21' for inpatient hospital, etc.
        
        Returns:
            Medicare rate (non-facility or facility based on POS)
        """
        # Determine if facility or non-facility
        facility_pos_codes = ['21', '22', '23', '24', '51', '52', '53', '61']
        is_facility = place_of_service in facility_pos_codes
        
        # Get current year's Medicare rate
        query = """
        SELECT 
            CASE 
                WHEN %s THEN facility_rate 
                ELSE non_facility_rate 
            END AS rate
        FROM medicare_rates
        WHERE procedure_code = %s
          AND calendar_year = EXTRACT(YEAR FROM CURRENT_DATE)
          AND locality = '00'  -- National average
        LIMIT 1
        """
        
        result = db.query_one(query, (is_facility, procedure_code))
        
        if result:
            return Decimal(result['rate'])
        
        return None
```

#### 3.3.4 **[DISCUSSION NEEDED]**

1. **Accumulator Reset Logic:** How to handle mid-year plan changes? Options:
   - Carry forward accumulators to new plan
   - Reset accumulators (more common but member-unfriendly)
   - Prorated accumulators based on time in each plan

2. **Family-Level Accumulators:** Need clarification on:
   - When to apply family deductible vs. individual deductible
   - Embedded vs. non-embedded family OOP max
   - Logic for "first N members satisfy family deductible"

3. **Prior Authorization Integration:** Phase 1 scope?
   - If procedure requires PA and PA is missing â†’ deny claim OR flag for review?
   - Need UM rules data?

---

### MODULE 4: PROVIDER NETWORK & RATE RESOLUTION

**Purpose:** Determine provider network status, applicable contract rates, and fee schedule assignments.

#### 3.4.1 Core Functionality

```python
class ProviderNetworkResolver:
    def get_provider_network_status(
        provider_npi: str,
        date_of_service: date,
        benefit_plan: BenefitPlan,
        customer_id: str
    ) -> NetworkStatus:
        """
        Determines:
        - In-network, preferred, out-of-network
        - Contract type (FFS, capitation, value-based)
        - Applicable fee schedule
        """
        pass
    
    def get_provider_rate(
        provider: Provider,
        procedure_code: str,
        modifiers: List[str],
        place_of_service: str
    ) -> ProviderRate:
        """
        Returns rate structure for this provider/procedure combination.
        Handles:
        - Fee schedule lookups
        - Procedure-specific carve-outs
        - % of Medicare calculations
        - Case rate assignments
        """
        pass
```

#### 3.4.2 Network Status Determination Logic

```python
def determine_network_status(
    provider_npi: str,
    date_of_service: date,
    benefit_plan: BenefitPlan
) -> str:
    """
    Returns: 'INN' (in-network), 'PRF' (preferred), 'OON' (out-of-network)
    """
    provider = get_provider(provider_npi, benefit_plan.customer_id)
    
    if not provider:
        return 'OON'
    
    # Check contract is active
    if not (provider.contract_effective_date <= date_of_service):
        return 'OON'
    if provider.contract_termination_date and date_of_service > provider.contract_termination_date:
        return 'OON'
    
    # Check service area (if applicable)
    if provider.service_area_zip_codes:
        member_zip = get_member_zip(member_id)
        if member_zip not in provider.service_area_zip_codes:
            return 'OON'
    
    return provider.network_tier  # 'INN', 'PRF', or 'OON'
```

#### 3.4.3 Rate Resolution Priority

```
1. Procedure-Specific Carve-Out Rate
   â””â”€> Check provider.rate_structure JSONB for procedure-specific override
   
2. Fee Schedule Rate
   â””â”€> provider.fee_schedule_id â†’ fee_schedule_rates table lookup
   
3. Contract Rate Formula
   â””â”€> % of Medicare, % of billed, case rate
   
4. Benefit Plan Default
   â””â”€> benefit_plan.default_oon_rate (for OON claims)
   
5. Fallback
   â””â”€> 80% of billed amount
```

#### 3.4.4 **[DISCUSSION NEEDED]**

1. **Provider Data Matching:** How to handle:
   - Provider not found by NPI â†’ use Tax ID?
   - Group vs. individual provider contracts
   - Facility vs. professional rates (e.g., hospital-based physician)

2. **Geographic Rate Adjustments:** Do we need to support CMS geographic adjustment factors (GPCIs)?

---

### MODULE 5: CLAIMS SIMULATION ENGINE

**Purpose:** Re-adjudicate historical claims under new scenario parameters to predict financial impact.

#### 3.5.1 Simulation Workflow

```
1. Create Scenario
   â””â”€> User defines: rate changes, benefit changes, network changes
   
2. Load Historical Claims
   â””â”€> Select claims for simulation (date range, provider, member cohort)
   
3. Clone Baseline Environment
   â””â”€> Snapshot current benefit plans, fee schedules, provider contracts
   
4. Apply Scenario Modifications
   â””â”€> Modify cloned data per scenario parameters
   
5. Execute Simulation
   â””â”€> Re-adjudicate each claim using modified rules
   
6. Compare Results
   â””â”€> Baseline vs. Scenario: payment deltas, member impact, provider impact
   
7. Generate Reports
   â””â”€> Aggregate financial impact, drill-down capabilities
```

#### 3.5.2 Data Models

**Scenarios Table**
```sql
CREATE TABLE scenarios (
    scenario_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    scenario_name VARCHAR(200) NOT NULL,
    description TEXT,
    created_by VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW(),
    status VARCHAR(20), -- DRAFT, RUNNING, COMPLETED, FAILED
    
    -- Scenario parameters (JSONB for flexibility)
    parameters JSONB NOT NULL,
    /*
    Example parameters:
    {
      "fee_schedule_changes": [
        {"procedure_code": "99213", "rate_adjustment": 1.05}  // 5% increase
      ],
      "provider_rate_changes": [
        {"provider_npi": "1234567890", "rate_adjustment": 0.95}  // 5% decrease
      ],
      "benefit_changes": [
        {"benefit_plan_id": "PLAN_001", "deductible_individual_inn": 2000}
      ],
      "network_changes": [
        {"provider_npi": "1234567890", "new_network_tier": "OON"}
      ]
    }
    */
    
    INDEX idx_customer_status (customer_id, status)
);
```

**Simulation Results Table**
```sql
CREATE TABLE simulation_results (
    result_id SERIAL PRIMARY KEY,
    scenario_id VARCHAR(50) NOT NULL,
    claim_id VARCHAR(50) NOT NULL,
    
    -- Baseline (actual) results
    baseline_allowed_amount DECIMAL(12,2),
    baseline_member_liability DECIMAL(12,2),
    baseline_plan_payment DECIMAL(12,2),
    
    -- Scenario results
    scenario_allowed_amount DECIMAL(12,2),
    scenario_member_liability DECIMAL(12,2),
    scenario_plan_payment DECIMAL(12,2),
    
    -- Deltas
    delta_allowed_amount DECIMAL(12,2),
    delta_member_liability DECIMAL(12,2),
    delta_plan_payment DECIMAL(12,2),
    
    -- Metadata
    simulation_timestamp TIMESTAMP DEFAULT NOW(),
    
    FOREIGN KEY (scenario_id) REFERENCES scenarios(scenario_id),
    INDEX idx_scenario_claim (scenario_id, claim_id)
);
```

#### 3.5.3 Simulation Engine Implementation

```python
class SimulationEngine:
    def run_scenario(
        self,
        scenario: Scenario,
        claims: List[Claim]
    ) -> SimulationReport:
        """
        Re-adjudicates claims under scenario parameters.
        Returns aggregated financial impact.
        """
        
        # Create scenario-specific environment
        scenario_env = self._create_scenario_environment(scenario)
        
        results = []
        for claim in claims:
            # Get baseline adjudication
            baseline_result = self._get_baseline_result(claim)
            
            # Re-adjudicate with scenario rules
            scenario_result = self._adjudicate_claim(
                claim=claim,
                environment=scenario_env
            )
            
            # Calculate delta
            delta = SimulationDelta(
                claim_id=claim.claim_id,
                baseline=baseline_result,
                scenario=scenario_result
            )
            
            results.append(delta)
            
            # Save to database
            self._save_simulation_result(scenario.scenario_id, delta)
        
        # Aggregate results
        report = self._generate_simulation_report(scenario, results)
        
        return report
    
    def _create_scenario_environment(self, scenario: Scenario) -> ScenarioEnvironment:
        """
        Clones current environment and applies scenario modifications.
        """
        env = ScenarioEnvironment()
        
        # Clone benefit plans
        env.benefit_plans = self._clone_benefit_plans(scenario.customer_id)
        
        # Clone fee schedules
        env.fee_schedules = self._clone_fee_schedules(scenario.customer_id)
        
        # Clone provider contracts
        env.providers = self._clone_providers(scenario.customer_id)
        
        # Apply scenario modifications
        for change in scenario.parameters.get('fee_schedule_changes', []):
            env.fee_schedules.apply_rate_adjustment(
                procedure_code=change['procedure_code'],
                adjustment=change['rate_adjustment']
            )
        
        for change in scenario.parameters.get('provider_rate_changes', []):
            env.providers.apply_rate_adjustment(
                provider_npi=change['provider_npi'],
                adjustment=change['rate_adjustment']
            )
        
        for change in scenario.parameters.get('benefit_changes', []):
            env.benefit_plans.apply_change(
                benefit_plan_id=change['benefit_plan_id'],
                changes=change
            )
        
        return env
    
    def _adjudicate_claim(
        self,
        claim: Claim,
        environment: ScenarioEnvironment
    ) -> AdjudicationResult:
        """
        Run full adjudication logic using scenario environment.
        """
        # Get enrollment (unchanged in scenario)
        enrollment = self.enrollment_engine.get_active_enrollment(
            claim.member_id, 
            claim.date_of_service
        )
        
        # Get scenario-modified benefit plan
        benefit_plan = environment.benefit_plans.get(enrollment.benefit_plan_id)
        
        # Get scenario-modified provider/fee schedule
        provider = environment.providers.get(claim.provider_npi)
        fee_schedule = environment.fee_schedules.get(provider.fee_schedule_id)
        
        # Run benefit calculation
        result = self.benefit_calculation_engine.calculate(
            claim=claim,
            enrollment=enrollment,
            benefit_plan=benefit_plan,
            fee_schedule=fee_schedule
        )
        
        return result
```

#### 3.5.4 Performance Optimization

**Target:** <2 minutes for 1M claims

**Strategies:**
1. **Parallel Processing:** Distribute claims across worker nodes
   - Use Celery with multiple workers
   - Partition claims by member_id hash for independent processing
   
2. **Vectorized Operations:** Use Pandas/NumPy for batch calculations
   ```python
   # Instead of looping through claims
   df['allowed_amount'] = df.apply(lambda row: calculate_allowed(row), axis=1)
   
   # Use vectorized operations
   df['allowed_amount'] = np.where(
       df['rate_type'] == 'FIXED',
       df['rate_value'],
       df['billed_amount'] * (df['rate_value'] / 100)
   )
   ```

3. **Pre-load Reference Data:** Load all fee schedules, benefit plans into memory
   
4. **Accumulator Optimization:** 
   - Don't recalculate accumulators per claim (use claims sorted by DOS)
   - Batch accumulator updates at end of simulation

5. **Database Optimization:**
   - Bulk insert simulation results (1000 rows at a time)
   - Disable indexes during simulation, rebuild after

#### 3.5.5 API Endpoints

```
POST /api/v1/scenarios
- Create new scenario
- Body: scenario_name, parameters

POST /api/v1/scenarios/{scenario_id}/run
- Execute simulation
- Returns: job_id

GET /api/v1/scenarios/{scenario_id}/status
- Check simulation progress
- Returns: status, progress_pct, estimated_completion

GET /api/v1/scenarios/{scenario_id}/results
- Retrieve simulation results
- Returns: aggregated financial impact

GET /api/v1/scenarios/{scenario_id}/results/details
- Drill-down into claim-level results
- Query params: filters (provider, member, procedure_code)
```

---

### MODULE 6: PAYMENT LEAKAGE DETECTION

**Purpose:** Identify discrepancies between simulated payment amounts and actual paid amounts to detect configuration errors.

#### 3.6.1 Detection Logic

```python
class LeakageDetector:
    def detect_leakage(
        self,
        customer_id: str,
        date_range: DateRange
    ) -> List[LeakageAnomaly]:
        """
        Compares actual claim payments to simulated "correct" payments.
        Flags discrepancies exceeding threshold (e.g., >$10 or >5% variance).
        """
        
        # Get claims in date range
        claims = self._get_claims(customer_id, date_range)
        
        anomalies = []
        for claim in claims:
            # Simulate what payment "should have been"
            simulated_result = self._simulate_claim(claim)
            
            # Compare to actual
            variance = claim.paid_amount - simulated_result.plan_payment
            variance_pct = (variance / claim.paid_amount) * 100 if claim.paid_amount else 0
            
            if abs(variance) > 10 or abs(variance_pct) > 5:
                anomaly = LeakageAnomaly(
                    claim_id=claim.claim_id,
                    actual_paid=claim.paid_amount,
                    expected_paid=simulated_result.plan_payment,
                    variance=variance,
                    variance_pct=variance_pct,
                    potential_cause=self._diagnose_cause(claim, simulated_result)
                )
                anomalies.append(anomaly)
        
        return anomalies
```

#### 3.6.2 Common Leakage Patterns

| Pattern | Cause | Detection Method |
|---------|-------|------------------|
| Fee schedule mismatch | Wrong rate applied to high-volume procedure | Compare fee_schedule_rate to actual allowed_amount |
| Modifier logic failure | Modifier should reduce rate but didn't | Check if modifier in claim but rate not adjusted |
| Authorization bypass | Claim paid without required PA | Cross-reference UM rules with claim authorization field |
| Network tier error | In-network rate applied to OON claim | Compare provider network status to rate applied |
| Benefit mapping failure | Wrong deductible/coinsurance applied | Recalculate member liability and compare |

#### 3.6.3 Data Model

```sql
CREATE TABLE leakage_anomalies (
    anomaly_id SERIAL PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    claim_id VARCHAR(50) NOT NULL,
    detection_date DATE DEFAULT CURRENT_DATE,
    
    actual_paid_amount DECIMAL(12,2),
    expected_paid_amount DECIMAL(12,2),
    variance_amount DECIMAL(12,2),
    variance_pct DECIMAL(5,2),
    
    anomaly_type VARCHAR(50), -- FEE_SCHEDULE_MISMATCH, NETWORK_ERROR, etc.
    description TEXT,
    estimated_impact DECIMAL(12,2), -- Annualized impact if systemic
    
    status VARCHAR(20) DEFAULT 'OPEN', -- OPEN, INVESTIGATING, RESOLVED, FALSE_POSITIVE
    resolution_notes TEXT,
    
    INDEX idx_customer_status (customer_id, status)
);
```

#### 3.6.4 API Endpoints

```
GET /api/v1/leakage/scan
- Run leakage detection for date range
- Query params: start_date, end_date
- Returns: job_id

GET /api/v1/leakage/results
- View detected anomalies
- Query params: status, anomaly_type, min_variance
- Returns: list of anomalies

PATCH /api/v1/leakage/{anomaly_id}
- Update anomaly status/resolution notes
```

---

### MODULE 7: REPORTING & ANALYTICS

**Purpose:** Generate executive dashboards, scenario comparison reports, and detailed drill-down views.

#### 3.7.1 Report Types

**1. Scenario Financial Impact Report**
- Total cost delta (baseline vs. scenario)
- Breakdown by: member, provider, procedure category
- Member impact distribution (histogram of liability changes)
- Provider impact distribution

**2. Leakage Detection Report**
- Total leakage amount identified
- Breakdown by anomaly type
- Top 10 procedures contributing to leakage
- Trend analysis (is leakage increasing?)

**3. Data Quality Dashboard**
- % of claims with missing enrollment linkage
- % of claims with invalid NPIs
- Average data quality score by upload batch

#### 3.7.2 Data Aggregation

```python
class ReportingEngine:
    def generate_scenario_impact_report(
        self,
        scenario_id: str
    ) -> ScenarioReport:
        """
        Aggregates simulation results into executive summary.
        """
        results = self._get_simulation_results(scenario_id)
        
        report = ScenarioReport(
            scenario_id=scenario_id,
            total_baseline_cost=sum(r.baseline_plan_payment for r in results),
            total_scenario_cost=sum(r.scenario_plan_payment for r in results),
            total_delta=sum(r.delta_plan_payment for r in results),
            claims_count=len(results),
            
            # Breakdowns
            by_provider=self._aggregate_by_provider(results),
            by_member=self._aggregate_by_member(results),
            by_procedure=self._aggregate_by_procedure(results),
            
            # Distribution
            member_impact_distribution=self._calculate_distribution(
                [r.delta_member_liability for r in results]
            )
        )
        
        return report
```

#### 3.7.3 Export Formats

- JSON (for frontend consumption)
- CSV (for Excel analysis)
- PDF (executive summary with charts)

#### 3.7.4 API Endpoints

```
GET /api/v1/reports/scenarios/{scenario_id}/summary
- Executive summary report

GET /api/v1/reports/scenarios/{scenario_id}/details
- Detailed claim-level results (paginated)

GET /api/v1/reports/leakage/summary
- Leakage detection summary

GET /api/v1/reports/data-quality
- Data quality dashboard metrics

GET /api/v1/reports/export/{report_id}
- Export report in specified format (CSV, PDF)
```

---

## 4. SECURITY & COMPLIANCE

### 4.1 HIPAA Compliance

**PHI Protection:**
- Encrypt data at rest (AES-256)
- Encrypt data in transit (TLS 1.3)
- Tokenize/anonymize member IDs where possible
- Audit logging for all PHI access

**Access Controls:**
- Role-Based Access Control (RBAC)
- Roles: Admin, CFO, Analyst, ReadOnly
- Customer data isolation (row-level security)

**Audit Trail:**
```sql
CREATE TABLE audit_log (
    log_id SERIAL PRIMARY KEY,
    customer_id VARCHAR(50),
    user_id VARCHAR(50),
    action VARCHAR(100), -- LOGIN, VIEW_REPORT, RUN_SCENARIO, EXPORT_DATA
    resource_type VARCHAR(50), -- CLAIM, ENROLLMENT, SCENARIO
    resource_id VARCHAR(50),
    ip_address VARCHAR(45),
    timestamp TIMESTAMP DEFAULT NOW(),
    
    INDEX idx_customer_timestamp (customer_id, timestamp)
);
```

### 4.2 Authentication & Authorization

**Authentication:**
- OAuth 2.0 + OpenID Connect
- JWT tokens (15-minute expiry, refresh tokens)
- MFA required for Admin/CFO roles

**Authorization:**
```python
@requires_role("CFO", "Analyst")
def run_scenario(scenario_id: str, user: User):
    # Verify user has access to customer_id
    if not user.has_access_to_customer(scenario.customer_id):
        raise PermissionDenied
    
    # Execute scenario
    ...
```

---

## 5. DEPLOYMENT & INFRASTRUCTURE

### 5.1 Infrastructure Architecture

```
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚                      Load Balancer (ALB)                     â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                            â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚               API Gateway (Kong / AWS API Gateway)           â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                            â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚           API Service (FastAPI)                              â”‚
â”‚           Kubernetes Pods (Auto-scaling 2-20 pods)           â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                            â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚           Background Workers (Celery)                        â”‚
â”‚           - Data Ingestion Workers (5 pods)                  â”‚
â”‚           - Simulation Workers (10-50 pods, auto-scale)      â”‚
â”‚           - Leakage Detection Workers (2 pods)               â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
                            â†“
â”Œâ”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”¬â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”
â”‚   PostgreSQL     â”‚      Redis       â”‚   S3 Storage    â”‚
â”‚   (RDS)          â”‚   (ElastiCache)  â”‚   (Raw Files)   â”‚
â””â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”´â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”˜
```

### 5.2 Scalability Considerations

**Database:**
- PostgreSQL with read replicas (1 primary, 2 replicas)
- Partitioning: Claims table partitioned by year
- Connection pooling (PgBouncer)

**Compute:**
- Kubernetes HPA (Horizontal Pod Autoscaling)
  - API Pods: 2-20 (target CPU 70%)
  - Simulation Workers: 10-50 (target queue depth)

**Caching:**
- Redis for:
  - Session storage
  - Fee schedule caching (1-hour TTL)
  - Enrollment caching (1-hour TTL)
  - API response caching (5-minute TTL for reports)

### 5.3 Monitoring & Observability

**Metrics:**
- Application: Prometheus + Grafana
- Infrastructure: CloudWatch / Azure Monitor
- Key Metrics:
  - API latency (p50, p95, p99)
  - Simulation job duration
  - Database query performance
  - Error rates

**Logging:**
- Centralized logging: ELK Stack (Elasticsearch, Logstash, Kibana)
- Structured JSON logs
- Log levels: DEBUG, INFO, WARN, ERROR

**Alerting:**
- PagerDuty for critical alerts
- Slack for warnings
- Alert conditions:
  - API error rate >5%
  - Database connection pool exhausted
  - Simulation job failed
  - Security event (failed authentication >10 in 5 min)

---

## 6. TESTING STRATEGY

### 6.1 Unit Testing

**Coverage Target:** >80%

**Key Test Areas:**
- Benefit calculation logic (all edge cases)
- Fee schedule rate resolution
- Accumulator logic (deductible, OOP max)
- Network status determination
- Leakage detection algorithms

**Framework:** pytest

### 6.2 Integration Testing

- Test full adjudication flow (ingestion â†’ simulation â†’ reporting)
- Test EDI parser with real-world EDI files (837, 835, 834)
- Test database transactions and rollbacks
- Test API endpoints with authentication

### 6.3 Performance Testing

**Tools:** Locust, JMeter

**Scenarios:**
- API load: 1000 concurrent users
- Simulation: 1M claims in <2 minutes
- Database queries: All queries <500ms at p95

### 6.4 Accuracy Validation

**Critical:**
- Validate simulation results against known outcomes
- Use customer's historical data: simulate scenarios that actually occurred, compare to actuals
- Target: >95% accuracy (within $10 or 5% variance)

---

## 7. DATA MIGRATION STRATEGY

### 7.1 Customer Onboarding Process

```
1. Discovery Call
   â””â”€> Understand data sources, formats, volume
   
2. Data Request
   â””â”€> Provide data specification templates
   
3. Data Receipt & Validation
   â””â”€> Customer uploads files via secure portal
   â””â”€> Run validation, generate data quality report
   
4. Data Loading & Review
   â””â”€> Load into staging environment
   â””â”€> Customer reviews sample simulations
   
5. Production Deployment
   â””â”€> Promote to production
   â””â”€> Enable customer access
```

### 7.2 Data Quality Requirements

**Minimum Thresholds:**
- Claims: >90% have valid enrollment linkage
- Claims: >95% have valid provider NPI
- Enrollment: >99% have benefit plan assignment
- Benefit Plans: All plans have complete configuration

**Reject Criteria:**
- <80% enrollment linkage â†’ request corrected data
- <90% valid NPIs â†’ request provider data correction

---

## 8. **[DISCUSSION NEEDED] - OPEN ITEMS**

### 8.1 Technical Decisions

1. **Rules Engine Selection:**
   - Option A: Custom Python-based rules engine (full control, easier debugging)
   - Option B: Drools (mature, complex rule support, but Java dependency)
   - **Recommendation:** Start with custom Python, migrate to Drools if rule complexity explodes

2. **Real-Time vs. Batch Processing:**
   - Current design: Batch simulation (2-minute target for 1M claims)
   - Alternative: Real-time simulation for smaller claim sets (<10K claims)
   - **Question:** Do we need real-time for "live negotiation" use case?

3. **Multi-Tenancy Strategy:**
   - Current design: Single database, row-level security by customer_id
   - Alternative: Separate database per customer (harder to manage, better isolation)
   - **Recommendation:** Start with shared database, evaluate separate DBs if customers demand it

### 8.2 Functional Requirements

1. **Coordination of Benefits (COB):**
   - Support members with multiple insurance coverages?
   - Primary/secondary payer logic?
   - **Phase 1 priority?**

2. **Value-Based Care Contracts:**
   - Capitation modeling (PMPM payments)
   - Shared savings calculations
   - Quality metric adjustments
   - **Phase 1 scope or Phase 2?**

3. **Pharmacy Claims:**
   - Include pharmacy claims in simulation?
   - Formulary management, step therapy rules?
   - **Phase 1 or out of scope?**

4. **Historical Scenario Replay:**
   - Allow customers to replay scenarios from past years with current data?
   - Retroactive "what if" analysis?

### 8.3 Data & Integration

1. **EDI 835 (Remittance) Usage:**
   - Currently, we ingest 835 files to get actual paid amounts
   - **Alternative:** Extract paid amounts from customer's data warehouse (simpler)
   - **Decision:** Confirm preferred data source with pilot customers

2. **Real-Time Claims Feed:**
   - Customers want daily/weekly data refreshes vs. one-time upload?
   - **Option:** Build SFTP drop box or API integration for automated data sync

3. **External Data Sources:**
   - Integrate Medicare fee schedules (CMS public files)?
   - Commercial fee schedule benchmarks (FAIR Health, Ingenix)?

---

## 9. PHASE 1 PRIORITIES

### 9.1 Must-Have (M1-M2)

- Data ingestion (claims, enrollment, benefit plans, provider network)
- Benefit calculation engine (deductible, coinsurance, copay, OOP max)
- Fee schedule rate resolution
- Basic scenario simulation (provider rate changes, benefit changes)
- Leakage detection (fee schedule mismatches, network errors)

### 9.2 Should-Have (M3-M4)

- EDI parser (837, 835, 834)
- Advanced scenarios (multiple parameter changes)
- Detailed reporting (drill-down by provider, member, procedure)
- CSV/PDF export
- Performance optimization (parallel processing)

### 9.3 Nice-to-Have (M5-M6)

- Prior authorization rules
- Coordination of benefits
- Value-based care contracts
- Real-time simulation API
- Automated data refresh

---

## 10. APPENDICES

### A. Glossary

| Term | Definition |
|------|------------|
| Allowed Amount | Maximum amount payer will reimburse for a service |
| Adjudication | Process of determining payment for a claim |
| Accumulator | Running total of member spending (deductible, OOP) |
| Bundling | Combining multiple procedure codes into single payment |
| Capitation | Fixed PMPM payment to provider regardless of services |
| Coinsurance | % of allowed amount member pays after deductible |
| Copay | Fixed dollar amount member pays for a service |
| CPT | Current Procedural Terminology (procedure codes) |
| Deductible | Amount member must pay before insurance covers |
| EDI | Electronic Data Interchange (standard transaction formats) |
| HCPCS | Healthcare Common Procedure Coding System |
| ICD-10 | International Classification of Diseases (diagnosis codes) |
| NPI | National Provider Identifier (unique provider ID) |
| OOP Max | Out-of-Pocket Maximum (annual cap on member spending) |
| Place of Service | Code indicating where service was provided (office, hospital, ER) |
| Revenue Code | Institutional claim code for service department |

### B. Sample API Requests

**Create Scenario:**
```json
POST /api/v1/scenarios
{
  "scenario_name": "5% Provider Rate Increase - High-Volume Specialists",
  "description": "Model impact of 5% rate increase for top 10 specialist groups",
  "parameters": {
    "provider_rate_changes": [
      {"provider_npi": "1234567890", "rate_adjustment": 1.05},
      {"provider_npi": "0987654321", "rate_adjustment": 1.05}
    ],
    "effective_date": "2026-01-01"
  }
}
```

**Run Simulation:**
```json
POST /api/v1/scenarios/SCEN-001/run
{
  "claim_selection": {
    "date_range": {"start": "2025-01-01", "end": "2025-12-31"},
    "provider_npis": ["1234567890", "0987654321"],
    "procedure_codes": ["99213", "99214", "99215"]  // Optional filter
  }
}
```

**Get Results:**
```json
GET /api/v1/scenarios/SCEN-001/results

Response:
{
  "scenario_id": "SCEN-001",
  "status": "COMPLETED",
  "summary": {
    "claims_processed": 125437,
    "baseline_total_cost": 8234567.89,
    "scenario_total_cost": 8646295.28,
    "delta_total_cost": 411727.39,
    "delta_percentage": 5.00
  },
  "breakdown_by_provider": [
    {
      "provider_npi": "1234567890",
      "provider_name": "Premier Cardiology Group",
      "claims_count": 45623,
      "baseline_cost": 3456789.12,
      "scenario_cost": 3629628.58,
      "delta": 172839.46
    }
  ]
}
```

---

**END OF BACKEND TDD**

---

