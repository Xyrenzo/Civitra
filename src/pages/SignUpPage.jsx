import React, { useState } from 'react'
import {
  ArrowLeft,
  ClipboardCheck,
  Eye,
  EyeOff,
  MapPinned,
  Settings2,
  ShieldCheck,
  UserRoundPlus,
  Wrench,
} from 'lucide-react'
import { googleDemo, signupDemo } from '../api/civitraApi'
import { redirectByRole, saveStoredUser } from '../auth/demoSession'
import { getAuthTypeLabel, getRegionLabel, getRoleLabel } from '../i18n/language'
import { useLanguage } from '../i18n/useLanguage'

const roleOptions = ['Citizen', 'Moderator', 'City Engineer', 'Department Admin']
const regionOptions = ['Aktau', 'Munaily', 'Zhanaozen', 'Shetpe', 'Bautino', 'All Mangystau Region']

const benefits = [
  {
    icon: ClipboardCheck,
    titleKey: 'signup.benefitSubmit',
    descriptionKey: 'signup.benefitSubmitText',
  },
  {
    icon: Settings2,
    titleKey: 'signup.benefitRegional',
    descriptionKey: 'signup.benefitRegionalText',
  },
  {
    icon: Wrench,
    titleKey: 'signup.benefitMaintenance',
    descriptionKey: 'signup.benefitMaintenanceText',
  },
]

function validateSignUpForm({ fullName, email, password, confirmPassword, agreeTerms }, t) {
  if (!fullName.trim()) return t('validation.fullNameRequired')
  if (!email.trim()) return t('validation.emailRequired')
  if (!password.trim()) return t('validation.passwordRequired')
  if (!confirmPassword.trim()) return t('validation.confirmPasswordRequired')
  if (password !== confirmPassword) return t('validation.passwordsDoNotMatch')
  if (!agreeTerms) return t('validation.termsRequired')
  return ''
}

export default function SignUpPage() {
  const { t } = useLanguage()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState('Citizen')
  const [region, setRegion] = useState('All Mangystau Region')
  const [agreeTerms, setAgreeTerms] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [demoAuth, setDemoAuth] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const clearFeedback = () => {
    setMessage('')
    setError('')
    setDemoAuth(null)
  }

  const showDemoAuth = (text, authData = null) => {
    setError('')
    setMessage(text)
    setDemoAuth(authData)
    if (authData) {
      saveStoredUser(authData.user)
    }
  }

  const handleSignUp = async (event) => {
    event.preventDefault()
    const validationError = validateSignUpForm({
      fullName,
      email,
      password,
      confirmPassword,
      agreeTerms,
    }, t)

    if (validationError) {
      setMessage('')
      setDemoAuth(null)
      setError(validationError)
      return
    }

    setIsSubmitting(true)
    showDemoAuth(t('signup.pending'))

    try {
      const data = await signupDemo({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        confirmPassword,
        role,
        region,
        agreeTerms,
      })
      showDemoAuth(data.message || t('signup.signupSuccess'), data)
      redirectByRole(data.user)
    } catch {
      const fallbackAuth = {
        token: 'frontend-signup-demo-token',
        user: {
          name: fullName.trim(),
          email: email.trim(),
          role,
          region,
          authType: 'signup-frontend-demo',
        },
      }
      showDemoAuth(t('signup.backendPreview'), fallbackAuth)
      redirectByRole(fallbackAuth.user)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogleDemo = async () => {
    setIsSubmitting(true)
    showDemoAuth(t('auth.googlePending'))

    try {
      const data = await googleDemo({
        email: 'google-demo@civitra.kz',
        name: 'Google Demo User',
        role,
        region: 'All Mangystau Region',
      })
      showDemoAuth(t('signup.googleDemoSignup'), data)
      redirectByRole(data.user)
    } catch {
      const fallbackAuth = {
        token: 'frontend-google-demo-token',
        user: {
          name: 'Google Demo User',
          email: 'google-demo@civitra.kz',
          role,
          region: 'All Mangystau Region',
          authType: 'google-frontend-demo',
        },
      }
      showDemoAuth(t('signup.googleLocal'), fallbackAuth)
      redirectByRole(fallbackAuth.user)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page signup-page">
      <section className="login-layout signup-layout">
        <div className="login-form-column">
          <a className="login-back-link" href="/index.html#home">
            <ArrowLeft size={15} aria-hidden="true" /><span>{t('common.backToHome')}</span>
          </a>

          <article className="login-card signup-card">
            <div className="login-card__heading">
              <div className="login-access-mark"><UserRoundPlus size={19} aria-hidden="true" /></div>
              <p className="eyebrow">{t('signup.label')}</p>
              <h1>{t('signup.title')}</h1>
              <p>{t('signup.subtitle')}</p>
            </div>

            <form className="login-form signup-form" onSubmit={handleSignUp} noValidate>
              <label className="login-field">
                <span>{t('signup.fullName')}</span>
                <input
                  type="text"
                  value={fullName}
                  placeholder={t('signup.fullNamePlaceholder')}
                  autoComplete="name"
                  aria-invalid={Boolean(error && !fullName.trim())}
                  onChange={(event) => {
                    setFullName(event.target.value)
                    clearFeedback()
                  }}
                />
              </label>

              <label className="login-field">
                <span>{t('auth.email')}</span>
                <input
                  type="email"
                  value={email}
                  placeholder={t('auth.emailPlaceholder')}
                  autoComplete="email"
                  aria-invalid={Boolean(error && !email.trim())}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    clearFeedback()
                  }}
                />
              </label>

              <label className="login-field">
                <span>{t('auth.password')}</span>
                <div className="login-password-field">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    placeholder={t('signup.passwordPlaceholder')}
                    autoComplete="new-password"
                    aria-invalid={Boolean(error && (!password.trim() || password !== confirmPassword))}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      clearFeedback()
                    }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? t('signup.hidePasswords') : t('signup.showPasswords')}
                    title={showPassword ? t('signup.hidePasswords') : t('signup.showPasswords')}
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword
                      ? <EyeOff size={16} aria-hidden="true" />
                      : <Eye size={16} aria-hidden="true" />}
                  </button>
                </div>
              </label>

              <label className="login-field">
                <span>{t('signup.confirmPassword')}</span>
                <div className="login-password-field">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    placeholder={t('signup.confirmPasswordPlaceholder')}
                    autoComplete="new-password"
                    aria-invalid={Boolean(error && (!confirmPassword.trim() || password !== confirmPassword))}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value)
                      clearFeedback()
                    }}
                  />
                </div>
              </label>

              <label className="login-field">
                <span>{t('signup.role')}</span>
                <select value={role} onChange={(event) => setRole(event.target.value)}>
                  {roleOptions.map((option) => <option value={option} key={option}>{getRoleLabel(option, t)}</option>)}
                </select>
              </label>

              <label className="login-field">
                <span>{t('signup.region')}</span>
                <select value={region} onChange={(event) => setRegion(event.target.value)}>
                  {regionOptions.map((option) => <option value={option} key={option}>{getRegionLabel(option, t)}</option>)}
                </select>
              </label>

              <label className="login-checkbox signup-terms">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(event) => {
                    setAgreeTerms(event.target.checked)
                    clearFeedback()
                  }}
                />
                <i aria-hidden="true"></i>
                <span>{t('signup.terms')}</span>
              </label>

              <div className="login-feedback signup-feedback" aria-live="polite">
                {error && <p className="login-feedback--error">{error}</p>}
                {message && <p className="login-feedback--success">{message}</p>}
              </div>

              <button className="button button--primary login-submit signup-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? t('signup.creatingAccount') : t('signup.createDemoAccount')}
              </button>

              <div className="login-divider signup-divider"><span>{t('auth.or')}</span></div>

              <button className="login-google-button signup-google-button" type="button" onClick={handleGoogleDemo} disabled={isSubmitting}>
                <span aria-hidden="true">G</span>
                {t('auth.continueGoogle')}
              </button>
              {demoAuth && (
                <div className="auth-demo-panel">
                  <div><span>{t('auth.userName')}</span><strong>{demoAuth.user.name}</strong></div>
                  <div><span>{t('auth.email')}</span><strong>{demoAuth.user.email}</strong></div>
                  <div><span>{t('signup.role')}</span><strong>{getRoleLabel(demoAuth.user.role, t)}</strong></div>
                  <div><span>{t('signup.region')}</span><strong>{getRegionLabel(demoAuth.user.region, t)}</strong></div>
                  <div><span>{t('auth.authType')}</span><strong>{getAuthTypeLabel(demoAuth.user.authType, t)}</strong></div>
                  <div><span>{t('auth.demoToken')}</span><strong>{demoAuth.token}</strong></div>
                  <p>{t('auth.demoPanelNote')}</p>
                </div>
              )}
            </form>

            <div className="login-create-account">
              <span>{t('signup.alreadyHaveAccount')}</span>
              <a href="/login.html">{t('auth.signIn')}</a>
            </div>

            <p className="login-security-notice">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>{t('signup.frontendDemoNotice')}</span>
            </p>
          </article>
        </div>

        <aside className="login-context-panel">
          <div className="login-context-panel__heading">
            <p className="eyebrow">{t('signup.benefitsLabel')}</p>
            <h2>{t('signup.benefitsTitle')}</h2>
            <p>{t('signup.benefitsText')}</p>
          </div>

          <div className="login-benefits">
            {benefits.map(({ icon: Icon, titleKey, descriptionKey }, index) => (
              <article key={titleKey}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <Icon size={18} aria-hidden="true" />
                <div>
                  <h3>{t(titleKey)}</h3>
                  <p>{t(descriptionKey)}</p>
                </div>
              </article>
            ))}
          </div>

          <article className="login-platform-status">
            <div>
              <MapPinned size={18} aria-hidden="true" />
              <span>
                <strong>{t('signup.demoAccount')}</strong>
                <small>{t('auth.platformStatus')}</small>
              </span>
            </div>
            <ul>
              <li>{t('signup.statusFrontend')}</li>
              <li>{t('signup.statusNoStored')}</li>
              <li>{t('auth.statusRegion')}</li>
              <li>{t('auth.statusPlatform')}</li>
            </ul>
          </article>
        </aside>
      </section>
    </main>
  )
}
