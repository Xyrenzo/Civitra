import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { mountLanguageSelector } from './components/LanguageSelector.jsx'
import { mountSessionNav } from './components/SessionNav.jsx'
import { mountSettingsNavButton } from './components/SettingsNavButton.jsx'
import './styles.css'
import './heroFix.css'

mountLanguageSelector()
mountSessionNav()
mountSettingsNavButton()
createRoot(document.getElementById('root')).render(<App />)
