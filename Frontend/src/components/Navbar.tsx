import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { ScanLine } from 'lucide-react'
import { getHealth, isMockMode } from '../services/anpr.service'

type ConnectionState = 'demo' | 'checking' | 'online' | 'offline'

export default function Navbar() {
  const [connection, setConnection] = useState<{
    state: ConnectionState
    detail?: string
  }>({ state: isMockMode ? 'demo' : 'checking' })

  useEffect(() => {
    if (isMockMode) return

    let active = true
    void getHealth().then((health) => {
      if (!active) return
      const online = health.status === 'healthy'
      setConnection({
        state: online ? 'online' : 'offline',
        detail: online ? undefined : health.model_error || 'ANPR models are unavailable.',
      })
    }).catch((error: unknown) => {
      if (!active) return
      setConnection({
        state: 'offline',
        detail: error instanceof Error ? error.message : 'Could not reach the ANPR API.',
      })
    })

    return () => {
      active = false
    }
  }, [])

  const connectionLabel = {
    demo: 'DEMO MODE',
    checking: 'CHECKING API',
    online: 'API CONNECTED',
    offline: 'API OFFLINE',
  }[connection.state]

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Link className="brand" to="/" aria-label="ANPR home">
          <span className="brand-mark"><ScanLine size={19} strokeWidth={2.2} /></span>
          <span>ANPR<span className="brand-period">.</span></span>
        </Link>
        <nav className="navigation" aria-label="Main navigation">
          <NavLink to="/" end>Analyze</NavLink>
          <NavLink to="/about">About model</NavLink>
        </nav>
        <div className={`system-state system-state-${connection.state}`} title={connection.detail} aria-live="polite">
          <span className="status-dot" /> {connectionLabel}
        </div>
      </div>
    </header>
  )
}
