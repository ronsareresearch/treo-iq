import './Data.css';

interface DataTypeRow {
  name: string;
  score: number;
  status: 'excellent' | 'good' | 'fair';
  records: string;
  lastUpload: string;
  issues: string;
}

const DATA_TYPES: DataTypeRow[] = [
  {
    name: 'Claims Data',
    score: 95,
    status: 'excellent',
    records: '1.2M records',
    lastUpload: '2/3/26',
    issues: '5.2K warnings',
  },
  {
    name: 'Enrollment Data',
    score: 89,
    status: 'good',
    records: '487K records',
    lastUpload: '1/28/26',
    issues: '53K warnings, 3K errors',
  },
  {
    name: 'Provider Data',
    score: 92,
    status: 'excellent',
    records: '12,567 providers',
    lastUpload: '1/15/26',
    issues: '234 warnings',
  },
  {
    name: 'Benefit Plans',
    score: 98,
    status: 'excellent',
    records: '47 plans',
    lastUpload: '12/20/25',
    issues: 'None',
  },
];

const COMMON_ISSUES = [
  { issue: 'Claims missing enrollment', count: '5,234', priority: 'High' },
  { issue: 'Invalid provider NPIs', count: '2,123', priority: 'Medium' },
  { issue: 'Enrollment gaps', count: '567', priority: 'Medium' },
];

function qualityClass(status: DataTypeRow['status']) {
  return `data-quality__rating data-quality__rating--${status}`;
}

export function DataQuality() {
  return (
    <div className="data-page">
      <div className="data-quality-header">
        <p className="data-quality-overall">
          Overall Data Health: <strong>92% (Excellent)</strong>
        </p>
        <p className="data-quality-updated">Last Updated: Feb 3, 2026 10:23 AM</p>
      </div>

      <section className="data-section" aria-labelledby="data-types-heading">
        <h2 id="data-types-heading" className="data-section__title">
          Data Type Summary
        </h2>
        <div className="data-quality-table-wrap">
          <table className="data-quality-table">
            <thead>
              <tr>
                <th scope="col">Data Type</th>
                <th scope="col">Quality Score</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {DATA_TYPES.map((row) => (
                <tr key={row.name}>
                  <td>
                    <span className="data-quality-table__name">{row.name}</span>
                    <ul className="data-quality-table__meta">
                      <li>• {row.records}</li>
                      <li>• Last upload: {row.lastUpload}</li>
                      <li>• Issues: {row.issues}</li>
                    </ul>
                  </td>
                  <td>
                    <div className="data-quality-bar-wrap">
                      <div
                        className="data-quality-bar"
                        style={{ width: `${row.score}%` }}
                        role="presentation"
                      />
                    </div>
                    <span className="data-quality-table__score">{row.score}%</span>
                  </td>
                  <td>
                    <span className={qualityClass(row.status)}>
                      {row.status.charAt(0).toUpperCase() + row.status.slice(1)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="data-section" aria-labelledby="issues-heading">
        <div className="data-section__header-row">
          <h2 id="issues-heading" className="data-section__title">
            Common Data Issues
          </h2>
          <a href="#" className="data-link">View All</a>
        </div>
        <div className="data-card">
          <table className="data-issues-table">
            <thead>
              <tr>
                <th scope="col">Issue</th>
                <th scope="col">Count</th>
                <th scope="col">Priority</th>
              </tr>
            </thead>
            <tbody>
              {COMMON_ISSUES.map((row) => (
                <tr key={row.issue}>
                  <td>{row.issue}</td>
                  <td>{row.count}</td>
                  <td>
                    <span className={`data-priority data-priority--${row.priority.toLowerCase()}`}>
                      {row.priority}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="data-section" aria-labelledby="freshness-heading">
        <h2 id="freshness-heading" className="data-section__title">
          Data Freshness
        </h2>
        <div className="data-freshness-alert">
          <p className="data-freshness-alert__text">
            Claims data is 7 days old. Consider refreshing.
          </p>
          <a href="/data/upload" className="data-btn data-btn--primary">
            Upload New Claims Data
          </a>
        </div>
      </section>
    </div>
  );
}
