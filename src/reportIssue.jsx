import React from 'react'
import { createRoot } from 'react-dom/client'
import { mountSettingsNavButton } from './components/SettingsNavButton.jsx'
import ReportIssue from './pages/ReportIssue.jsx'
import './styles.css'

mountSettingsNavButton()
createRoot(document.getElementById('root')).render(<ReportIssue />)
