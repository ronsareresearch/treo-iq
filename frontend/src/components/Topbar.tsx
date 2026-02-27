import './Topbar.css';

interface TopbarProps {
  /** Current page or section name shown in the bar */
  title?: string;
  /** Optional slot for primary actions (e.g. "New scenario") */
  children?: React.ReactNode;
}

export function Topbar({ title = 'Dashboard', children }: TopbarProps) {
  return (
    <header className="topbar" role="banner">
      <h1 className="topbar__title">{title}</h1>
      {children ? <div className="topbar__actions">{children}</div> : null}
    </header>
  );
}
