import { DataUpload } from './DataUpload';
import { DataQuality } from './DataQuality';
import { DataHistory } from './DataHistory';
import './Data.css';

const DATA_TABS = [
  { path: '/data/upload', label: 'Upload' },
  { path: '/data/quality', label: 'Data Quality' },
  { path: '/data/history', label: 'Upload History' },
] as const;

function getDataSubPath(): string {
  if (typeof window === 'undefined') return '/data/upload';
  const { pathname } = window.location;
  if (pathname === '/data' || pathname === '/data/') return '/data/upload';
  return pathname;
}

export function Data() {
  const currentPath = getDataSubPath();

  const subView = currentPath.includes('/data/quality')
    ? 'quality'
    : currentPath.includes('/data/history')
      ? 'history'
      : 'upload';

  return (
    <div className="data-layout">
      <nav className="data-tabs" aria-label="Data section">
        {DATA_TABS.map((tab) => (
          <a
            key={tab.path}
            href={tab.path}
            className="data-tabs__link"
            aria-current={currentPath === tab.path ? 'page' : undefined}
          >
            {tab.label}
          </a>
        ))}
      </nav>
      {subView === 'upload' && <DataUpload />}
      {subView === 'quality' && <DataQuality />}
      {subView === 'history' && <DataHistory />}
    </div>
  );
}
