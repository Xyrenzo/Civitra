import { Droplets, Lightbulb, Road, ShieldCheck } from 'lucide-react'

const impacts = [
  {
    icon: Road,
    title: 'Road maintenance planning',
    text: 'Prioritise repairs by damage patterns and road impact.',
  },
  {
    icon: Droplets,
    title: 'Drainage and flooding analysis',
    text: 'Find drainage pressure in repeated flooding zones.',
  },
  {
    icon: ShieldCheck,
    title: 'Traffic safety improvement',
    text: 'Spot junction, marking, and signal risks earlier.',
  },
  {
    icon: Lightbulb,
    title: 'Smart city development',
    text: 'Turn reports into long-term infrastructure intelligence.',
  },
]

function ImpactSection() {
  return (
    <section className="impact-section" id="about" data-reveal>
      <div className="section-shell impact-inner">
        <div className="impact-copy">
          <p className="eyebrow">[ CIVIL ENGINEERING IMPACT ]</p>
          <h2>Built for data-driven infrastructure decisions</h2>
          <p>Turn scattered reports into city-wide repair intelligence.</p>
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
