import React from 'react'
import { createRoot } from 'react-dom/client'
import { mountSettingsNavButton } from './components/SettingsNavButton.jsx'
import ReportDetails from './pages/ReportDetails'
import './styles.css'

mountSettingsNavButton()
createRoot(document.getElementById('root')).render(<ReportDetails />)
