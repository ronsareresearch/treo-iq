# TREO IQ Dashboard - Technical Design Document
**Version:** 1.0  
**Date:** February 7, 2026  
**Purpose:** Financial Decision Intelligence Dashboard - Data Elements & Calculations

This document provides the complete technical specification for TREO IQ's dashboard, including:
- Data element definitions
- Calculation formulas
- API endpoint specifications  
- Database schema
- Performance requirements

---

## 2. DATA ELEMENTS SPECIFICATION

### 2.1 Decision Readiness KPIs

#### A. Payment Leakage Detected

**Display Value:** \`$327K Detected\`

**Data Source:** \`payment_leakage_alerts\` table

**SQL Calculation:**
\`\`\`sql
SELECT 
    SUM(estimated_annual_impact) as total_leakage
FROM payment_leakage_alerts
WHERE 
    customer_id = :customer_id
    AND severity IN ('high', 'medium')
    AND status = 'active'
    AND created_at > NOW() - INTERVAL '90 days';
\`\`\`

**TypeScript Interface:**
\`\`\`typescript
interface PaymentLeakageKPI {
    total_amount: number;        // e.g., 327000
    currency: string;            // "USD"
    severity_breakdown: {
        high: number;            // e.g., 254000 (>$50K each)
        medium: number;          // e.g., 73000 ($10K-$50K each)
    };
    alert_count: number;         // e.g., 8 alerts
    status_color: "danger" | "warning" | "success";
    last_updated: string;        // ISO timestamp
}
\`\`\`

**Status Color Logic:**
\`\`\`typescript
function getLeakageStatusColor(amount: number): string {
    if (amount >= 200000) return "danger";      // Red
    if (amount >= 50000) return "warning";      // Yellow
    return "success";                            // Green
}
\`\`\`

---

#### B. Contract Scenarios Awaiting Decision

**Display Value:** \`3 Active Awaiting Decision\`

**SQL Calculation:**
\`\`\`sql
SELECT 
    COUNT(*) as scenarios_count
FROM scenarios
WHERE 
    customer_id = :customer_id
    AND status = 'awaiting_approval'
    AND deleted_at IS NULL;
\`\`\`

**TypeScript Interface:**
\`\`\`typescript
interface ContractScenariosKPI {
    count: number;               // e.g., 3
    total_potential_impact: number;  // Sum of all scenario deltas
    status_breakdown: {
        awaiting_approval: number;
        in_negotiation: number;
        running: number;
    };
    last_updated: string;
}
\`\`\`

---

#### C. Data Confidence Score

**Display Value:** \`92% Excellent\`

**SQL Calculation:**
\`\`\`sql
SELECT 
    ROUND(
        (claims_quality_score * 0.40 +        -- 40% weight
         enrollment_quality_score * 0.25 +     -- 25% weight
         provider_quality_score * 0.20 +       -- 20% weight
         benefit_quality_score * 0.15) * 100   -- 15% weight
    ) as overall_score,
    CASE 
        WHEN overall_score >= 90 THEN 'Excellent'
        WHEN overall_score >= 80 THEN 'Good'
        WHEN overall_score >= 70 THEN 'Fair'
        ELSE 'Poor'
    END as quality_label
FROM data_quality_metrics
WHERE 
    customer_id = :customer_id
    AND metric_date = CURRENT_DATE;
\`\`\`

**Claims Quality Score Formula:**
\`\`\`python
claims_quality_score = (
    (valid_enrollment_linkage_pct * 0.30) +    # 30% weight
    (valid_provider_npi_pct * 0.25) +          # 25% weight
    (valid_procedure_codes_pct * 0.20) +       # 20% weight
    (complete_diagnosis_codes_pct * 0.15) +    # 15% weight
    (valid_network_indicator_pct * 0.10)       # 10% weight
) / 100
\`\`\`

---

### 2.2 Financial Exposure Analysis

#### Provider Variance Table

**Display:** Top 10 providers by payment variance opportunity

**SQL Calculation:**
\`\`\`sql
WITH provider_actuals AS (
    SELECT 
        provider_npi,
        COUNT(DISTINCT claim_id) as claims_count,
        SUM(allowed_amount) as current_annual_spend
    FROM claims
    WHERE 
        customer_id = :customer_id
        AND date_of_service >= CURRENT_DATE - INTERVAL '12 months'
        AND claim_status = 'paid'
    GROUP BY provider_npi
)
SELECT 
    p.provider_npi,
    p.provider_name,
    p.specialty,
    pa.current_annual_spend,
    pb.benchmark_annual_spend as optimal_annual_spend,
    (pa.current_annual_spend - pb.benchmark_annual_spend) as delta,
    ROUND(
        ((pa.current_annual_spend - pb.benchmark_annual_spend) / pa.current_annual_spend * 100), 
        2
    ) as variance_percentage,
    pa.claims_count,
    p.network_tier
FROM provider_actuals pa
JOIN providers p ON pa.provider_npi = p.provider_npi
LEFT JOIN provider_benchmarks pb ON p.provider_npi = pb.provider_npi
WHERE ABS(pa.current_annual_spend - pb.benchmark_annual_spend) > 100000
ORDER BY ABS(pa.current_annual_spend - pb.benchmark_annual_spend) DESC
LIMIT 10;
\`\`\`

---

### 2.3 Contract Negotiation Priorities

**SQL Calculation:**
\`\`\`sql
SELECT 
    pc.contract_id,
    pc.provider_npi,
    p.provider_name,
    pc.contract_expiration_date,
    CASE 
        WHEN pc.contract_expiration_date < CURRENT_DATE + INTERVAL '30 days' THEN 'high'
        WHEN pc.contract_expiration_date < CURRENT_DATE + INTERVAL '90 days' THEN 'medium'
        ELSE 'low'
    END as urgency,
    
    -- Annual spend (trailing 12 months)
    (
        SELECT COALESCE(SUM(allowed_amount), 0)
        FROM claims c
        WHERE c.provider_npi = pc.provider_npi
          AND c.date_of_service >= CURRENT_DATE - INTERVAL '12 months'
          AND c.customer_id = :customer_id
    ) as annual_spend,
    
    -- Leakage detected
    (
        SELECT COALESCE(SUM(estimated_annual_impact), 0)
        FROM payment_leakage_alerts pla
        WHERE pla.provider_npi = pc.provider_npi
          AND pla.status = 'active'
    ) as leakage_amount,
    
    -- Opportunity delta
    (
        SELECT pb.current_annual_spend - pb.benchmark_annual_spend
        FROM provider_benchmarks pb
        WHERE pb.provider_npi = pc.provider_npi
        ORDER BY pb.benchmark_date DESC LIMIT 1
    ) as opportunity_delta
    
FROM provider_contracts pc
JOIN providers p ON pc.provider_npi = p.provider_npi
WHERE 
    pc.customer_id = :customer_id
    AND pc.contract_expiration_date BETWEEN CURRENT_DATE AND CURRENT_DATE + INTERVAL '90 days'
ORDER BY urgency, annual_spend DESC;
\`\`\`

---

### 2.4 Payment Integrity Alerts

**SQL Calculation:**
\`\`\`sql
SELECT 
    alert_id,
    alert_type,
    severity,
    title,
    description,
    estimated_annual_impact,
    affected_entity_type,
    affected_entity_id,
    affected_claims_count,
    root_cause,
    recommended_fix,
    status
FROM payment_leakage_alerts
WHERE 
    customer_id = :customer_id
    AND status IN ('active', 'investigating')
ORDER BY 
    CASE severity
        WHEN 'high' THEN 1
        WHEN 'medium' THEN 2
        ELSE 3
    END,
    estimated_annual_impact DESC;
\`\`\`

---

### 2.5 Strategic Cost Drivers

**SQL Calculation:**
\`\`\`sql
WITH current_year AS (
    SELECT 
        procedure_code,
        COUNT(DISTINCT claim_id) as volume,
        SUM(allowed_amount) as total_cost
    FROM claims
    WHERE 
        customer_id = :customer_id
        AND date_of_service >= CURRENT_DATE - INTERVAL '12 months'
    GROUP BY procedure_code
),
prior_year AS (
    SELECT 
        procedure_code,
        COUNT(DISTINCT claim_id) as volume,
        SUM(allowed_amount) as total_cost
    FROM claims
    WHERE 
        customer_id = :customer_id
        AND date_of_service >= CURRENT_DATE - INTERVAL '24 months'
        AND date_of_service < CURRENT_DATE - INTERVAL '12 months'
    GROUP BY procedure_code
)
SELECT 
    cy.procedure_code,
    cy.volume as current_volume,
    cy.total_cost as current_cost,
    py.volume as prior_volume,
    py.total_cost as prior_cost,
    (cy.total_cost - py.total_cost) as cost_growth_absolute,
    ROUND(((cy.total_cost - py.total_cost) / py.total_cost * 100), 2) as cost_growth_pct
FROM current_year cy
LEFT JOIN prior_year py ON cy.procedure_code = py.procedure_code
WHERE 
    cy.total_cost > 100000
    AND py.total_cost > 0
    AND ((cy.total_cost - py.total_cost) / py.total_cost) > 0.05
ORDER BY cost_growth_pct DESC
LIMIT 20;
\`\`\`

---

## 3. CALCULATION LOGIC

### 3.1 Benchmark Rate Calculation

**Methodology: Regional Median**

\`\`\`python
def calculate_regional_median_rate(
    specialty: str,
    zip_code: str,
    radius_miles: int = 50
) -> float:
    """
    Calculate median allowed amount for specialty within geographic radius
    """
    query = """
    WITH nearby_providers AS (
        SELECT provider_npi
        FROM providers
        WHERE specialty = :specialty
          AND ST_DWithin(
              geography(ST_MakePoint(longitude, latitude)),
              geography(ST_MakePoint(:target_lon, :target_lat)),
              :radius_meters
          )
    )
    SELECT 
        PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY allowed_amount) as median_rate
    FROM claims c
    JOIN nearby_providers np ON c.provider_npi = np.provider_npi
    WHERE c.date_of_service >= CURRENT_DATE - INTERVAL '12 months';
    """
    
    target_coords = geocode(zip_code)
    result = execute_query(query, 
        specialty=specialty,
        target_lon=target_coords.longitude,
        target_lat=target_coords.latitude,
        radius_meters=radius_miles * 1609.34
    )
    
    return result.median_rate
\`\`\`

---

### 3.2 Data Quality Score Calculation

\`\`\`python
def calculate_claims_quality_score(customer_id: str) -> float:
    """
    Calculate claims data quality (0.00 to 1.00)
    """
    metrics = {
        'valid_enrollment_linkage': 0.30,
        'valid_provider_npi': 0.25,
        'valid_procedure_codes': 0.20,
        'complete_diagnosis_codes': 0.15,
        'valid_network_indicator': 0.10
    }
    
    scores = {}
    
    # Valid enrollment linkage
    scores['valid_enrollment_linkage'] = execute_scalar("""
        SELECT 
            COUNT(*) FILTER (WHERE e.enrollment_id IS NOT NULL) * 100.0 / COUNT(*)
        FROM claims c
        LEFT JOIN enrollment e ON c.member_id = e.member_id
        WHERE c.customer_id = :customer_id
    """) / 100.0
    
    # [Similar queries for other metrics...]
    
    # Weighted total
    total_score = sum(scores[m] * w for m, w in metrics.items())
    return round(total_score, 4)
\`\`\`

---

### 3.3 Annualized Impact Calculation

\`\`\`python
def calculate_annualized_leakage_impact(
    claim_count: int,
    avg_overpayment: float,
    lookback_days: int = 90
) -> float:
    """
    Estimate annual financial impact from leakage
    """
    daily_claim_count = claim_count / lookback_days
    daily_overpayment = daily_claim_count * avg_overpayment
    annual_impact = daily_overpayment * 365
    
    return round(annual_impact, 2)
\`\`\`

**Example:**
- 823 claims with $15.46 avg overpayment in 90 days
- Daily rate: 823 / 90 = 9.14 claims/day
- Daily overpayment: 9.14 × $15.46 = $141.30/day
- **Annual impact: $141.30 × 365 = $51,575**

---

## 4. API ENDPOINTS

### 4.1 GET /api/v1/dashboard/kpis

**Description:** Retrieve Decision Readiness KPIs

**Parameters:**
- \`customer_id\` (required)

**Response:**
\`\`\`json
{
    "data": {
        "payment_leakage": {
            "total_amount": 327000,
            "severity_breakdown": {
                "high": 254000,
                "medium": 73000
            },
            "alert_count": 8,
            "status_color": "danger"
        },
        "contract_scenarios": {
            "count": 3,
            "total_potential_impact": -2100000
        },
        "data_confidence": {
            "overall_score": 92,
            "quality_label": "Excellent",
            "breakdown": {
                "claims": 95,
                "enrollment": 89,
                "providers": 92,
                "benefits": 98
            }
        }
    },
    "cache_ttl_seconds": 900
}
\`\`\`

**Cache Strategy:** 15-minute TTL  
**Performance Target:** <200ms (p95)

---

### 4.2 GET /api/v1/dashboard/exposure

**Description:** Provider payment variance analysis

**Parameters:**
- \`customer_id\` (required)
- \`limit\` (optional, default: 10)
- \`min_opportunity\` (optional, default: 100000)

**Response:**
\`\`\`json
{
    "data": {
        "providers": [
            {
                "provider_npi": "1234567890",
                "provider_name": "Premier Cardiology",
                "current_annual_spend": 12300000,
                "optimal_annual_spend": 10800000,
                "delta": -1500000,
                "variance_percentage": -12.20,
                "claims_count": 45623
            }
        ],
        "total_opportunity": -4200000
    }
}
\`\`\`

**Cache Strategy:** 4-hour TTL  
**Performance Target:** <500ms (p95)

---

### 4.3 GET /api/v1/dashboard/contracts

**Description:** Upcoming contract renewals

**Response:**
\`\`\`json
{
    "data": {
        "contracts": [
            {
                "contract_id": "CNT-12345",
                "provider_name": "Premier Cardiology",
                "expiration_date": "2026-03-15",
                "urgency": "high",
                "metrics": {
                    "annual_spend": 12300000,
                    "claims_count": 45623
                },
                "intelligence": {
                    "leakage_amount": 127000,
                    "opportunity_delta": -1500000
                }
            }
        ]
    }
}
\`\`\`

---

### 4.4 GET /api/v1/dashboard/alerts

**Description:** Payment leakage alerts

**Parameters:**
- \`customer_id\` (required)
- \`severity\` (optional)
- \`status\` (optional)

**Response:**
\`\`\`json
{
    "data": {
        "alerts": [
            {
                "alert_id": "ALERT-98765",
                "alert_type": "fee_schedule_mismatch",
                "severity": "high",
                "title": "CPT 99213 rate mismatch",
                "estimated_annual_impact": 127000,
                "affected_claims_count": 8234,
                "status": "active"
            }
        ]
    }
}
\`\`\`

---

### 4.5 GET /api/v1/dashboard/cost-drivers

**Description:** Procedure codes driving cost growth

**Response:**
\`\`\`json
{
    "data": {
        "procedures": [
            {
                "procedure_code": "99213",
                "current_year": {
                    "volume": 47000,
                    "total_cost": 4200000
                },
                "growth": {
                    "cost_pct": 12.00
                }
            }
        ]
    }
}
\`\`\`

---

### 4.6 GET /api/v1/dashboard/insights

**Description:** AI-generated insights

**Response:**
\`\`\`json
{
    "data": {
        "insights": [
            {
                "insight_id": "INS-78901",
                "type": "opportunity",
                "title": "Premier Cardiology 18% above benchmark",
                "estimated_impact": 1500000,
                "priority": "high",
                "action_type": "create_scenario"
            }
        ]
    }
}
\`\`\`

---

## 5. DATA REFRESH STRATEGY

### 5.1 Refresh Frequency

| Component | Method | Frequency | Rationale |
|-----------|--------|-----------|-----------|
| KPIs | Polling | 15 min | Balance freshness/load |
| Exposure | Polling | 4 hours | Nightly batch update |
| Contracts | Polling | 15 min | Time-sensitive |
| Alerts | Polling | 5 min | Real-time detection |
| Scenarios | WebSocket | Real-time | Status changes |
| Insights | Polling | 1 hour | Nightly generation |

### 5.2 Nightly Batch Jobs

\`\`\`python
def nightly_dashboard_aggregation():
    """
    Pre-compute dashboard metrics (02:00 AM)
    """
    for customer in get_active_customers():
        calculate_provider_benchmarks(customer.id)
        detect_payment_leakage(customer.id)
        calculate_data_quality_metrics(customer.id)
        generate_ai_insights(customer.id)
        refresh_materialized_views(customer.id)
\`\`\`

**Execution Time:** <30 min per customer (1M claims/year)

---

## 6. PERFORMANCE REQUIREMENTS

### 6.1 API Response Times (p95)

| Endpoint | Target | Max |
|----------|--------|-----|
| /kpis | 250ms | 500ms |
| /exposure | 500ms | 1000ms |
| /contracts | 400ms | 800ms |
| /alerts | 400ms | 800ms |
| /cost-drivers | 600ms | 1200ms |

### 6.2 Dashboard Page Load

- **Target:** <1.5 seconds (cached)
- **Max:** <3 seconds (cold cache)

**Progressive Loading:**
1. 0-300ms: KPI cards
2. 300-800ms: Tables
3. 800-1500ms: Charts, insights

---

## 7. DATABASE SCHEMA EXTENSIONS

### 7.1 New Tables

**Provider Benchmarks:**
\`\`\`sql
CREATE TABLE provider_benchmarks (
    benchmark_id SERIAL PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    provider_npi VARCHAR(10) NOT NULL,
    benchmark_date DATE NOT NULL,
    benchmark_annual_spend DECIMAL(12,2) NOT NULL,
    current_annual_spend DECIMAL(12,2) NOT NULL,
    rate_variance_percentage DECIMAL(5,2),
    opportunity_delta DECIMAL(12,2),
    benchmark_methodology VARCHAR(50),
    INDEX idx_customer_provider (customer_id, provider_npi)
);
\`\`\`

**Provider Contracts:**
\`\`\`sql
CREATE TABLE provider_contracts (
    contract_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    provider_npi VARCHAR(10) NOT NULL,
    contract_expiration_date DATE NOT NULL,
    network_tier VARCHAR(20),
    INDEX idx_customer_expiration (customer_id, contract_expiration_date)
);
\`\`\`

**Payment Leakage Alerts:**
\`\`\`sql
CREATE TABLE payment_leakage_alerts (
    alert_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    alert_type VARCHAR(50) NOT NULL,
    severity VARCHAR(10) NOT NULL,
    title VARCHAR(255) NOT NULL,
    estimated_annual_impact DECIMAL(12,2) NOT NULL,
    affected_entity_type VARCHAR(50),
    status VARCHAR(20) NOT NULL,
    INDEX idx_customer_status (customer_id, status)
);
\`\`\`

**AI Insights:**
\`\`\`sql
CREATE TABLE ai_insights (
    insight_id VARCHAR(50) PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    insight_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    estimated_impact DECIMAL(12,2),
    priority VARCHAR(10),
    dismissed BOOLEAN DEFAULT FALSE,
    INDEX idx_customer_dismissed (customer_id, dismissed)
);
\`\`\`

**Data Quality Metrics:**
\`\`\`sql
CREATE TABLE data_quality_metrics (
    metric_id SERIAL PRIMARY KEY,
    customer_id VARCHAR(50) NOT NULL,
    metric_date DATE NOT NULL,
    claims_quality_score DECIMAL(4,4),
    enrollment_quality_score DECIMAL(4,4),
    provider_quality_score DECIMAL(4,4),
    benefit_quality_score DECIMAL(4,4),
    overall_quality_score DECIMAL(4,4),
    quality_label VARCHAR(20),
    INDEX idx_customer_date (customer_id, metric_date DESC)
);
\`\`\`

---

## 8. ANALYTICS & INSIGHTS ENGINE

### 8.1 Insight Generation Pipeline

\`\`\`
Nightly Batch Job (2 AM)
├── 1. Data Aggregation
│   ├── Calculate provider benchmarks
│   ├── Detect payment leakage
│   └── Analyze cost trends
├── 2. Pattern Detection (Rules-Based)
│   ├── Contract expiry risks
│   ├── Rate variance opportunities
│   └── Quick win leakage fixes
├── 3. Insight Ranking
│   ├── Score by estimated impact
│   ├── Remove duplicates
│   └── Filter dismissed patterns
└── 4. Storage
    └── Store top 10-20 insights
\`\`\`

### 8.2 Insight Scoring Algorithm

\`\`\`python
def score_insight(insight: dict) -> float:
    """
    Score insight 0-100 (higher = better)
    """
    score = 0.0
    
    # Financial impact (40% weight)
    impact_score = min(insight['estimated_impact'] / 1000000, 10) * 10
    score += impact_score * 0.40
    
    # Urgency (30% weight)
    urgency_score = {'high': 100, 'medium': 60, 'low': 30}[insight['priority']]
    score += urgency_score * 0.30
    
    # Ease of implementation (20% weight)
    ease_score = {
        'create_fix_scenario': 100,
        'create_scenario': 60
    }.get(insight['action_type'], 40)
    score += ease_score * 0.20
    
    # Historical CTR (10% weight)
    ctr = get_historical_ctr(insight['type'])
    score += ctr * 100 * 0.10
    
    return round(score, 2)
\`\`\`

---

## Backend TDD Updates Required

The following sections must be added to the Backend TDD:

### New Service Classes

**DashboardKPIService:**
- Calculate payment leakage total
- Count awaiting scenarios
- Compute data quality score

**ProviderExposureService:**
- Aggregate provider spend
- Calculate benchmark rates
- Compute variance deltas

**InsightsGeneratorService:**
- Detect negotiation opportunities
- Identify contract risks
- Generate quick wins

### Nightly Batch Jobs

Add to existing batch job schedule:
- \`calculate_provider_benchmarks()\` - 2:00 AM
- \`detect_payment_leakage()\` - 2:15 AM
- \`generate_ai_insights()\` - 2:30 AM

### API Routes

Add dashboard router:
\`\`\`python
@router.get("/api/v1/dashboard/kpis")
@router.get("/api/v1/dashboard/exposure")
@router.get("/api/v1/dashboard/contracts")
@router.get("/api/v1/dashboard/alerts")
@router.get("/api/v1/dashboard/cost-drivers")
@router.get("/api/v1/dashboard/scenarios/recent")
@router.get("/api/v1/dashboard/insights")
@router.post("/api/v1/dashboard/insights/{id}/dismiss")
\`\`\`

---

**END OF DASHBOARD TDD**

