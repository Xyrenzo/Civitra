import React from 'react'
import { createRoot } from 'react-dom/client'
import { mountLanguageSelector } from './components/LanguageSelector.jsx'
import { mountSessionNav } from './components/SessionNav.jsx'
import { mountSettingsNavButton } from './components/SettingsNavButton.jsx'
import ReportIssue from './pages/ReportIssue.jsx'
import './styles.css'

mountLanguageSelector()
mountSessionNav()
mountSettingsNavButton()
createRoot(document.getElementById('root')).render(<ReportIssue />)
