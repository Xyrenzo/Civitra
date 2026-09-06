import React from 'react'
import { createRoot } from 'react-dom/client'
import { mountLanguageSelector } from './components/LanguageSelector.jsx'
import { mountSettingsNavButton } from './components/SettingsNavButton.jsx'
import SettingsPage from './pages/SettingsPage.jsx'
import './styles.css'

mountLanguageSelector()
mountSettingsNavButton(true)
createRoot(document.getElementById('root')).render(<SettingsPage />)
