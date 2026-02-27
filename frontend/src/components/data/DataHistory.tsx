import './Data.css';

interface UploadRecord {
  id: string;
  date: string;
  fileName: string;
  dataType: string;
  status: 'complete' | 'failed' | 'processing';
  recordCount?: string;
}

const MOCK_HISTORY: UploadRecord[] = [
  { id: '1', date: 'Feb 3, 2026 10:23 AM', fileName: 'claims_q4_2025.csv', dataType: 'Claims Data', status: 'complete', recordCount: '324,567' },
  { id: '2', date: 'Jan 28, 2026 2:15 PM', fileName: 'enrollment_jan_2026.xlsx', dataType: 'Enrollment Data', status: 'complete', recordCount: '487,201' },
  { id: '3', date: 'Jan 15, 2026 9:00 AM', fileName: 'providers_network.csv', dataType: 'Provider Data', status: 'complete', recordCount: '12,567' },
  { id: '4', date: 'Jan 10, 2026 11:45 AM', fileName: 'claims_dec_2025.csv', dataType: 'Claims Data', status: 'failed' },
];

export function DataHistory() {
  return (
    <div className="data-page">
      <section className="data-section" aria-labelledby="history-heading">
        <h2 id="history-heading" className="data-section__title">
          Upload History
        </h2>
        <p className="data-section__desc">
          Recent file uploads and their validation status.
        </p>
        <div className="data-card">
          <table className="data-history-table">
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">File Name</th>
                <th scope="col">Data Type</th>
                <th scope="col">Status</th>
                <th scope="col">Records</th>
              </tr>
            </thead>
            <tbody>
              {MOCK_HISTORY.map((row) => (
                <tr key={row.id}>
                  <td>{row.date}</td>
                  <td>{row.fileName}</td>
                  <td>{row.dataType}</td>
                  <td>
                    <span className={`data-status data-status--${row.status}`}>
                      {row.status}
                    </span>
                  </td>
                  <td>{row.recordCount ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
