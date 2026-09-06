import { Ambulance, BellRing, RadioTower, TrendingUp } from 'lucide-react'

const futureItems = [
  {
    icon: RadioTower,
    title: 'V2X road hazard alerts',
    text: 'Send road risk signals to connected vehicles.',
  },
  {
    icon: Ambulance,
    title: 'Emergency vehicle priority',
    text: 'Help emergency routes avoid blocked corridors.',
  },
  {
    icon: TrendingUp,
    title: 'Predictive maintenance',
    text: 'Forecast road damage before it escalates.',
  },
  {
    icon: BellRing,
    title: 'Real-time safety warnings',
    text: 'Warn teams and drivers about urgent hazards.',
  },
]

function FutureSection() {
  return (
    <section className="section-shell future-section" data-reveal>
      <div className="section-heading">
        <p className="eyebrow">[ FUTURE SMART CITY LAYER ]</p>
        <h2>Designed for the next smart-city layer</h2>
        <p>From reports and heatmaps to predictive, real-time road intelligence.</p>
      </div>

      <div className="future-grid">
        {futureItems.map(({ icon: Icon, title, text }) => (
          <article className="future-card" key={title}>
            <Icon size={22} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default FutureSection
