import { translations } from './translations'
import './translationOverrides'

export const languageStorageKey = 'civitraLanguage'

export const languageOptions = [
  { code: 'en', label: 'English', settingsLabel: 'English', shortLabel: 'EN', flag: '\uD83C\uDDEC\uD83C\uDDE7' },
  { code: 'ru', label: '\u0420\u0443\u0441\u0441\u043A\u0438\u0439', settingsLabel: 'Russian', shortLabel: 'RU', flag: '\uD83C\uDDF7\uD83C\uDDFA' },
  { code: 'kk', label: '\u049A\u0430\u0437\u0430\u049B\u0448\u0430', settingsLabel: 'Kazakh', shortLabel: 'KZ', flag: '\uD83C\uDDF0\uD83C\uDDFF' },
]

export function createLanguageOptions() {
  return languageOptions
}

export function getInitialLanguage() {
  try {
    const storedLanguage = window.localStorage.getItem(languageStorageKey)
    return languageOptions.some((option) => option.code === storedLanguage) ? storedLanguage : 'en'
  } catch {
    return 'en'
  }
}

export function saveLanguage(languageCode) {
  const safeLanguage = languageOptions.some((option) => option.code === languageCode) ? languageCode : 'en'

  try {
    window.localStorage.setItem(languageStorageKey, safeLanguage)
  } catch {
    return safeLanguage
  }

  return safeLanguage
}

export function getTranslation(languageCode, key) {
  if (Object.prototype.hasOwnProperty.call(translations[languageCode] || {}, key)) {
    return translations[languageCode][key]
  }

  if (Object.prototype.hasOwnProperty.call(translations.en, key)) {
    return translations.en[key]
  }

  return key
}

export function createTranslator(languageCode) {
  return (key) => getTranslation(languageCode, key)
}

export function getLanguageLabel(languageCode, t) {
  if (typeof t === 'function') {
    if (languageCode === 'ru') return t('languages.russian')
    if (languageCode === 'kk') return t('languages.kazakh')
    return t('languages.english')
  }

  return languageOptions.find((option) => option.code === languageCode)?.settingsLabel || 'English'
}

export function getLanguageCodeFromLabel(label) {
  const normalizedLabel = String(label || '').toLowerCase()

  if (normalizedLabel === 'russian' || normalizedLabel === '\u0440\u0443\u0441\u0441\u043A\u0438\u0439') return 'ru'
  if (normalizedLabel === 'kazakh' || normalizedLabel === '\u049B\u0430\u0437\u0430\u049B\u0448\u0430') return 'kk'
  return 'en'
}

export function applyDocumentTranslations(languageCode = getInitialLanguage()) {
  document.documentElement.setAttribute('lang', languageCode)

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = getTranslation(languageCode, element.dataset.i18n)
  })
}

export function setActiveLanguage(languageCode) {
  const safeLanguage = saveLanguage(languageCode)
  applyDocumentTranslations(safeLanguage)
  window.dispatchEvent(new CustomEvent('civitra-language-change', { detail: { language: safeLanguage } }))
  return safeLanguage
}

const categoryKeys = {
  Pothole: 'categories.pothole',
  Flooding: 'categories.flooding',
  'Broken traffic light': 'categories.brokenTrafficLight',
  'Damaged road sign': 'categories.damagedRoadSign',
  'Poor road marking': 'categories.poorRoadMarking',
  'Dangerous junction': 'categories.dangerousJunction',
  'Other infrastructure issue': 'categories.otherInfrastructureIssue',
}

const severityKeys = {
  'Low Risk': 'severity.lowRisk',
  'Medium Risk': 'severity.mediumRisk',
  'High Risk': 'severity.highRisk',
}

const urgencyKeys = {
  Low: 'urgency.low',
  Medium: 'urgency.medium',
  High: 'urgency.high',
}

const statusKeys = {
  Reported: 'status.reported',
  'Engineering Review': 'status.engineeringReview',
  'In Progress': 'status.inProgress',
  Resolved: 'status.resolved',
}

const departmentKeys = {
  'Road Maintenance': 'departments.roadMaintenance',
  'Drainage / Utilities': 'departments.drainageUtilities',
  'Traffic Management': 'departments.trafficManagement',
  'Transport Authority': 'departments.transportAuthority',
  'Road Safety Team': 'departments.roadSafetyTeam',
}

const regionKeys = {
  Aktau: 'regions.aktau',
  Munaily: 'regions.munaily',
  Zhanaozen: 'regions.zhanaozen',
  Shetpe: 'regions.shetpe',
  Bautino: 'regions.bautino',
  'All Mangystau Region': 'regions.allMangystau',
}

const roleKeys = {
  Citizen: 'roles.citizen',
  Moderator: 'roles.moderator',
  'City Engineer': 'roles.cityEngineer',
  'Department Admin': 'roles.departmentAdmin',
}

const authTypeKeys = {
  'email-demo': 'auth.typeEmailDemo',
  'signup-demo': 'auth.typeSignupDemo',
  'google-demo': 'auth.typeGoogleDemo',
  'frontend-demo': 'auth.typeFrontendDemo',
  'signup-frontend-demo': 'auth.typeSignupFrontendDemo',
  'google-frontend-demo': 'auth.typeGoogleFrontendDemo',
}

function getDisplayLabel(value, keyMap, t) {
  const key = keyMap[value]
  return key ? t(key) : value
}

export function getCategoryLabel(value, t) {
  return getDisplayLabel(value, categoryKeys, t)
}

export function getSeverityLabel(value, t) {
  return getDisplayLabel(value, severityKeys, t)
}

export function getUrgencyLabel(value, t) {
  return getDisplayLabel(value, urgencyKeys, t)
}

export function getStatusLabel(value, t) {
  return getDisplayLabel(value, statusKeys, t)
}

export function getDepartmentLabel(value, t) {
  return getDisplayLabel(value, departmentKeys, t)
}

export function getRegionLabel(value, t) {
  return getDisplayLabel(value, regionKeys, t)
}

export function getRoleLabel(value, t) {
  return getDisplayLabel(value, roleKeys, t)
}

export function getAuthTypeLabel(value, t) {
  return getDisplayLabel(value, authTypeKeys, t)
}
