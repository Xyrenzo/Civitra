import { Brain, Flame, MapPin, Wrench } from 'lucide-react'

const steps = [
  {
    icon: MapPin,
    title: 'Report',
    text: 'Citizens submit infrastructure issues with location, photo, and description.',
  },
  {
    icon: Brain,
    title: 'Analyse',
    text: 'AI classifies reports by type, severity, urgency, and responsible department.',
  },
  {
    icon: Flame,
    title: 'Prioritise',
    text: 'Heatmaps reveal dangerous roads, flooding zones, and repeated problem areas.',
  },
  {
    icon: Wrench,
    title: 'Resolve',
    text: 'City departments update repair progress from Reported to In Progress to Resolved.',
  },
]

function HowItWorks() {
  return (
    <section className="section-shell" id="report" data-reveal>
      <div className="section-heading">
        <p className="eyebrow">[ CIVITRA WORKFLOW ]</p>
        <h2>A simple workflow for citizens and engineering teams</h2>
      </div>
      <div className="feature-grid">
        {steps.map(({ icon: Icon, title, text }) => (
          <article className="feature-card" key={title}>
            <div className="card-icon"><Icon size={22} /></div>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default HowItWorks
