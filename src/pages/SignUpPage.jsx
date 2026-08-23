import React, { useState } from 'react'
import {
  ArrowLeft,
  ClipboardCheck,
  Eye,
  EyeOff,
  MapPinned,
  Route,
  Settings2,
  ShieldCheck,
  UserRoundPlus,
  Wrench,
} from 'lucide-react'
import { googleDemo, signupDemo } from '../api/civitraApi'

const roleOptions = ['Citizen', 'City Engineer', 'Department Admin']
const regionOptions = ['Aktau', 'Munaily', 'Zhanaozen', 'Shetpe', 'Bautino', 'All Mangystau Region']

const benefits = [
  {
    icon: ClipboardCheck,
    title: 'Submit reports faster',
    description: 'Save basic preferences and create infrastructure reports more efficiently.',
  },
  {
    icon: Wrench,
    title: 'Track repair progress',
    description: 'Follow reported issues from submission to engineering review and resolution.',
  },
  {
    icon: Settings2,
    title: 'Personalise regional view',
    description: 'Set a default city or Mangystau Region view for future map and dashboard tools.',
  },
  {
    icon: Route,
    title: 'Support civic maintenance',
    description: 'Help city teams identify repeated infrastructure problems and priority repair zones.',
  },
]

function validateSignUpForm({ fullName, email, password, confirmPassword, agreeTerms }) {
  if (!fullName.trim()) return 'Enter your full name to continue.'
  if (!email.trim()) return 'Enter your email address to continue.'
  if (!password.trim()) return 'Create a password to continue.'
  if (!confirmPassword.trim()) return 'Confirm your password to continue.'
  if (password !== confirmPassword) return 'Password and confirmation must match.'
  if (!agreeTerms) return 'Accept the Civitra demo terms to continue.'
  return ''
}

export default function SignUpPage() {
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
      window.localStorage.setItem('civitraDemoUser', JSON.stringify(authData.user))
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
    })

    if (validationError) {
      setMessage('')
      setDemoAuth(null)
      setError(validationError)
      return
    }

    setIsSubmitting(true)
    showDemoAuth('Creating Civitra demo account...')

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
      showDemoAuth(data.message || 'Demo account created successfully.', data)
    } catch {
      showDemoAuth('Backend unavailable. Demo account preview is shown locally.', {
        token: 'frontend-signup-demo-token',
        user: {
          name: fullName.trim(),
          email: email.trim(),
          role,
          region,
          authType: 'signup-frontend-demo',
        },
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleGoogleDemo = async () => {
    setIsSubmitting(true)
    showDemoAuth('Signing in with Google demo backend...')

    try {
      const data = await googleDemo({
        email: 'google-demo@civitra.kz',
        name: 'Google Demo User',
        role: 'Citizen',
        region: 'All Mangystau Region',
      })
      showDemoAuth('Google demo sign-in successful.', data)
    } catch {
      showDemoAuth('Google sign-up is a frontend demo in this version.', {
        token: 'frontend-google-demo-token',
        user: {
          name: 'Google Demo User',
          email: 'google-demo@civitra.kz',
          role: 'Citizen',
          region: 'All Mangystau Region',
          authType: 'google-frontend-demo',
        },
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="login-page signup-page">
      <section className="login-layout signup-layout">
        <div className="login-form-column">
          <a className="login-back-link" href="/index.html#home">
            <ArrowLeft size={15} aria-hidden="true" />Back to Home
          </a>

          <article className="login-card signup-card">
            <div className="login-card__heading">
              <div className="login-access-mark"><UserRoundPlus size={19} aria-hidden="true" /></div>
              <p className="eyebrow">[ CIVITRA ACCOUNT ]</p>
              <h1>Create your Civitra account.</h1>
              <p>Join the civic infrastructure platform to report road issues, track repair progress, and access Mangystau Region infrastructure tools.</p>
            </div>

            <form className="login-form signup-form" onSubmit={handleSignUp} noValidate>
              <label className="login-field">
                <span>Full name</span>
                <input
                  type="text"
                  value={fullName}
                  placeholder="Enter your full name"
                  autoComplete="name"
                  aria-invalid={error === 'Enter your full name to continue.'}
                  onChange={(event) => {
                    setFullName(event.target.value)
                    clearFeedback()
                  }}
                />
              </label>

              <label className="login-field">
                <span>Email address</span>
                <input
                  type="email"
                  value={email}
                  placeholder="name@example.com"
                  autoComplete="email"
                  aria-invalid={error === 'Enter your email address to continue.'}
                  onChange={(event) => {
                    setEmail(event.target.value)
                    clearFeedback()
                  }}
                />
              </label>

              <label className="login-field">
                <span>Password</span>
                <div className="login-password-field">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    placeholder="Create a password"
                    autoComplete="new-password"
                    aria-invalid={error === 'Create a password to continue.' || error === 'Password and confirmation must match.'}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      clearFeedback()
                    }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                    title={showPassword ? 'Hide passwords' : 'Show passwords'}
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword
                      ? <EyeOff size={16} aria-hidden="true" />
                      : <Eye size={16} aria-hidden="true" />}
                  </button>
                </div>
              </label>

              <label className="login-field">
                <span>Confirm password</span>
                <div className="login-password-field">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    placeholder="Confirm your password"
                    autoComplete="new-password"
                    aria-invalid={error === 'Confirm your password to continue.' || error === 'Password and confirmation must match.'}
                    onChange={(event) => {
                      setConfirmPassword(event.target.value)
                      clearFeedback()
                    }}
                  />
                </div>
              </label>

              <label className="login-field">
                <span>Role</span>
                <select value={role} onChange={(event) => setRole(event.target.value)}>
                  {roleOptions.map((option) => <option value={option} key={option}>{option}</option>)}
                </select>
              </label>

              <label className="login-field">
                <span>Default region</span>
                <select value={region} onChange={(event) => setRegion(event.target.value)}>
                  {regionOptions.map((option) => <option value={option} key={option}>{option}</option>)}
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
                <span>I agree to the Civitra demo terms and understand this is a frontend-only preview.</span>
              </label>

              <div className="login-feedback signup-feedback" aria-live="polite">
                {error && <p className="login-feedback--error">{error}</p>}
                {message && <p className="login-feedback--success">{message}</p>}
              </div>

              <button className="button button--primary login-submit signup-submit" type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Creating account...' : 'Create demo account'}
              </button>

              <div className="login-divider signup-divider"><span>or</span></div>

              <button className="login-google-button signup-google-button" type="button" onClick={handleGoogleDemo} disabled={isSubmitting}>
                <span aria-hidden="true">G</span>
                Continue with Google
              </button>
              {demoAuth && (
                <div className="auth-demo-panel">
                  <div><span>User name</span><strong>{demoAuth.user.name}</strong></div>
                  <div><span>Email</span><strong>{demoAuth.user.email}</strong></div>
                  <div><span>Role</span><strong>{demoAuth.user.role}</strong></div>
                  <div><span>Region</span><strong>{demoAuth.user.region}</strong></div>
                  <div><span>Auth type</span><strong>{demoAuth.user.authType}</strong></div>
                  <div><span>Demo access token</span><strong>{demoAuth.token}</strong></div>
                  <p>This is frontend demo access only. No real authentication session was created.</p>
                </div>
              )}
            </form>

            <div className="login-create-account">
              <span>Already have an account?</span>
              <a href="/login.html">Sign in</a>
            </div>

            <p className="login-security-notice">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>This is a frontend demo. No account is created, no password is stored, and no external sign-in provider is connected.</span>
            </p>
          </article>
        </div>

        <aside className="login-context-panel">
          <div className="login-context-panel__heading">
            <p className="eyebrow">[ CIVITRA ACCOUNT ACCESS ]</p>
            <h2>Create access for Civitra tools</h2>
            <p>Prepare a demo profile for citizen reporting, regional infrastructure monitoring, and data-driven maintenance workflows.</p>
          </div>

          <div className="login-benefits">
            {benefits.map(({ icon: Icon, title, description }, index) => (
              <article key={title}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <Icon size={18} aria-hidden="true" />
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>

          <article className="login-platform-status">
            <div>
              <MapPinned size={18} aria-hidden="true" />
              <span>
                <strong>Civitra Demo Account</strong>
                <small>Platform status</small>
              </span>
            </div>
            <ul>
              <li>Frontend-only account creation</li>
              <li>No real account stored</li>
              <li>Mangystau Region demo</li>
              <li>Civic infrastructure platform</li>
            </ul>
          </article>
        </aside>
      </section>
    </main>
  )
}
