import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { clearStoredUser, getStoredUser, isModeratorRole } from '../auth/demoSession'
import { getRoleLabel } from '../i18n/language'
import { useLanguage } from '../i18n/useLanguage'

function SessionNav() {
  const { t } = useLanguage()
  const [user, setUser] = useState(getStoredUser)

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser())

    window.addEventListener('storage', syncUser)
    window.addEventListener('civitra-user-change', syncUser)

    return () => {
      window.removeEventListener('storage', syncUser)
      window.removeEventListener('civitra-user-change', syncUser)
    }
  }, [])

  useEffect(() => {
    document.body.classList.toggle('has-demo-user', Boolean(user))
  }, [user])

  if (!user) return null

  const handleLogout = () => {
    clearStoredUser()
    window.location.href = '/index.html#home'
  }

  return (
    <span className="session-nav">
      {isModeratorRole(user.role) && (
        <a className="session-nav__dashboard" href="/moderator-dashboard.html">
          {t('moderator.dashboardNav')}
        </a>
      )}
      <span className="session-nav__user" title={getRoleLabel(user.role, t)}>
        {getRoleLabel(user.role, t)}
      </span>
      <button className="session-nav__logout" type="button" onClick={handleLogout}>
        {t('auth.logout')}
      </button>
    </span>
  )
}

export function mountSessionNav() {
  const actions = document.querySelector('.nav__actions')
  if (!actions || document.getElementById('session-nav-root')) return

  const mountNode = document.createElement('span')
  mountNode.className = 'session-nav-root'
  mountNode.id = 'session-nav-root'

  const settingsRoot = document.getElementById('settings-nav-root')
  actions.insertBefore(mountNode, settingsRoot || actions.firstChild)
  createRoot(mountNode).render(<SessionNav />)
}

export default SessionNav
