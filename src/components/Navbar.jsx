import { Settings } from 'lucide-react'
import LanguageSelector from './LanguageSelector.jsx'
import SessionNav from './SessionNav.jsx'
import { useLanguage } from '../i18n/useLanguage.js'

function Navbar({ settingsActive = false }) {
  const { t } = useLanguage()

  return (
    <header className="nav">
      <a className="nav__brand" href="/index.html#home" aria-label="Civitra home">
        <span className="nav__mark"></span>
        Civitra
      </a>

      <nav className="nav__links" aria-label="Primary navigation">
        <a href="/index.html#home">{t('nav.home')}</a>
        <a href="/index.html#workflow">{t('nav.howItWorks')}</a>
        <a href="/index.html#heatmap">{t('nav.heatmap')}</a>
        <a href="/index.html#impact">{t('nav.engineeringImpact')}</a>
        <a href="/index.html#future">{t('nav.future')}</a>
        <a href="/report-issue.html">{t('nav.reportIssue')}</a>
      </nav>

      <div className="nav__actions" aria-label="Account actions">
        <LanguageSelector />
        <SessionNav />
        <a
          className={`nav__settings${settingsActive ? ' is-active' : ''}`}
          href="/settings.html"
          aria-label="Open settings"
          title="Settings"
        >
          <Settings size={16} strokeWidth={1.8} aria-hidden="true" />
        </a>
        <a className="nav__login" href="/login.html">{t('nav.login')}</a>
        <a className="nav__signup" href="/sign-up.html">{t('nav.signUp')}</a>
      </div>
    </header>
  )
}

export default Navbar
