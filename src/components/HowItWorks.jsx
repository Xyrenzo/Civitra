import { Brain, Flame, MapPin, Wrench } from 'lucide-react'

const steps = [
  {
    icon: MapPin,
    title: 'Report',
    text: 'Submit road issues with location, urgency, and photo evidence.',
  },
  {
    icon: Brain,
    title: 'Analyse',
    text: 'Classify issue type, severity, urgency, and routing.',
  },
  {
    icon: Flame,
    title: 'Prioritise',
    text: 'Reveal repeated defects, flooding zones, and safety hotspots.',
  },
  {
    icon: Wrench,
    title: 'Resolve',
    text: 'Track repairs from report to resolution.',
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
