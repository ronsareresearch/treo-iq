import './Dashboard.css';

export function Dashboard() {
  return (
    <div className="dashboard">
      <header className="dashboard__header">
        <h1 className="dashboard__title">Dashboard</h1>
        <div className="dashboard__actions">
          <select className="dashboard__date-range" aria-label="Date range">
            <option value="ytd">YTD</option>
            <option value="30">Last 30 Days</option>
            <option value="90">Last 90 Days</option>
          </select>
        </div>
      </header>

      <section className="dashboard__kpis" aria-label="Key metrics">
        <div className="kpi-card">
          <span className="kpi-card__label">Total Claims</span>
          <span className="kpi-card__value">1.2M</span>
          <span className="kpi-card__sublabel">YTD</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card__label">Leakage Detected</span>
          <span className="kpi-card__value">$327K</span>
          <span className="kpi-card__sublabel">Open</span>
        </div>
        <div className="kpi-card">
          <span className="kpi-card__label">Scenarios</span>
          <span className="kpi-card__value">12</span>
          <span className="kpi-card__sublabel">This Month</span>
        </div>
      </section>

      <section className="dashboard__section" aria-labelledby="recent-scenarios-heading">
        <div className="dashboard__section-header">
          <h2 id="recent-scenarios-heading" className="dashboard__section-title">
            Recent Scenarios
          </h2>
          <a href="/sim-studio" className="dashboard__link">View All</a>
        </div>
        <div className="dashboard__card">
          <ul className="scenario-list">
            <li className="scenario-list__item">
              <span className="scenario-list__name">5% Rate Increase - Specialists</span>
              <span className="scenario-list__impact">$2.1M</span>
              <span className="scenario-list__status scenario-list__status--running">Running</span>
            </li>
            <li className="scenario-list__item">
              <span className="scenario-list__name">Network Tier Change - Hospital X</span>
              <span className="scenario-list__impact">$4.3M</span>
              <span className="scenario-list__status scenario-list__status--complete">Complete</span>
            </li>
            <li className="scenario-list__item">
              <span className="scenario-list__name">Deductible Change - PPO Plan</span>
              <span className="scenario-list__impact">$1.8M</span>
              <span className="scenario-list__status scenario-list__status--complete">Complete</span>
            </li>
          </ul>
        </div>
      </section>

      <section className="dashboard__section" aria-labelledby="alerts-heading">
        <div className="dashboard__section-header">
          <h2 id="alerts-heading" className="dashboard__section-title">
            Alerts & Notifications
          </h2>
          <a href="#" className="dashboard__link">View All</a>
        </div>
        <div className="dashboard__card">
          <ul className="alert-list">
            <li className="alert-list__item alert-list__item--high">
              <span className="alert-list__dot" aria-hidden />
              High-value leakage detected: Review Fee Schedule for CPT 99213 (Est. $127K/year)
            </li>
            <li className="alert-list__item alert-list__item--medium">
              <span className="alert-list__dot" aria-hidden />
              Data upload needed: Claims data stale (45 days)
            </li>
            <li className="alert-list__item alert-list__item--low">
              <span className="alert-list__dot" aria-hidden />
              New scenario completed: &quot;Q1 Contract Renewal&quot;
            </li>
          </ul>
        </div>
      </section>

      <section className="dashboard__section" aria-labelledby="data-quality-heading">
        <h2 id="data-quality-heading" className="dashboard__section-title">
          Data Quality Status
        </h2>
        <div className="dashboard__card">
          <ul className="quality-list">
            <li className="quality-list__item">
              <span className="quality-list__label">Claims Data</span>
              <div className="quality-list__bar-wrap">
                <div className="quality-list__bar" style={{ width: '95%' }} />
              </div>
              <span className="quality-list__value">95%</span>
              <span className="quality-list__rating quality-list__rating--excellent">Excellent</span>
            </li>
            <li className="quality-list__item">
              <span className="quality-list__label">Enrollment Data</span>
              <div className="quality-list__bar-wrap">
                <div className="quality-list__bar" style={{ width: '89%' }} />
              </div>
              <span className="quality-list__value">89%</span>
              <span className="quality-list__rating quality-list__rating--good">Good</span>
            </li>
            <li className="quality-list__item">
              <span className="quality-list__label">Provider Data</span>
              <div className="quality-list__bar-wrap">
                <div className="quality-list__bar" style={{ width: '92%' }} />
              </div>
              <span className="quality-list__value">92%</span>
              <span className="quality-list__rating quality-list__rating--excellent">Excellent</span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
