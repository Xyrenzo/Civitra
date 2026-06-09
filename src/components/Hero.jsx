import { AlertTriangle, BarChart3, CheckCircle2, MapPin } from 'lucide-react'
import SmartCityScene from './SmartCityScene.jsx'

function Hero() {
  return (
    <section className="hero section-shell" id="home">
      <div className="hero-copy">
        <p className="eyebrow" data-hero>[ CIVIC INFRASTRUCTURE OS ]</p>
        <h1 data-hero>Civitra</h1>
        <p className="hero-subheading" data-hero>AI-powered infrastructure intelligence for safer, smarter cities</p>
        <p className="hero-description" data-hero>
          Civitra helps citizens report road infrastructure problems and helps city engineers prioritise repairs
          using AI classification, interactive maps, and heatmap analytics.
        </p>
        <div className="hero-actions" data-hero>
          <a className="btn btn-primary btn-large" href="#report">
            <MapPin size={18} />
            Report an Issue
          </a>
          <a className="btn btn-secondary btn-large" href="#heatmap">
            <BarChart3 size={18} />
            View Heatmap
          </a>
        </div>
        <div className="hero-trust" data-hero>
          <span><AlertTriangle size={15} /> potholes</span>
          <span><CheckCircle2 size={15} /> duplicate merging</span>
          <span><BarChart3 size={15} /> risk analytics</span>
        </div>
      </div>

      <div className="hero-visual" data-hero data-float>
        <div className="static-city-scene" aria-label="Smart city road network visual">
          <svg viewBox="0 0 620 520" role="img">
            <title>Abstract road infrastructure map with risk nodes</title>
            <defs>
              <radialGradient id="riskHot">
                <stop offset="0%" stopColor="#C0392B" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#C0392B" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="riskWarn">
                <stop offset="0%" stopColor="#F2994A" stopOpacity="0.36" />
                <stop offset="100%" stopColor="#F2994A" stopOpacity="0" />
              </radialGradient>
            </defs>
            <path className="city-grid-line" d="M72 86h470M72 176h470M72 268h470M72 362h470M116 52v426M236 52v426M356 52v426M482 52v426" />
            <path className="city-road-primary" d="M48 430C142 312 226 318 312 240s142-126 262-98" />
            <path className="city-road-secondary" d="M88 132c98 70 174 98 282 84 72-9 128 12 174 72" />
            <circle cx="382" cy="210" r="132" fill="url(#riskHot)" />
            <circle cx="208" cy="334" r="102" fill="url(#riskWarn)" />
            <g className="city-nodes">
              <circle cx="116" cy="176" r="7" />
              <circle cx="236" cy="268" r="7" />
              <circle cx="356" cy="176" r="9" />
              <circle cx="482" cy="362" r="7" />
              <circle cx="382" cy="210" r="10" />
            </g>
          </svg>
        </div>
        <SmartCityScene />
        <div className="dashboard-overlay">
          <div className="overlay-header">
            <span></span>
            <p>Aktau road scan</p>
            <strong>LIVE</strong>
          </div>
          <div className="overlay-stat">
            <small>High risk corridor</small>
            <strong>Microdistrict 14</strong>
          </div>
          <div className="overlay-bars">
            <i style={{ height: '52%' }}></i>
            <i style={{ height: '76%' }}></i>
            <i style={{ height: '44%' }}></i>
            <i style={{ height: '88%' }}></i>
            <i style={{ height: '63%' }}></i>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
