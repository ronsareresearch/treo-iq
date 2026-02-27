import { Sidebar } from './components/Sidebar'
import { Topbar } from './components/Topbar'
import { Dashboard } from './components/Dashboard'
import { Data } from './components/data/Data'

function getPageTitle(pathname: string): string {
  if (pathname.startsWith('/data')) return 'Data'
  return 'Dashboard'
}

function App() {
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/dashboard'
  const isData = pathname.startsWith('/data')
  const title = getPageTitle(pathname)

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <Topbar title={title} />
        <div className="main-content__body">
          {isData ? <Data /> : <Dashboard />}
        </div>
      </main>
    </div>
  )
}

export default App
