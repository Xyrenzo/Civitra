import React from 'react'
import { createRoot } from 'react-dom/client'
import { mountLanguageSelector } from './components/LanguageSelector.jsx'
import { mountSessionNav } from './components/SessionNav.jsx'
import { mountSettingsNavButton } from './components/SettingsNavButton.jsx'
import ReportDetails from './pages/ReportDetails'
import './styles.css'

mountLanguageSelector()
mountSessionNav()
mountSettingsNavButton()
createRoot(document.getElementById('root')).render(<ReportDetails />)
