import React, { useState } from 'react'
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Gauge,
  LockKeyhole,
  MapPinned,
  Route,
  ShieldCheck,
} from 'lucide-react'
import { googleDemo, loginDemo } from '../api/civitraApi'
import { getStoredUser, redirectByRole, saveStoredUser } from '../auth/demoSession'
import { getAuthTypeLabel, getRegionLabel, getRoleLabel } from '../i18n/language'
import { useLanguage } from '../i18n/useLanguage'

const roleOptions = ['Citizen', 'Moderator', 'City Engineer', 'Department Admin']

const benefits = [
  {
    icon: Route,
    titleKey: 'auth.benefitReports',
    descriptionKey: 'auth.benefitReportsText',
  },
  {
    icon: MapPinned,
    titleKey: 'auth.benefitTools',
    descriptionKey: 'auth.benefitToolsText',
  },
  {
    icon: Gauge,
    titleKey: 'auth.benefitScores',
    descriptionKey: 'auth.benefitScoresText',
  },
]

export default function LoginPage() {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState(() => getStoredUser()?.role || 'Citizen')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [demoAuth, setDemoAuth] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const showDemoMessage = (text, authData = null) => {
    setError('')
    setMessage(text)
    setDemoAuth(authData)
    if (authData) {
      saveStoredUser(authData.user)
    }
  }

  const handleLogin = async (event) => {
    event.preventDefault()

    if (!email.trim()) {
      setMessage('')
      setDemoAuth(null)
      setError(t('validation.emailRequired'))
      return
    }

    if (!password.trim()) {
      setMessage('')
      setDemoAuth(null)
      setError(t('validation.passwordRequired'))
      return
    }

    setIsSubmitting(true)
    showDemoMessage(t('auth.loginPending'))

    try {
      const data = await loginDemo({ email: email.trim(), password, role })
      showDemoMessage(data.message || t('auth.loginSuccess'), data)
      redirectByRole(data.user)
    } catch {
      const savedUser = getStoredUser()
      const fallbackAuth = {
        token: 'frontend-demo-token',
        user: {
          name: savedUser?.name || savedUser?.fullName || 'Demo Civitra User',
          email: email.trim(),
          role: savedUser?.role || role || 'Citizen',
          region: savedUser?.region || 'All Mangystau Region',
          authType: 'frontend-demo',
        },
      }
      showDemoMessage(t('auth.backendPreview'), fallbackAuth)
      redirectByRole(fallbackAuth.user)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDemoUser = () => {
    const demoAuthData = {
      token: 'frontend-demo-token',
      user: {
        name: 'Demo Civitra User',
        email: 'demo@civitra.kz',
        role,
        region: 'All Mangystau Region',
        authType: 'frontend-demo',
      },
    }
    showDemoMessage(t('auth.demoUserSuccess'), demoAuthData)
    redirectByRole(demoAuthData.user)
  }

  const handleGoogleDemo = async () => {
    setIsSubmitting(true)
    showDemoMessage(t('auth.googlePending'))

    try {
      const data = await googleDemo({
        email: 'google-demo@civitra.kz',
        name: 'Google Demo User',
        role,
        region: 'All Mangystau Region',
      })
      showDemoMessage(t('auth.googleDemoLogin'), data)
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
      showDemoMessage(t('auth.googleLocal'), fallbackAuth)
      redirectByRole(fallbackAuth.user)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleForgotPassword = (event) => {
    event.preventDefault()
    showDemoMessage(t('auth.passwordRecoveryDemo'))
  }

  const clearFeedback = () => {
    setError('')
    setMessage('')
    setDemoAuth(null)
  }

  return (
    <main className="login-page">
      <section className="login-layout">
        <div className="login-form-column">
          <a className="login-back-link" href="/index.html#home">
            <ArrowLeft size={15} aria-hidden="true" /><span>{t('common.backToHome')}</span>
          </a>

          <article className="login-card">
            <div className="login-card__heading">
              <div className="login-access-mark"><LockKeyhole size={19} aria-hidden="true" /></div>
              <p className="eyebrow">{t('auth.loginLabel')}</p>
              <h1>{t('auth.loginTitle')}</h1>
              <p>{t('auth.loginSubtitle')}</p>
            </div>

            <form className="login-form" onSubmit={handleLogin} noValidate>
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
                    placeholder={t('auth.passwordPlaceholder')}
                    autoComplete="current-password"
                    aria-invalid={Boolean(error && !password.trim())}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      clearFeedback()
                    }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    title={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword
                      ? <EyeOff size={16} aria-hidden="true" />
                      : <Eye size={16} aria-hidden="true" />}
                  </button>
                </div>
              </label>

              <label className="login-field">
                <span>{t('signup.role')}</span>
                <select value={role} onChange={(event) => setRole(event.target.value)}>
                  {roleOptions.map((option) => <option value={option} key={option}>{getRoleLabel(option, t)}</option>)}
                </select>
              </label>

              <div className="login-form__options">
                <label className="login-checkbox">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                  />
                  <i aria-hidden="true"></i>
                  <span>{t('auth.rememberMe')}</span>
                </label>
                <a href="#password-recovery" onClick={handleForgotPassword}>{t('auth.forgotPassword')}</a>
              </div>

              <div className="login-feedback" aria-live="polite">
                {error && <p className="login-feedback--error">{error}</p>}
                {message && <p className="login-feedback--success">{message}</p>}
              </div>

              <button className="button button--primary login-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? t('auth.signingIn') : t('auth.signIn')}
              </button>
              <button className="button button--secondary login-demo-button" type="button" onClick={handleDemoUser} disabled={isSubmitting}>
                {t('auth.continueDemoUser')}
              </button>

              <div className="login-divider"><span>{t('auth.or')}</span></div>

              <button className="login-google-button" type="button" onClick={handleGoogleDemo} disabled={isSubmitting}>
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
              <span>{t('auth.newToCivitra')}</span>
              <a href="/sign-up.html">{t('auth.createAccount')}</a>
            </div>

            <p className="login-security-notice">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>{t('auth.frontendDemoNotice')}</span>
            </p>
          </article>
        </div>

        <aside className="login-context-panel">
          <div className="login-context-panel__heading">
            <p className="eyebrow">{t('auth.capabilitiesLabel')}</p>
            <h2>{t('auth.whySignIn')}</h2>
            <p>{t('auth.whySignInText')}</p>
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
              <ShieldCheck size={18} aria-hidden="true" />
              <span>
                <strong>{t('auth.demoAccess')}</strong>
                <small>{t('auth.platformStatus')}</small>
              </span>
            </div>
            <ul>
              <li>{t('auth.statusFrontend')}</li>
              <li>{t('auth.statusRegion')}</li>
              <li>{t('auth.statusPlatform')}</li>
              <li>{t('auth.statusNoAccount')}</li>
            </ul>
          </article>
        </aside>
      </section>
    </main>
  )
}
