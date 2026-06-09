import React, { useMemo, useState } from 'react'
import {
  Accessibility,
  ArrowLeft,
  Bell,
  Check,
  ChevronDown,
  Languages,
  Map,
  MonitorCog,
  RotateCcw,
  Save,
  Settings,
  SlidersHorizontal,
  UserRound,
} from 'lucide-react'

const settingsStorageKey = 'civitraSettings'
const roleOptions = ['Citizen', 'City Engineer', 'Department Admin']
const regionOptions = ['Aktau', 'Munaily', 'Zhanaozen', 'Shetpe', 'Bautino', 'All Mangystau Region']
const languageOptions = ['English', 'Kazakh', 'Russian']
const mapViewOptions = [
  'Aktau city centre',
  'Mangystau Region overview',
  'Munaily district',
  'Zhanaozen road corridor',
]

const defaultSettings = {
  role: 'Citizen',
  region: 'All Mangystau Region',
  language: 'English',
  compactMode: false,
  showTechnicalLabels: true,
  showPriorityExplanations: true,
  highRiskFirst: true,
  showResolvedReports: true,
  highlightDepartmentZones: false,
  defaultMapView: 'Mangystau Region overview',
  repairStatusUpdates: true,
  departmentRoutingUpdates: true,
  highRiskAlerts: true,
  weeklySummary: false,
  reduceMotion: false,
  largerText: false,
  highContrast: false,
}

const selectOptions = {
  role: roleOptions,
  region: regionOptions,
  language: languageOptions,
  defaultMapView: mapViewOptions,
}

function loadSettings() {
  try {
    const storedValue = window.localStorage.getItem(settingsStorageKey)

    if (!storedValue) {
      return { settings: { ...defaultSettings }, saved: false }
    }

    const parsedValue = JSON.parse(storedValue)

    if (!parsedValue || typeof parsedValue !== 'object' || Array.isArray(parsedValue)) {
      return { settings: { ...defaultSettings }, saved: false }
    }

    const settings = { ...defaultSettings }

    Object.keys(defaultSettings).forEach((key) => {
      const value = parsedValue[key]

      if (selectOptions[key]) {
        if (selectOptions[key].includes(value)) settings[key] = value
        return
      }

      if (typeof value === typeof defaultSettings[key]) {
        settings[key] = value
      }
    })

    return { settings, saved: true }
  } catch {
    return { settings: { ...defaultSettings }, saved: false }
  }
}

function saveSettings(settings) {
  try {
    window.localStorage.setItem(settingsStorageKey, JSON.stringify(settings))
    return true
  } catch {
    return false
  }
}

function countActiveNotifications(settings) {
  return [
    settings.repairStatusUpdates,
    settings.departmentRoutingUpdates,
    settings.highRiskAlerts,
    settings.weeklySummary,
  ].filter(Boolean).length
}

function getAccessibilitySummary(settings) {
  const active = [
    settings.reduceMotion && 'Reduced motion',
    settings.largerText && 'Larger text',
    settings.highContrast && 'High contrast',
  ].filter(Boolean)

  return active.length ? active.join(', ') : 'Standard'
}

function getInterfaceSummary(settings) {
  const active = [
    settings.compactMode && 'Compact mode',
    settings.showTechnicalLabels && 'Technical labels',
    settings.showPriorityExplanations && 'Priority explanations',
  ].filter(Boolean)

  return active.length ? active.join(', ') : 'Standard'
}

function SelectField({ label, value, options, onChange }) {
  return (
    <label className="settings-select">
      <span>{label}</span>
      <div>
        <select value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map((option) => <option value={option} key={option}>{option}</option>)}
        </select>
        <ChevronDown size={14} aria-hidden="true" />
      </div>
    </label>
  )
}

function ToggleRow({ label, description, checked, onChange }) {
  return (
    <label className="settings-toggle-row">
      <span>
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <i aria-hidden="true"><b></b></i>
    </label>
  )
}

function SettingsPanel({ icon: Icon, title, subtitle, children }) {
  return (
    <article className="settings-panel">
      <div className="settings-panel__head">
        <div>
          <p>{title}</p>
          <span>{subtitle}</span>
        </div>
        <Icon size={18} aria-hidden="true" />
      </div>
      <div className="settings-panel__body">{children}</div>
    </article>
  )
}

export default function SettingsPage() {
  const [initialSettings] = useState(loadSettings)
  const [settings, setSettings] = useState(initialSettings.settings)
  const [storageStatus, setStorageStatus] = useState(initialSettings.saved ? 'Saved locally' : 'Not saved yet')
  const [confirmation, setConfirmation] = useState('')

  const updateSetting = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }))
    setStorageStatus('Not saved yet')
    setConfirmation('')
  }

  const activeNotificationCount = useMemo(() => countActiveNotifications(settings), [settings])
  const accessibilityOptions = useMemo(() => getAccessibilitySummary(settings), [settings])
  const interfaceOptions = useMemo(() => getInterfaceSummary(settings), [settings])

  const resetSettings = () => {
    const resetValue = { ...defaultSettings }
    setSettings(resetValue)
    saveSettings(resetValue)
    setStorageStatus('Reset to defaults')
    setConfirmation('Preferences reset to default demo settings.')
  }

  const handleSave = () => {
    if (saveSettings(settings)) {
      setStorageStatus('Saved locally')
      setConfirmation('Demo preferences saved locally.')
      return
    }

    setStorageStatus('Not saved yet')
    setConfirmation('Local storage is unavailable. Preferences remain active on this page.')
  }

  return (
    <main
      className={[
        'settings-page',
        settings.compactMode ? 'settings-page--compact' : '',
        settings.largerText ? 'settings-page--large-text' : '',
        settings.highContrast ? 'settings-page--high-contrast' : '',
        settings.reduceMotion ? 'settings-page--reduced-motion' : '',
      ].filter(Boolean).join(' ')}
    >
      <section className="settings-header">
        <div>
          <p className="eyebrow">[ CIVITRA SETTINGS ]</p>
          <h1>Platform preferences and demo configuration.</h1>
          <p>Adjust interface, map, notification, and accessibility preferences for the Civitra infrastructure platform.</p>
          <div className="settings-statuses">
            <span>Frontend demo settings</span>
            <span>Mangystau Region</span>
            <span>User preferences</span>
            <span>Civic-tech interface</span>
          </div>
        </div>
        <div className="settings-header__actions">
          <a className="button-link" href="/map-page.html">Back to Map</a>
          <a className="button button--secondary" href="/index.html#home">
            <ArrowLeft size={16} aria-hidden="true" />Back to Home
          </a>
        </div>
      </section>

      <section className="settings-workspace" aria-label="Civitra preference controls">
        <div className="settings-column">
          <SettingsPanel icon={UserRound} title="Demo profile" subtitle="Role and regional context">
            <div className="settings-fields">
              <SelectField
                label="User role"
                value={settings.role}
                options={roleOptions}
                onChange={(value) => updateSetting('role', value)}
              />
              <SelectField
                label="Default city / region"
                value={settings.region}
                options={regionOptions}
                onChange={(value) => updateSetting('region', value)}
              />
              <SelectField
                label="Language preference"
                value={settings.language}
                options={languageOptions}
                onChange={(value) => updateSetting('language', value)}
              />
            </div>
            <p className="settings-note">These preferences are simulated for the frontend demo and do not create a real account.</p>
          </SettingsPanel>

          <SettingsPanel icon={MonitorCog} title="Interface preferences" subtitle="Dashboard information density">
            <div className="settings-toggle-list">
              <ToggleRow
                label="Compact dashboard mode"
                description="Reduce spacing inside this settings console."
                checked={settings.compactMode}
                onChange={(value) => updateSetting('compactMode', value)}
              />
              <ToggleRow
                label="Show technical labels"
                description="Display engineering and system terminology."
                checked={settings.showTechnicalLabels}
                onChange={(value) => updateSetting('showTechnicalLabels', value)}
              />
              <ToggleRow
                label="Show priority score explanations"
                description="Keep scoring context visible beside infrastructure data."
                checked={settings.showPriorityExplanations}
                onChange={(value) => updateSetting('showPriorityExplanations', value)}
              />
            </div>
          </SettingsPanel>

          <SettingsPanel icon={Languages} title="Regional preferences" subtitle="Mangystau operating context">
            <div className="settings-region-preview">
              <div><span>Operating region</span><strong>{settings.region}</strong></div>
              <div><span>Interface language</span><strong>{settings.language}</strong></div>
              <p>Regional options prepare the Civitra demo for infrastructure asset monitoring across Aktau and surrounding districts.</p>
            </div>
          </SettingsPanel>

          <SettingsPanel icon={SlidersHorizontal} title="Settings preview" subtitle="Live Civitra configuration">
            <div className="settings-preview">
              <p>
                <strong>{settings.role}</strong>
                <span aria-hidden="true"> / </span>
                {settings.region}
                <span aria-hidden="true"> / </span>
                {settings.defaultMapView}
              </p>
              <div className="settings-preview__chips">
                {settings.highRiskFirst && <span>High-risk reports prioritised</span>}
                {settings.showTechnicalLabels && <span>Technical labels visible</span>}
                {settings.repairStatusUpdates && <span>Repair updates enabled</span>}
                {settings.reduceMotion && <span>Reduced motion enabled</span>}
                {!settings.highRiskFirst
                  && !settings.showTechnicalLabels
                  && !settings.repairStatusUpdates
                  && !settings.reduceMotion
                  && <span>Standard infrastructure view</span>}
              </div>
            </div>
          </SettingsPanel>
        </div>

        <div className="settings-column">
          <SettingsPanel icon={Map} title="Map preferences" subtitle="Infrastructure report presentation">
            <div className="settings-toggle-list">
              <ToggleRow
                label="Show high-risk reports first"
                checked={settings.highRiskFirst}
                onChange={(value) => updateSetting('highRiskFirst', value)}
              />
              <ToggleRow
                label="Show resolved reports"
                checked={settings.showResolvedReports}
                onChange={(value) => updateSetting('showResolvedReports', value)}
              />
              <ToggleRow
                label="Highlight department zones"
                checked={settings.highlightDepartmentZones}
                onChange={(value) => updateSetting('highlightDepartmentZones', value)}
              />
            </div>
            <div className="settings-map-view">
              <SelectField
                label="Default map view"
                value={settings.defaultMapView}
                options={mapViewOptions}
                onChange={(value) => updateSetting('defaultMapView', value)}
              />
            </div>
            <p className="settings-note">Map preferences are prepared for future Civitra map filtering.</p>
          </SettingsPanel>

          <SettingsPanel icon={Bell} title="Notification preferences" subtitle="Operational update categories">
            <div className="settings-toggle-list">
              <ToggleRow
                label="Repair status updates"
                checked={settings.repairStatusUpdates}
                onChange={(value) => updateSetting('repairStatusUpdates', value)}
              />
              <ToggleRow
                label="Department routing updates"
                checked={settings.departmentRoutingUpdates}
                onChange={(value) => updateSetting('departmentRoutingUpdates', value)}
              />
              <ToggleRow
                label="High-risk area alerts"
                checked={settings.highRiskAlerts}
                onChange={(value) => updateSetting('highRiskAlerts', value)}
              />
              <ToggleRow
                label="Weekly infrastructure summary"
                checked={settings.weeklySummary}
                onChange={(value) => updateSetting('weeklySummary', value)}
              />
            </div>
            <p className="settings-note">Notifications are visual demo preferences only. No real messages are sent.</p>
          </SettingsPanel>

          <SettingsPanel icon={Accessibility} title="Accessibility" subtitle="Display and motion preferences">
            <div className="settings-toggle-list">
              <ToggleRow
                label="Reduce motion"
                checked={settings.reduceMotion}
                onChange={(value) => updateSetting('reduceMotion', value)}
              />
              <ToggleRow
                label="Larger interface text"
                checked={settings.largerText}
                onChange={(value) => updateSetting('largerText', value)}
              />
              <ToggleRow
                label="High contrast mode"
                checked={settings.highContrast}
                onChange={(value) => updateSetting('highContrast', value)}
              />
            </div>
          </SettingsPanel>

          <article className="settings-summary">
            <div className="settings-summary__head">
              <div>
                <p>Current preference summary</p>
                <span>Session configuration</span>
              </div>
              <Settings size={18} aria-hidden="true" />
            </div>
            <dl>
              <div><dt>Role</dt><dd>{settings.role}</dd></div>
              <div><dt>Region</dt><dd>{settings.region}</dd></div>
              <div><dt>Language</dt><dd>{settings.language}</dd></div>
              <div><dt>Default map view</dt><dd>{settings.defaultMapView}</dd></div>
              <div><dt>Active notifications</dt><dd>{activeNotificationCount} / 4</dd></div>
              <div><dt>Accessibility</dt><dd>{accessibilityOptions}</dd></div>
              <div><dt>Interface options</dt><dd>{interfaceOptions}</dd></div>
            </dl>
            <p className={`settings-storage-status settings-storage-status--${storageStatus.toLowerCase().replaceAll(' ', '-')}`}>
              <Check size={13} aria-hidden="true" />{storageStatus}
            </p>
          </article>
        </div>
      </section>

      <section className="settings-actions">
        <div>
          <p className="eyebrow">[ DEMO CONFIGURATION ]</p>
          <h2>Apply preferences to this session.</h2>
          <span className={`settings-save-message${confirmation ? ' is-visible' : ''}`} aria-live="polite">
            {confirmation}
          </span>
        </div>
        <div>
          <button className="button button--secondary" type="button" onClick={resetSettings}>
            <RotateCcw size={16} aria-hidden="true" />Reset to defaults
          </button>
          <button className="button button--primary" type="button" onClick={handleSave}>
            <Save size={16} aria-hidden="true" />Save demo preferences
          </button>
        </div>
      </section>
    </main>
  )
}
