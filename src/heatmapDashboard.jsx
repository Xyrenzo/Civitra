import React from 'react'
import { createRoot } from 'react-dom/client'
import { mountSettingsNavButton } from './components/SettingsNavButton.jsx'
import HeatmapDashboard from './pages/HeatmapDashboard'
import './styles.css'

mountSettingsNavButton()
createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <HeatmapDashboard />
  </React.StrictMode>,
)
