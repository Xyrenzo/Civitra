import React, { useState } from 'react'
import {
  ArrowLeft,
  Building2,
  Eye,
  EyeOff,
  Gauge,
  LockKeyhole,
  MapPinned,
  Route,
  ShieldCheck,
} from 'lucide-react'

const benefits = [
  {
    icon: Route,
    title: 'Track submitted reports',
    description: 'View your reported infrastructure issues and follow their repair status.',
  },
  {
    icon: Building2,
    title: 'Review department routing',
    description: 'See which city department is responsible for each issue.',
  },
  {
    icon: Gauge,
    title: 'Monitor priority scores',
    description: 'Understand how Civitra estimates engineering urgency.',
  },
  {
    icon: MapPinned,
    title: 'Access regional tools',
    description: 'Use map, heatmap, and report details features for Mangystau infrastructure analysis.',
  },
]

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const showDemoMessage = (text) => {
    setError('')
    setMessage(text)
  }

  const handleLogin = (event) => {
    event.preventDefault()

    if (!email.trim()) {
      setMessage('')
      setError('Enter your email address to continue.')
      return
    }

    if (!password.trim()) {
      setMessage('')
      setError('Enter your password to continue.')
      return
    }

    showDemoMessage('Demo sign-in successful. No real authentication is performed.')
  }

  const handleDemoUser = () => {
    showDemoMessage('Demo user session opened for preview purposes.')
  }

  const handleGoogleDemo = () => {
    showDemoMessage('Google sign-in is a frontend demo in this version.')
  }

  const handleForgotPassword = (event) => {
    event.preventDefault()
    showDemoMessage('Password recovery is a frontend demo in this version.')
  }

  const clearFeedback = () => {
    setError('')
    setMessage('')
  }

  return (
    <main className="login-page">
      <section className="login-layout">
        <div className="login-form-column">
          <a className="login-back-link" href="/index.html#home">
            <ArrowLeft size={15} aria-hidden="true" />Back to Home
          </a>

          <article className="login-card">
            <div className="login-card__heading">
              <div className="login-access-mark"><LockKeyhole size={19} aria-hidden="true" /></div>
              <p className="eyebrow">[ CIVITRA ACCESS ]</p>
              <h1>Sign in to Civitra.</h1>
              <p>Access your civic infrastructure dashboard, track submitted reports, and review repair progress across Aktau and the Mangystau Region.</p>
            </div>

            <form className="login-form" onSubmit={handleLogin} noValidate>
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
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    aria-invalid={error === 'Enter your password to continue.'}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      clearFeedback()
                    }}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((current) => !current)}
                  >
                    {showPassword
                      ? <EyeOff size={16} aria-hidden="true" />
                      : <Eye size={16} aria-hidden="true" />}
                  </button>
                </div>
              </label>

              <div className="login-form__options">
                <label className="login-checkbox">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(event) => setRememberMe(event.target.checked)}
                  />
                  <i aria-hidden="true"></i>
                  <span>Remember me</span>
                </label>
                <a href="#password-recovery" onClick={handleForgotPassword}>Forgot password?</a>
              </div>

              <div className="login-feedback" aria-live="polite">
                {error && <p className="login-feedback--error">{error}</p>}
                {message && <p className="login-feedback--success">{message}</p>}
              </div>

              <button className="button button--primary login-submit" type="submit">Sign in</button>
              <button className="button button--secondary login-demo-button" type="button" onClick={handleDemoUser}>
                Continue as demo user
              </button>

              <div className="login-divider"><span>or</span></div>

              <button className="login-google-button" type="button" onClick={handleGoogleDemo}>
                <span aria-hidden="true">G</span>
                Continue with Google
              </button>
            </form>

            <div className="login-create-account">
              <span>New to Civitra?</span>
              <a href="/sign-up.html">Create an account</a>
            </div>

            <p className="login-security-notice">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>This is a frontend demo. No passwords are stored, no real authentication is performed, and no external sign-in provider is connected.</span>
            </p>
          </article>
        </div>

        <aside className="login-context-panel">
          <div className="login-context-panel__heading">
            <p className="eyebrow">[ ACCOUNT CAPABILITIES ]</p>
            <h2>Why sign in?</h2>
            <p>A Civitra account connects citizen reports with the engineering workflow used to review and prioritise regional infrastructure issues.</p>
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
              <ShieldCheck size={18} aria-hidden="true" />
              <span>
                <strong>Civitra Demo Access</strong>
                <small>Platform status</small>
              </span>
            </div>
            <ul>
              <li>Frontend-only authentication</li>
              <li>Mangystau Region demo</li>
              <li>Civic infrastructure platform</li>
              <li>No real account created</li>
            </ul>
          </article>
        </aside>
      </section>
    </main>
  )
}
