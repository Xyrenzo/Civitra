import { CloudRain, MapPin, ShieldAlert, TrafficCone } from 'lucide-react'

const stats = [
  ['248', 'reports analysed'],
  ['37', 'high priority issues'],
  ['12', 'flooding hotspots'],
  ['89%', 'resolution tracking'],
]

const issues = [
  { icon: TrafficCone, title: 'Pothole cluster', area: 'A7 junction', tag: 'High risk', className: 'danger' },
  { icon: CloudRain, title: 'Flooding hotspot', area: 'Coastal road', tag: 'Medium', className: 'warning' },
  { icon: ShieldAlert, title: 'Dangerous junction', area: 'Microdistrict 14', tag: 'Urgent', className: 'danger' },
]

function DashboardPreview() {
  return (
    <section className="section-shell dashboard-section" id="map" data-reveal>
      <div className="section-heading">
        <p className="eyebrow">[ INFRASTRUCTURE MONITORING ]</p>
        <h2>From individual reports to a city-wide operational picture</h2>
        <p>
          Civitra gives civil engineers a clean, data-rich view of road issues, risk density,
          scan status, and repair progress.
        </p>
      </div>

      <div className="dashboard-preview">
        <div className="dashboard-topbar">
          <div className="window-dots"><span></span><span></span><span></span></div>
          <p>civitra.ai/dashboard/aktau/live</p>
          <strong>City scan active</strong>
        </div>

        <div className="stats-grid">
          {stats.map(([value, label]) => (
            <article key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </article>
          ))}
        </div>

        <div className="dashboard-body">
          <div className="issue-list">
            {issues.map(({ icon: Icon, title, area, tag, className }) => (
              <article className="issue-card" key={title}>
                <Icon size={18} />
                <div>
                  <strong>{title}</strong>
                  <span><MapPin size={12} /> {area}</span>
                </div>
                <em className={className}>{tag}</em>
              </article>
            ))}
          </div>

          <div className="map-panel">
            <span className="scan-line"></span>
            <svg viewBox="0 0 520 300" role="img" aria-label="Abstract city risk map">
              <defs>
                <radialGradient id="hotRisk">
                  <stop offset="0%" stopColor="#C0392B" stopOpacity="0.55" />
                  <stop offset="100%" stopColor="#C0392B" stopOpacity="0" />
                </radialGradient>
                <radialGradient id="mediumRisk">
                  <stop offset="0%" stopColor="#F2994A" stopOpacity="0.42" />
                  <stop offset="100%" stopColor="#F2994A" stopOpacity="0" />
                </radialGradient>
              </defs>
              <path className="map-road" d="M34 62h452M34 128h452M34 198h452M86 34v230M188 34v230M304 34v230M420 34v230" />
              <path className="map-artery" d="M28 246C108 172 172 188 246 132s140-72 250-44" />
              <circle cx="332" cy="126" r="84" fill="url(#hotRisk)" />
              <circle cx="172" cy="206" r="68" fill="url(#mediumRisk)" />
              <g className="map-nodes">
                <circle cx="86" cy="128" r="4" />
                <circle cx="188" cy="198" r="4" />
                <circle cx="304" cy="128" r="5" />
                <circle cx="420" cy="198" r="4" />
              </g>
            </svg>
          </div>
        </div>
      </div>
    </section>
  )
}

export default DashboardPreview
