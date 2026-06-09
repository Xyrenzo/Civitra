import { Droplets, Lightbulb, Road, ShieldCheck } from 'lucide-react'

const impacts = [
  {
    icon: Road,
    title: 'Road maintenance planning',
    text: 'Prioritise limited repair resources around recurring damage patterns and road usage impact.',
  },
  {
    icon: Droplets,
    title: 'Drainage and flooding analysis',
    text: 'Identify zones where water accumulation points to deeper drainage system failures.',
  },
  {
    icon: ShieldCheck,
    title: 'Traffic safety improvement',
    text: 'Detect dangerous junctions, poor markings, and signal failures before incidents increase.',
  },
  {
    icon: Lightbulb,
    title: 'Smart city development',
    text: 'Turn citizen observations into structured intelligence for long-term infrastructure strategy.',
  },
]

function ImpactSection() {
  return (
    <section className="impact-section" id="about" data-reveal>
      <div className="section-shell impact-inner">
        <div className="impact-copy">
          <p className="eyebrow">[ CIVIL ENGINEERING IMPACT ]</p>
          <h2>Built for data-driven infrastructure decisions</h2>
          <p>
            Civitra transforms scattered reports into actionable city-wide intelligence through mapping,
            analytics, and heatmap-based prioritisation.
          </p>
        </div>
        <div className="impact-grid">
          {impacts.map(({ icon: Icon, title, text }) => (
            <article className="impact-card" key={title}>
              <Icon size={22} />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default ImpactSection
