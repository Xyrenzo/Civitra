import React from 'react'
import { createRoot } from 'react-dom/client'
import { Settings } from 'lucide-react'

export function SettingsNavButton({ active = false }) {
  return (
    <a
      className={`nav__settings${active ? ' is-active' : ''}`}
      href="/settings.html"
      aria-label="Open settings"
      title="Settings"
    >
      <Settings size={16} strokeWidth={1.8} aria-hidden="true" />
    </a>
  )
}

export function mountSettingsNavButton(active = false) {
  const mountNode = document.getElementById('settings-nav-root')

  if (mountNode) {
    createRoot(mountNode).render(<SettingsNavButton active={active} />)
  }
}
