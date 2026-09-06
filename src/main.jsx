import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { mountLanguageSelector } from './components/LanguageSelector.jsx'
import { mountSettingsNavButton } from './components/SettingsNavButton.jsx'
import './styles.css'

mountLanguageSelector()
mountSettingsNavButton()
createRoot(document.getElementById('root')).render(<App />)
