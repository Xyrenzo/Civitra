import { Settings } from 'lucide-react'

function Navbar({ settingsActive = false }) {
  return (
    <header className="nav">
      <a className="nav__brand" href="/index.html#home" aria-label="Civitra home">
        <span className="nav__mark"></span>
        Civitra
      </a>

      <nav className="nav__links" aria-label="Primary navigation">
        <a href="/index.html#home">Home</a>
        <a href="/index.html#workflow">How It Works</a>
        <a href="/index.html#heatmap">Heatmap</a>
        <a href="/index.html#impact">Engineering Impact</a>
        <a href="/index.html#future">Future</a>
        <a href="/report-issue.html">Report Issue</a>
      </nav>

      <div className="nav__actions" aria-label="Account actions">
        <a
          className={`nav__settings${settingsActive ? ' is-active' : ''}`}
          href="/settings.html"
          aria-label="Open settings"
          title="Settings"
        >
          <Settings size={16} strokeWidth={1.8} aria-hidden="true" />
        </a>
        <a className="nav__login" href="/login.html">Login</a>
        <a className="nav__signup" href="/sign-up.html">Sign Up</a>
      </div>
    </header>
  )
}

export default Navbar
