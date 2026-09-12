import React, { useEffect, useMemo, useState } from 'react'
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
import { getInitialLanguage, getLanguageCodeFromLabel, getRegionLabel, getRoleLabel, setActiveLanguage } from '../i18n/language'
import { useLanguage } from '../i18n/useLanguage'

const settingsStorageKey = 'civitraSettings'
const roleOptions = ['Citizen', 'Moderator', 'City Engineer', 'Department Admin']
const regionOptions = ['Aktau', 'Munaily', 'Zhanaozen', 'Shetpe', 'Bautino', 'All Mangystau Region']
const languageOptions = ['en', 'kk', 'ru']
const mapViewOptions = [
  'Aktau city centre',
  'Mangystau Region overview',
  'Munaily district',
  'Zhanaozen road corridor',
]

const defaultSettings = {
  role: 'Citizen',
  region: 'All Mangystau Region',
  language: 'en',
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
      return { settings: { ...defaultSettings, language: getInitialLanguage() }, saved: false }
    }

    const parsedValue = JSON.parse(storedValue)

    if (!parsedValue || typeof parsedValue !== 'object' || Array.isArray(parsedValue)) {
      return { settings: { ...defaultSettings, language: getInitialLanguage() }, saved: false }
    }

    const settings = { ...defaultSettings }

    Object.keys(defaultSettings).forEach((key) => {
      const value = parsedValue[key]

      if (key === 'language') {
        settings[key] = languageOptions.includes(value) ? value : getLanguageCodeFromLabel(value)
        return
      }

      if (selectOptions[key]) {
        if (selectOptions[key].includes(value)) settings[key] = value
        return
      }

      if (typeof value === typeof defaultSettings[key]) {
        settings[key] = value
      }
    })

    settings.language = getInitialLanguage()
    return { settings, saved: true }
  } catch {
    return { settings: { ...defaultSettings, language: getInitialLanguage() }, saved: false }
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

function getAccessibilitySummary(settings, t) {
  const active = [
    settings.reduceMotion && t('settings.reduceMotion'),
    settings.largerText && t('settings.largerText'),
    settings.highContrast && t('settings.highContrast'),
  ].filter(Boolean)

  return active.length ? active.join(', ') : t('settings.standardView')
}

function getInterfaceSummary(settings, t) {
  const active = [
    settings.compactMode && t('settings.compactDashboardMode'),
    settings.showTechnicalLabels && t('settings.showTechnicalLabels'),
    settings.showPriorityExplanations && t('settings.showPriorityExplanations'),
  ].filter(Boolean)

  return active.length ? active.join(', ') : t('settings.standardView')
}

function SelectField({ label, value, options, onChange, getOptionLabel }) {
  return (
    <label className="settings-select">
      <span>{label}</span>
      <div>
        <select value={value} onChange={(event) => onChange(event.target.value)}>
          {options.map((option) => <option value={option} key={option}>{getOptionLabel ? getOptionLabel(option) : option}</option>)}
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
  const { t } = useLanguage()
  const [initialSettings] = useState(loadSettings)
  const [settings, setSettings] = useState(initialSettings.settings)
  const [storageStatus, setStorageStatus] = useState(initialSettings.saved ? 'settings.savedLocally' : 'settings.notSaved')
  const [confirmation, setConfirmation] = useState('')

  const updateSetting = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }))
    if (key === 'language') {
      setActiveLanguage(value)
    }
    setStorageStatus('settings.notSaved')
    setConfirmation('')
  }

  useEffect(() => {
    const handleLanguageChange = (event) => {
      setSettings((current) => ({ ...current, language: event.detail?.language || 'en' }))
      setStorageStatus('settings.notSaved')
    }

    window.addEventListener('civitra-language-change', handleLanguageChange)
    return () => window.removeEventListener('civitra-language-change', handleLanguageChange)
  }, [])

  const activeNotificationCount = useMemo(() => countActiveNotifications(settings), [settings])
  const accessibilityOptions = useMemo(() => getAccessibilitySummary(settings, t), [settings, t])
  const interfaceOptions = useMemo(() => getInterfaceSummary(settings, t), [settings, t])

  const resetSettings = () => {
    const resetValue = { ...defaultSettings }
    resetValue.language = setActiveLanguage('en')
    setSettings(resetValue)
    saveSettings(resetValue)
    setStorageStatus('settings.resetStatus')
    setConfirmation(t('settings.resetMessage'))
  }

  const handleSave = () => {
    if (saveSettings(settings)) {
      setStorageStatus('settings.savedLocally')
      setConfirmation(t('settings.saveMessage'))
      return
    }

    setStorageStatus('settings.notSaved')
    setConfirmation(t('settings.unavailableStorage'))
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
          <p className="eyebrow">{t('settings.label')}</p>
          <h1>{t('settings.title')}</h1>
          <p>{t('settings.subtitle')}</p>
          <div className="settings-statuses">
            <span>{t('reportIssue.chipDemo')}</span>
            <span>{t('regions.allMangystau')}</span>
            <span>{t('settings.userRole')}</span>
            <span>{t('settings.interfacePreferences')}</span>
          </div>
        </div>
        <div className="settings-header__actions">
          <a className="button-link" href="/map-page.html">{t('common.backToMap')}</a>
          <a className="button button--secondary" href="/index.html#home">
            <ArrowLeft size={16} aria-hidden="true" /><span>{t('common.backToHome')}</span>
          </a>
        </div>
      </section>

      <section className="settings-workspace" aria-label="Civitra preference controls">
        <div className="settings-column">
          <SettingsPanel icon={UserRound} title={t('settings.demoProfile')} subtitle={t('settings.profileSubtitle')}>
            <div className="settings-fields">
              <SelectField
                label={t('settings.userRole')}
                value={settings.role}
                options={roleOptions}
                onChange={(value) => updateSetting('role', value)}
                getOptionLabel={(value) => getRoleLabel(value, t)}
              />
              <SelectField
                label={t('settings.defaultRegion')}
                value={settings.region}
                options={regionOptions}
                onChange={(value) => updateSetting('region', value)}
                getOptionLabel={(value) => getRegionLabel(value, t)}
              />
              <SelectField
                label={t('settings.languagePreference')}
                value={settings.language}
                options={languageOptions}
                onChange={(value) => updateSetting('language', value)}
                getOptionLabel={(value) => t(value === 'en' ? 'languages.english' : value === 'ru' ? 'languages.russian' : 'languages.kazakh')}
              />
            </div>
            <p className="settings-note">{t('settings.storedLocally')}</p>
          </SettingsPanel>

          <SettingsPanel icon={MonitorCog} title={t('settings.interfacePreferences')} subtitle={t('settings.interfaceSubtitle')}>
            <div className="settings-toggle-list">
              <ToggleRow
                label={t('settings.compactDashboardMode')}
                description={t('settings.compactDashboardText')}
                checked={settings.compactMode}
                onChange={(value) => updateSetting('compactMode', value)}
              />
              <ToggleRow
                label={t('settings.showTechnicalLabels')}
                description={t('settings.showTechnicalLabelsText')}
                checked={settings.showTechnicalLabels}
                onChange={(value) => updateSetting('showTechnicalLabels', value)}
              />
              <ToggleRow
                label={t('settings.showPriorityExplanations')}
                description={t('settings.showPriorityExplanationsText')}
                checked={settings.showPriorityExplanations}
                onChange={(value) => updateSetting('showPriorityExplanations', value)}
              />
            </div>
          </SettingsPanel>

          <SettingsPanel icon={Languages} title={t('settings.regionalPreferences')} subtitle={t('settings.regionalSubtitle')}>
            <div className="settings-region-preview">
              <div><span>{t('settings.operatingRegion')}</span><strong>{getRegionLabel(settings.region, t)}</strong></div>
              <div><span>{t('settings.interfaceLanguage')}</span><strong>{t(settings.language === 'en' ? 'languages.english' : settings.language === 'ru' ? 'languages.russian' : 'languages.kazakh')}</strong></div>
              <p>{t('settings.regionalNote')}</p>
            </div>
          </SettingsPanel>

          <SettingsPanel icon={SlidersHorizontal} title={t('settings.settingsPreview')} subtitle={t('settings.previewSubtitle')}>
            <div className="settings-preview">
              <p>
                <strong>{getRoleLabel(settings.role, t)}</strong>
                <span aria-hidden="true"> / </span>
                {getRegionLabel(settings.region, t)}
                <span aria-hidden="true"> / </span>
                {settings.defaultMapView}
              </p>
              <div className="settings-preview__chips">
                {settings.highRiskFirst && <span>{t('settings.highRiskPrioritised')}</span>}
                {settings.showTechnicalLabels && <span>{t('settings.technicalVisible')}</span>}
                {settings.repairStatusUpdates && <span>{t('settings.repairEnabled')}</span>}
                {settings.reduceMotion && <span>{t('settings.motionEnabled')}</span>}
                {!settings.highRiskFirst
                  && !settings.showTechnicalLabels
                  && !settings.repairStatusUpdates
                  && !settings.reduceMotion
                  && <span>{t('settings.standardView')}</span>}
              </div>
            </div>
          </SettingsPanel>
        </div>

        <div className="settings-column">
          <SettingsPanel icon={Map} title={t('settings.mapPreferences')} subtitle={t('settings.mapSubtitle')}>
            <div className="settings-toggle-list">
              <ToggleRow
                label={t('settings.showHighRiskFirst')}
                checked={settings.highRiskFirst}
                onChange={(value) => updateSetting('highRiskFirst', value)}
              />
              <ToggleRow
                label={t('settings.showResolvedReports')}
                checked={settings.showResolvedReports}
                onChange={(value) => updateSetting('showResolvedReports', value)}
              />
              <ToggleRow
                label={t('settings.highlightDepartmentZones')}
                checked={settings.highlightDepartmentZones}
                onChange={(value) => updateSetting('highlightDepartmentZones', value)}
              />
            </div>
            <div className="settings-map-view">
              <SelectField
                label={t('settings.defaultMapView')}
                value={settings.defaultMapView}
                options={mapViewOptions}
                onChange={(value) => updateSetting('defaultMapView', value)}
              />
            </div>
            <p className="settings-note">{t('settings.futureFiltering')}</p>
          </SettingsPanel>

          <SettingsPanel icon={Bell} title={t('settings.notificationPreferences')} subtitle={t('settings.notificationSubtitle')}>
            <div className="settings-toggle-list">
              <ToggleRow
                label={t('settings.repairStatusUpdates')}
                checked={settings.repairStatusUpdates}
                onChange={(value) => updateSetting('repairStatusUpdates', value)}
              />
              <ToggleRow
                label={t('settings.departmentRoutingUpdates')}
                checked={settings.departmentRoutingUpdates}
                onChange={(value) => updateSetting('departmentRoutingUpdates', value)}
              />
              <ToggleRow
                label={t('settings.highRiskAlerts')}
                checked={settings.highRiskAlerts}
                onChange={(value) => updateSetting('highRiskAlerts', value)}
              />
              <ToggleRow
                label={t('settings.weeklySummary')}
                checked={settings.weeklySummary}
                onChange={(value) => updateSetting('weeklySummary', value)}
              />
            </div>
            <p className="settings-note">{t('settings.demoNotice')}</p>
          </SettingsPanel>

          <SettingsPanel icon={Accessibility} title={t('settings.accessibility')} subtitle={t('settings.accessibilitySubtitle')}>
            <div className="settings-toggle-list">
              <ToggleRow
                label={t('settings.reduceMotion')}
                checked={settings.reduceMotion}
                onChange={(value) => updateSetting('reduceMotion', value)}
              />
              <ToggleRow
                label={t('settings.largerText')}
                checked={settings.largerText}
                onChange={(value) => updateSetting('largerText', value)}
              />
              <ToggleRow
                label={t('settings.highContrast')}
                checked={settings.highContrast}
                onChange={(value) => updateSetting('highContrast', value)}
              />
            </div>
          </SettingsPanel>

          <article className="settings-summary">
            <div className="settings-summary__head">
              <div>
                <p>{t('settings.currentSummary')}</p>
                <span>{t('settings.sessionConfig')}</span>
              </div>
              <Settings size={18} aria-hidden="true" />
            </div>
            <dl>
              <div><dt>{t('signup.role')}</dt><dd>{getRoleLabel(settings.role, t)}</dd></div>
              <div><dt>{t('signup.region')}</dt><dd>{getRegionLabel(settings.region, t)}</dd></div>
              <div><dt>{t('settings.interfaceLanguage')}</dt><dd>{t(settings.language === 'en' ? 'languages.english' : settings.language === 'ru' ? 'languages.russian' : 'languages.kazakh')}</dd></div>
              <div><dt>{t('settings.defaultMapView')}</dt><dd>{settings.defaultMapView}</dd></div>
              <div><dt>{t('settings.activeNotifications')}</dt><dd>{activeNotificationCount} / 4</dd></div>
              <div><dt>{t('settings.accessibility')}</dt><dd>{accessibilityOptions}</dd></div>
              <div><dt>{t('settings.interfaceOptions')}</dt><dd>{interfaceOptions}</dd></div>
            </dl>
            <p className="settings-storage-status">
              <Check size={13} aria-hidden="true" />{t(storageStatus)}
            </p>
          </article>
        </div>
      </section>

      <section className="settings-actions">
        <div>
          <p className="eyebrow">{t('settings.demoConfiguration')}</p>
          <h2>{t('settings.applySession')}</h2>
          <span className={`settings-save-message${confirmation ? ' is-visible' : ''}`} aria-live="polite">
            {confirmation}
          </span>
        </div>
        <div>
          <button className="button button--secondary" type="button" onClick={resetSettings}>
            <RotateCcw size={16} aria-hidden="true" /><span>{t('common.resetToDefaults')}</span>
          </button>
          <button className="button button--primary" type="button" onClick={handleSave}>
            <Save size={16} aria-hidden="true" /><span>{t('common.saveDemoPreferences')}</span>
          </button>
        </div>
      </section>
    </main>
  )
}
