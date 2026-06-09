import { AlertTriangle, CloudRain, Construction, Route, ShieldAlert, Signal } from 'lucide-react'

const categories = [
  { icon: Construction, title: 'Potholes', tag: 'Road surface', text: 'Detect repeated pavement defects and damaged lanes.' },
  { icon: CloudRain, title: 'Flooding', tag: 'Drainage', text: 'Track water accumulation and drainage failure zones.' },
  { icon: Signal, title: 'Broken traffic lights', tag: 'Traffic control', text: 'Prioritise signal failures around crossings and junctions.' },
  { icon: AlertTriangle, title: 'Damaged road signs', tag: 'Road safety', text: 'Locate missing, broken, or unreadable traffic signs.' },
  { icon: Route, title: 'Poor road markings', tag: 'Visibility', text: 'Map worn lane markings and unsafe pedestrian areas.' },
  { icon: ShieldAlert, title: 'Dangerous junctions', tag: 'High risk', text: 'Identify intersections with repeated safety complaints.' },
]

function InfrastructureCategories() {
  return (
    <section className="section-shell categories-section" id="categories" data-reveal>
      <div className="section-heading">
        <p className="eyebrow">[ INFRASTRUCTURE CATEGORIES ]</p>
        <h2>Everything citizens can report in one structured system</h2>
        <p>
          Civitra converts informal street-level observations into categorised infrastructure data
          that city teams can compare, filter, and prioritise.
        </p>
      </div>

      <div className="category-grid">
        {categories.map(({ icon: Icon, title, tag, text }) => (
          <article className="category-tile" key={title}>
            <div className="card-icon"><Icon size={22} /></div>
            <span>{tag}</span>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default InfrastructureCategories
