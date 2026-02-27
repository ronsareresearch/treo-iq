import './Sidebar.css';

export interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  description: string;
}

const ICON_SIZE = 20;

const NavIcons = {
  Dashboard: (
    <svg className="sidebar__nav-icon" width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="3" y="3" width="7" height="9" rx="1" />
      <rect x="14" y="3" width="7" height="5" rx="1" />
      <rect x="14" y="12" width="7" height="9" rx="1" />
      <rect x="3" y="16" width="7" height="5" rx="1" />
    </svg>
  ),
  SimStudio: (
    <svg className="sidebar__nav-icon" width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    </svg>
  ),
  Leakage: (
    <svg className="sidebar__nav-icon" width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />
    </svg>
  ),
  Data: (
    <svg className="sidebar__nav-icon" width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5" />
      <path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3" />
    </svg>
  ),
  Reports: (
    <svg className="sidebar__nav-icon" width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M16 13H8" />
      <path d="M16 17H8" />
      <path d="M10 9H8" />
    </svg>
  ),
  Settings: (
    <svg className="sidebar__nav-icon" width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ),
  Help: (
    <svg className="sidebar__nav-icon" width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
      <path d="M12 17h.01" />
    </svg>
  ),
  Logout: (
    <svg className="sidebar__nav-icon" width={ICON_SIZE} height={ICON_SIZE} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  ),
};

/** Main Nav per TDD 3.1: Dashboard | Sim Studio | Leakage | Data | Reports */
const MAIN_NAV: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: NavIcons.Dashboard, description: 'View your overview and key metrics' },
  { label: 'Sim Studio', href: '/sim-studio', icon: NavIcons.SimStudio, description: 'Run and compare what-if scenarios' },
  { label: 'Leakage', href: '/leakage', icon: NavIcons.Leakage, description: 'Review detected leakage and alerts' },
  { label: 'Data', href: '/data', icon: NavIcons.Data, description: 'Manage your claims and enrollment data' },
  { label: 'Reports', href: '/reports', icon: NavIcons.Reports, description: 'Export and view reports' },
];

/** User Menu per TDD 3.1: Settings | Help | Logout */
const USER_NAV: NavItem[] = [
  { label: 'Settings', href: '/settings', icon: NavIcons.Settings, description: 'Account and application settings' },
  { label: 'Help', href: '/help', icon: NavIcons.Help, description: 'Get support and guidance' },
  { label: 'Logout', href: '/logout', icon: NavIcons.Logout, description: 'Sign out' },
];

function getCurrentPath(): string {
  if (typeof window === 'undefined') return '/dashboard';
  return window.location.pathname;
}

function isCurrentNav(href: string, currentPath: string): boolean {
  if (href === '/dashboard') return currentPath === '/dashboard';
  return currentPath === href || currentPath.startsWith(href + '/');
}

export function Sidebar() {
  const currentPath = getCurrentPath();

  return (
    <aside className="sidebar" aria-label="Main navigation">
      <div className="sidebar__brand">
        <a href="/dashboard" className="sidebar__logo-link" title="Go to dashboard">
          <img
            src="/img/Treo-logo-white-text.png"
            alt="TREO IQ"
            className="sidebar__logo"
            width={160}
            height={48}
            loading="eager"
          />
        </a>
      </div>
      <nav className="sidebar__nav" aria-label="Primary">
        <div className="sidebar__nav-section">
          <span className="sidebar__nav-section-label" id="sidebar-main-label">
            Main
          </span>
          <ul className="sidebar__nav-list" aria-labelledby="sidebar-main-label">
            {MAIN_NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="sidebar__nav-link"
                  aria-current={isCurrentNav(item.href, currentPath) ? 'page' : undefined}
                  title={item.description}
                >
                  {item.icon}
                  <span className="sidebar__nav-label">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="sidebar__nav-section">
          <span className="sidebar__nav-section-label" id="sidebar-user-label">
            Account
          </span>
          <ul className="sidebar__nav-list" aria-labelledby="sidebar-user-label">
            {USER_NAV.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="sidebar__nav-link"
                  aria-current={isCurrentNav(item.href, currentPath) ? 'page' : undefined}
                  title={item.description}
                >
                  {item.icon}
                  <span className="sidebar__nav-label">{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </nav>
      <footer className="sidebar__footer">
        <a href="/help" className="sidebar__help-link" title="Get support and guidance">
          Need help?
        </a>
      </footer>
    </aside>
  );
}
