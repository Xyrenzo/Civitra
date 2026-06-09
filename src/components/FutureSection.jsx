import { Ambulance, BellRing, RadioTower, TrendingUp } from 'lucide-react'

const futureItems = [
  {
    icon: RadioTower,
    title: 'V2X road hazard alerts',
    text: 'Send infrastructure risk signals to connected vehicles and smart mobility systems.',
  },
  {
    icon: Ambulance,
    title: 'Emergency vehicle priority',
    text: 'Help emergency services avoid flooded corridors and damaged road sections.',
  },
  {
    icon: TrendingUp,
    title: 'Predictive maintenance',
    text: 'Forecast likely road damage before it becomes expensive or dangerous.',
  },
  {
    icon: BellRing,
    title: 'Real-time safety warnings',
    text: 'Notify city teams and drivers when reports indicate immediate street-level risk.',
  },
]

function FutureSection() {
  return (
    <section className="section-shell future-section" data-reveal>
      <div className="section-heading">
        <p className="eyebrow">[ FUTURE SMART CITY LAYER ]</p>
        <h2>Designed to grow into a connected infrastructure layer</h2>
        <p>
          Civitra can expand from reporting and heatmaps into predictive, real-time infrastructure
          intelligence for safer movement across the city.
        </p>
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
