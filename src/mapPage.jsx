import React from 'react'
import { createRoot } from 'react-dom/client'
import { mountSettingsNavButton } from './components/SettingsNavButton.jsx'
import MapPage from './pages/MapPage.jsx'
import './styles.css'

mountSettingsNavButton()
createRoot(document.getElementById('root')).render(<MapPage />)
