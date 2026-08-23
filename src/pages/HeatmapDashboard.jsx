import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  ArrowLeft,
  Building2,
  CheckCircle2,
  ClipboardList,
  Droplets,
  Filter,
  Gauge,
  Map,
  Route,
  ShieldAlert,
  TriangleAlert,
  TrendingUp,
  Wrench,
} from 'lucide-react'
import {
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  Chart,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
} from 'chart.js'
import { getHeatmapAnalytics } from '../api/civitraApi'

Chart.register(
  ArcElement,
  BarController,
  BarElement,
  CategoryScale,
  DoughnutController,
  Filler,
  Legend,
  LineController,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
)

const palette = {
  blue: '#2d9cdb',
  cyan: '#7ecef7',
  green: '#2e8b57',
  yellow: '#d49a43',
  red: '#b94a3d',
  text: '#8a9bb0',
  grid: 'rgba(170, 180, 192, 0.08)',
}

const riskZones = [
  {
    id: 'aktau-centre',
    name: 'Aktau city centre junction',
    mapLabel: 'AKTAU CENTRE',
    region: 'Aktau',
    issueGroup: 'Traffic safety',
    issue: 'Traffic safety hotspot',
    reports: 34,
    score: 92,
    risk: 'High',
    department: 'Road Safety Team',
    action: 'Immediate engineering review',
    concern: 'Repeated safety reports around junction movement and pedestrian crossing points.',
    unresolved: 41,
    ageDays: 8,
    x: 180,
    y: 174,
    radius: 88,
  },
  {
    id: 'waterfront',
    name: 'Caspian waterfront road',
    mapLabel: 'WATERFRONT',
    region: 'Aktau',
    issueGroup: 'Road surface',
    issue: 'Road surface defects',
    reports: 27,
    score: 86,
    risk: 'High',
    department: 'Road Maintenance',
    action: 'Surface inspection and repair planning',
    concern: 'Repeated surface deterioration along coastal traffic corridor.',
    unresolved: 35,
    ageDays: 14,
    x: 126,
    y: 270,
    radius: 66,
  },
  {
    id: 'munaily',
    name: 'Munaily district road',
    mapLabel: 'MUNAILY',
    region: 'Munaily',
    issueGroup: 'Drainage',
    issue: 'Drainage risk zone',
    reports: 22,
    score: 81,
    risk: 'High',
    department: 'Drainage / Utilities',
    action: 'Drainage capacity assessment',
    concern: 'Standing water reports suggest local surface water management pressure.',
    unresolved: 47,
    ageDays: 23,
    x: 282,
    y: 218,
    radius: 64,
  },
  {
    id: 'zhanaozen',
    name: 'Zhanaozen road corridor',
    mapLabel: 'ZHANAOZEN',
    region: 'Zhanaozen',
    issueGroup: 'Road surface',
    issue: 'Repeated road deterioration',
    reports: 19,
    score: 78,
    risk: 'Medium',
    department: 'Road Maintenance',
    action: 'Maintenance prioritisation',
    concern: 'Repeated road deterioration on regional traffic route.',
    unresolved: 32,
    ageDays: 42,
    x: 430,
    y: 330,
    radius: 72,
  },
  {
    id: 'shetpe',
    name: 'Shetpe road section',
    mapLabel: 'SHETPE',
    region: 'Shetpe',
    issueGroup: 'Transport assets',
    issue: 'Poor road marking and visibility',
    reports: 14,
    score: 68,
    risk: 'Medium',
    department: 'Transport Authority',
    action: 'Standard maintenance queue',
    concern: 'Visibility-related reports may affect night-time road safety.',
    unresolved: 26,
    ageDays: 68,
    x: 524,
    y: 174,
    radius: 58,
  },
  {
    id: 'bautino',
    name: 'Bautino coastal road',
    mapLabel: 'BAUTINO',
    region: 'Bautino',
    issueGroup: 'Transport assets',
    issue: 'Transport asset damage',
    reports: 11,
    score: 57,
    risk: 'Low / Medium',
    riskClass: 'low',
    department: 'Transport Authority',
    action: 'Asset inspection',
    concern: 'Damaged signage and coastal road asset wear.',
    unresolved: 21,
    ageDays: 120,
    x: 634,
    y: 112,
    radius: 50,
  },
]

const filterOptions = {
  timePeriods: ['Last 30 days', 'Last 3 months', 'Last 6 months'],
  issueTypes: ['All issue types', 'Road surface', 'Drainage', 'Traffic safety', 'Transport assets'],
  regions: ['All Mangystau', 'Aktau', 'Munaily', 'Zhanaozen', 'Shetpe', 'Bautino'],
}

const periodDays = {
  'Last 30 days': 30,
  'Last 3 months': 90,
  'Last 6 months': 180,
}

const methodologyItems = ['Severity', 'Repetition', 'Traffic risk', 'Time unresolved']

const getRiskClass = (zone) => zone.riskClass || zone.risk.toLowerCase()

const zoneVisualDefaults = riskZones.reduce((defaults, zone) => {
  defaults[zone.name] = zone
  return defaults
}, {})

function normalizeRiskZone(zone) {
  const visual = zoneVisualDefaults[zone.name] || {}

  return {
    id: zone.id || visual.id || zone.name,
    name: zone.name || visual.name || 'Infrastructure risk zone',
    mapLabel: visual.mapLabel || String(zone.name || 'ZONE').toUpperCase().slice(0, 18),
    region: zone.region || visual.region || 'Aktau',
    issueGroup: visual.issueGroup || inferIssueGroup(zone.mainIssue),
    issue: zone.mainIssue || visual.issue || 'Infrastructure risk',
    reports: zone.reports ?? visual.reports ?? 0,
    score: zone.priorityScore ?? visual.score ?? 0,
    risk: zone.risk || visual.risk || 'Medium',
    riskClass: visual.riskClass,
    department: zone.department || visual.department || 'Road Maintenance',
    action: zone.recommendedAction || visual.action || 'Engineering review',
    concern: zone.concern || visual.concern || 'Field verification is recommended.',
    unresolved: zone.unresolvedPercent ?? visual.unresolved ?? 0,
    ageDays: visual.ageDays || 30,
    x: visual.x || 380,
    y: visual.y || 225,
    radius: visual.radius || 58,
  }
}

function inferIssueGroup(issue = '') {
  const issueText = issue.toLowerCase()
  if (issueText.includes('drainage') || issueText.includes('flood')) return 'Drainage'
  if (issueText.includes('traffic') || issueText.includes('junction')) return 'Traffic safety'
  if (issueText.includes('marking') || issueText.includes('sign') || issueText.includes('asset')) return 'Transport assets'
  return 'Road surface'
}

function chartFromPoints(points = [], label = 'Reports') {
  return {
    labels: points.map((point) => point.label),
    datasets: [{
      label,
      data: points.map((point) => point.value),
      backgroundColor: [palette.blue, '#4f91aa', '#4879a4', '#566e8d', '#628bab', palette.red],
      borderRadius: 3,
      borderSkipped: false,
    }],
  }
}

function doughnutFromPoints(points = []) {
  return {
    labels: points.map((point) => point.label),
    datasets: [{
      data: points.map((point) => point.value),
      backgroundColor: [palette.green, palette.yellow, palette.red],
      borderColor: '#0d1928',
      borderWidth: 4,
      hoverOffset: 2,
    }],
  }
}

function lineFromPoints(points = []) {
  return {
    labels: points.map((point) => point.label),
    datasets: [{
      label: 'Reports received',
      data: points.map((point) => point.value),
      borderColor: palette.blue,
      backgroundColor: 'rgba(45, 156, 219, 0.10)',
      pointBackgroundColor: palette.cyan,
      pointBorderColor: '#0d1928',
      pointBorderWidth: 2,
      pointRadius: 4,
      tension: 0.35,
      fill: true,
    }],
  }
}

const reportsByCategory = {
  labels: ['Potholes', 'Flooding', 'Traffic lights', 'Road signs', 'Road markings', 'Junctions'],
  datasets: [{
    label: 'Reports',
    data: [68, 42, 31, 27, 36, 44],
    backgroundColor: [palette.blue, '#4f91aa', '#4879a4', '#566e8d', '#628bab', palette.red],
    borderRadius: 3,
    borderSkipped: false,
  }],
}

const severityDistribution = {
  labels: ['Low Risk', 'Medium Risk', 'High Risk'],
  datasets: [{
    data: [52, 124, 72],
    backgroundColor: [palette.green, palette.yellow, palette.red],
    borderColor: '#0d1928',
    borderWidth: 4,
    hoverOffset: 2,
  }],
}

const monthlyTrend = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [{
    label: 'Reports received',
    data: [28, 34, 39, 46, 48, 53],
    borderColor: palette.blue,
    backgroundColor: 'rgba(45, 156, 219, 0.10)',
    pointBackgroundColor: palette.cyan,
    pointBorderColor: '#0d1928',
    pointBorderWidth: 2,
    pointRadius: 4,
    tension: 0.35,
    fill: true,
  }],
}

const departmentWorkload = {
  labels: ['Road Maintenance', 'Drainage / Utilities', 'Traffic Management', 'Transport Authority', 'Road Safety Team'],
  datasets: [{
    label: 'Assigned reports',
    data: [92, 45, 34, 29, 48],
    backgroundColor: ['#2d9cdb', '#4f91aa', '#4879a4', '#566e8d', '#9a5960'],
    borderRadius: 3,
    borderSkipped: false,
  }],
}

const chartPlugins = {
  legend: {
    labels: {
      color: palette.text,
      boxWidth: 10,
      boxHeight: 10,
      font: { family: 'Azeret Mono', size: 10 },
    },
  },
  tooltip: {
    backgroundColor: '#111f33',
    borderColor: 'rgba(45, 156, 219, 0.25)',
    borderWidth: 1,
    titleColor: '#f0f4f8',
    bodyColor: '#aab4c0',
  },
}

const axisOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: { duration: 450 },
  plugins: chartPlugins,
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: palette.text, font: { family: 'Epilogue', size: 10 } },
      border: { color: palette.grid },
    },
    y: {
      beginAtZero: true,
      grid: { color: palette.grid },
      ticks: { color: palette.text, font: { family: 'Azeret Mono', size: 10 } },
      border: { display: false },
    },
  },
}

const horizontalBarOptions = {
  ...axisOptions,
  indexAxis: 'y',
  scales: {
    x: {
      beginAtZero: true,
      grid: { color: palette.grid },
      ticks: { color: palette.text, font: { family: 'Azeret Mono', size: 10 } },
      border: { display: false },
    },
    y: {
      grid: { display: false },
      ticks: { color: palette.text, font: { family: 'Epilogue', size: 10 } },
      border: { color: palette.grid },
    },
  },
}

const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '66%',
  animation: { duration: 450 },
  plugins: {
    ...chartPlugins,
    legend: { ...chartPlugins.legend, position: 'bottom' },
  },
}

const summaryStats = [
  { label: 'Total reports analysed', value: '248', note: 'Collected from citizen infrastructure submissions', icon: ClipboardList },
  { label: 'High risk zones', value: '12', note: 'Clusters requiring engineering review', icon: TriangleAlert },
  { label: 'Flooding hotspots', value: '6', note: 'Repeated drainage-related reports', icon: Droplets },
  { label: 'Average priority score', value: '74', suffix: '/100', note: 'Simulated engineering risk score', icon: Gauge },
  { label: 'Resolved issues', value: '89', suffix: '%', note: 'Reports marked as completed', icon: CheckCircle2 },
]

const insights = [
  { icon: Route, title: 'Road surface defects', text: 'Repeated pothole and surface deterioration reports are concentrated near high-traffic corridors and coastal routes.' },
  { icon: Droplets, title: 'Drainage risk', text: 'Flooding reports suggest drainage capacity pressure near underpasses and low-lying residential roads.' },
  { icon: ShieldAlert, title: 'Traffic safety', text: 'Dangerous junction reports cluster near school zones, crossings, and signal-controlled intersections.' },
  { icon: Wrench, title: 'Maintenance prioritisation', text: 'Zones with repeated reports and high priority scores should be reviewed before isolated low-risk issues.' },
]

function ChartPanel({ title, subtitle, type, data, options }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const chart = new Chart(canvasRef.current, { type, data, options })
    return () => chart.destroy()
  }, [data, options, type])

  return (
    <article className="analytics-panel chart-panel">
      <div className="analytics-panel__head">
        <div><p>{title}</p><span>{subtitle}</span></div>
        <Activity size={17} aria-hidden="true" />
      </div>
      <div className="chart-canvas-wrap"><canvas ref={canvasRef} /></div>
    </article>
  )
}

function ZoneDetails({ zone }) {
  return (
    <article className={`selected-zone-panel${zone ? ' selected-zone-panel--active' : ''}`}>
      {!zone ? (
        <div className="selected-zone-panel__empty">
          <Map size={22} aria-hidden="true" />
          <div>
            <h2>Select a risk zone</h2>
            <p>Select a risk zone to inspect aggregated infrastructure risk.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="selected-zone-panel__head">
            <div>
              <p className="eyebrow">[ SELECTED RISK ZONE ]</p>
              <h2>{zone.name}</h2>
            </div>
            <span className={`risk-chip risk-chip--${getRiskClass(zone)}`}>{zone.risk} Risk</span>
          </div>
          <dl className="selected-zone-data">
            <div><dt>Region</dt><dd>{zone.region}</dd></div>
            <div><dt>Main issue</dt><dd>{zone.issue}</dd></div>
            <div><dt>Reports</dt><dd>{zone.reports}</dd></div>
            <div><dt>Priority score</dt><dd>{zone.score}/100</dd></div>
            <div><dt>Unresolved reports</dt><dd>{zone.unresolved}%</dd></div>
            <div><dt>Department</dt><dd>{zone.department}</dd></div>
            <div><dt>Recommended action</dt><dd>{zone.action}</dd></div>
            <div><dt>Engineering concern</dt><dd>{zone.concern}</dd></div>
          </dl>
        </>
      )}
    </article>
  )
}

function RegionalHeatmap({ zones, selectedZone, onSelectZone, onReset }) {
  const handleKeyDown = (event, zone) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onSelectZone(zone)
    }
  }

  return (
    <article className="analytics-panel regional-heatmap">
      <div className="analytics-panel__head">
        <div>
          <p>Regional risk heatmap</p>
          <span>Aggregated reports converted into city-wide infrastructure risk zones.</span>
        </div>
        <Map size={18} aria-hidden="true" />
      </div>
      <div className="regional-heatmap__canvas">
        <svg viewBox="0 0 760 450" role="img" aria-label="Aggregated infrastructure risk zones across Mangystau Region">
          <path className="region-outline" d="M76 79L278 42l170 48 201 2 52 108-73 105-25 103-182-8-146 25-110-81-92-105z" />
          <path className="regional-road regional-road--major" d="M104 162c112 21 185 89 292 92 92 3 158-50 252-41" />
          <path className="regional-road" d="M154 109c86 78 146 121 223 279M238 67c21 92 117 113 203 145 83 31 116 90 150 169" />
          <path className="regional-road" d="M97 290c119-37 218-4 321 43 67 31 130 35 199 6M346 92c25 57 4 120-50 166-48 41-51 98-48 143" />
          <path className="regional-road regional-road--minor" d="M79 225c105-12 172 25 242 80M420 85c-7 80 46 128 133 160M557 102c23 49 64 85 126 112" />

          {zones.map((zone) => (
            <g
              className={`map-risk-zone${selectedZone?.id === zone.id ? ' map-risk-zone--selected' : ''}`}
              key={zone.id}
              role="button"
              tabIndex="0"
              aria-label={`Inspect ${zone.name}, ${zone.risk} risk`}
              onClick={() => onSelectZone(zone)}
              onKeyDown={(event) => handleKeyDown(event, zone)}
            >
              <circle className={`heat-zone heat-zone--${getRiskClass(zone)}`} cx={zone.x} cy={zone.y} r={zone.radius} />
              <circle className="heat-zone-core" cx={zone.x} cy={zone.y} r="5" />
              <text x={zone.x + 14} y={zone.y - 5}>{zone.mapLabel}</text>
              <text className="regional-label__meta" x={zone.x + 14} y={zone.y + 12}>
                {zone.reports} REPORTS / {zone.score} PRIORITY
              </text>
            </g>
          ))}
        </svg>
        {zones.length === 0 && (
          <div className="heatmap-empty-state">
            <Map size={24} aria-hidden="true" />
            <h2>No risk zones match the current filters.</h2>
            <p>Try changing the region, issue type, or time period.</p>
            <button type="button" className="button button--secondary" onClick={onReset}>Reset filters</button>
          </div>
        )}
        <p className="regional-heatmap__helper">Click a risk zone to inspect aggregated report data.</p>
        <div className="regional-heatmap__legend" aria-label="Risk legend">
          <span><i className="risk-key risk-key--low"></i>Low Risk</span>
          <span><i className="risk-key risk-key--medium"></i>Medium Risk</span>
          <span><i className="risk-key risk-key--high"></i>High Risk</span>
        </div>
      </div>
    </article>
  )
}

export default function HeatmapDashboard() {
  const [selectedRiskZone, setSelectedRiskZone] = useState(null)
  const [selectedTimePeriod, setSelectedTimePeriod] = useState('Last 6 months')
  const [selectedIssueType, setSelectedIssueType] = useState('All issue types')
  const [selectedRegion, setSelectedRegion] = useState('All Mangystau')
  const [dashboardZones, setDashboardZones] = useState(riskZones)
  const [dashboardSummaryStats, setDashboardSummaryStats] = useState(summaryStats)
  const [dashboardCharts, setDashboardCharts] = useState({
    reportsByCategory,
    severityDistribution,
    monthlyTrend,
    departmentWorkload,
  })
  const [dashboardInsights, setDashboardInsights] = useState(insights)
  const [dashboardMethodology, setDashboardMethodology] = useState({
    title: 'How Civitra estimates infrastructure risk',
    formula: 'Priority Score = Severity x Repetition x Traffic Risk x Time Unresolved',
    factors: methodologyItems,
    note: 'This frontend demo shows how engineering prioritisation could work. In a real system, Civitra would use verified reports, inspection history, traffic volume, and asset condition data.',
  })
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false)
  const [analyticsMessage, setAnalyticsMessage] = useState('')

  useEffect(() => {
    let isMounted = true

    async function loadAnalytics() {
      setIsLoadingAnalytics(true)

      try {
        const data = await getHeatmapAnalytics({
          timePeriod: selectedTimePeriod,
          issueType: selectedIssueType,
          region: selectedRegion,
        })

        if (!isMounted) {
          return
        }

        if (data.summary) {
          setDashboardSummaryStats([
            { label: 'Total reports analysed', value: String(data.summary.totalReportsAnalysed ?? 248), note: 'Collected from citizen infrastructure submissions', icon: ClipboardList },
            { label: 'High risk zones', value: String(data.summary.highRiskZones ?? 12), note: 'Clusters requiring engineering review', icon: TriangleAlert },
            { label: 'Flooding hotspots', value: String(data.summary.floodingHotspots ?? 6), note: 'Repeated drainage-related reports', icon: Droplets },
            { label: 'Average priority score', value: String(data.summary.averagePriorityScore ?? 74), suffix: '/100', note: 'Simulated engineering risk score', icon: Gauge },
            { label: 'Resolved issues', value: String(data.summary.resolvedIssuesPercent ?? 89), suffix: '%', note: 'Reports marked as completed', icon: CheckCircle2 },
          ])
        }

        if (Array.isArray(data.riskZones)) {
          setDashboardZones(data.riskZones.map(normalizeRiskZone))
        }

        if (data.charts) {
          setDashboardCharts({
            reportsByCategory: chartFromPoints(data.charts.reportsByCategory, 'Reports'),
            severityDistribution: doughnutFromPoints(data.charts.severityDistribution),
            monthlyTrend: lineFromPoints(data.charts.monthlyTrend),
            departmentWorkload: chartFromPoints(data.charts.departmentWorkload, 'Assigned reports'),
          })
        }

        if (Array.isArray(data.insights)) {
          const insightIcons = [Route, Droplets, ShieldAlert, Wrench]
          setDashboardInsights(data.insights.map((text, index) => ({
            icon: insightIcons[index] || Wrench,
            title: ['Road surface defects', 'Drainage risk', 'Traffic safety', 'Maintenance prioritisation'][index] || 'Engineering insight',
            text,
          })))
        }

        if (data.methodology) {
          setDashboardMethodology(data.methodology)
        }

        setAnalyticsMessage('')
      } catch {
        if (!isMounted) {
          return
        }

        setDashboardZones(riskZones)
        setDashboardSummaryStats(summaryStats)
        setDashboardCharts({ reportsByCategory, severityDistribution, monthlyTrend, departmentWorkload })
        setDashboardInsights(insights)
        setDashboardMethodology({
          title: 'How Civitra estimates infrastructure risk',
          formula: 'Priority Score = Severity x Repetition x Traffic Risk x Time Unresolved',
          factors: methodologyItems,
          note: 'This frontend demo shows how engineering prioritisation could work. In a real system, Civitra would use verified reports, inspection history, traffic volume, and asset condition data.',
        })
        setAnalyticsMessage('Using local demo analytics because backend is unavailable.')
      } finally {
        if (isMounted) {
          setIsLoadingAnalytics(false)
        }
      }
    }

    loadAnalytics()

    return () => {
      isMounted = false
    }
  }, [selectedIssueType, selectedRegion, selectedTimePeriod])

  const visibleRiskZones = useMemo(
    () => dashboardZones
      .filter((zone) => zone.ageDays <= periodDays[selectedTimePeriod])
      .filter((zone) => selectedIssueType === 'All issue types' || zone.issueGroup === selectedIssueType)
      .filter((zone) => selectedRegion === 'All Mangystau' || zone.region === selectedRegion)
      .sort((a, b) => b.score - a.score),
    [dashboardZones, selectedIssueType, selectedRegion, selectedTimePeriod],
  )

  useEffect(() => {
    if (selectedRiskZone && !visibleRiskZones.some((zone) => zone.id === selectedRiskZone.id)) {
      setSelectedRiskZone(null)
    }
  }, [selectedRiskZone, visibleRiskZones])

  const resetFilters = () => {
    setSelectedTimePeriod('Last 6 months')
    setSelectedIssueType('All issue types')
    setSelectedRegion('All Mangystau')
    setSelectedRiskZone(null)
  }

  return (
    <main className="heatmap-dashboard">
      <section className="heatmap-dashboard__header">
        <div>
          <p className="eyebrow">[ INFRASTRUCTURE HEATMAP ANALYTICS ]</p>
          <h1>Mangystau infrastructure risk dashboard.</h1>
          <p className="heatmap-dashboard__subtitle">
            Analyse repeated road defects, drainage risks, and traffic safety hotspots across Aktau and the Mangystau Region.
          </p>
          <div className="dashboard-statuses">
            <span>Aggregated reports</span>
            <span>Engineering priority view</span>
            <span>{analyticsMessage ? 'Local demo analytics' : 'Backend analytics'}</span>
            <span>Mangystau Region</span>
          </div>
          {(isLoadingAnalytics || analyticsMessage) && (
            <p className={`api-status ${analyticsMessage ? 'api-status--notice' : ''}`}>
              {isLoadingAnalytics ? 'Loading analytics from Civitra backend...' : analyticsMessage}
            </p>
          )}
        </div>
        <a className="button button--secondary analytics-back-link" href="/index.html#home">
          <ArrowLeft size={16} aria-hidden="true" />Back to Home
        </a>
      </section>

      <section className="analytics-stats" aria-label="Heatmap analytics summary">
        {dashboardSummaryStats.map(({ label, value, suffix, note, icon: Icon }) => (
          <article key={label}>
            <div className="analytics-stat__head"><span>{label}</span><Icon size={15} aria-hidden="true" /></div>
            <strong>{value}{suffix && <em>{suffix}</em>}</strong>
            <small>{note}</small>
          </article>
        ))}
      </section>

      <section className="analytics-filters" aria-label="Analytics filters">
        <div className="analytics-filters__title"><Filter size={16} aria-hidden="true" /><span>Analytics filters</span></div>
        <label><span>Time period</span><select value={selectedTimePeriod} onChange={(event) => setSelectedTimePeriod(event.target.value)}>
          {filterOptions.timePeriods.map((option) => <option key={option}>{option}</option>)}
        </select></label>
        <label><span>Issue type</span><select value={selectedIssueType} onChange={(event) => setSelectedIssueType(event.target.value)}>
          {filterOptions.issueTypes.map((option) => <option key={option}>{option}</option>)}
        </select></label>
        <label><span>Region</span><select value={selectedRegion} onChange={(event) => setSelectedRegion(event.target.value)}>
          {filterOptions.regions.map((option) => <option key={option}>{option}</option>)}
        </select></label>
        <button type="button" className="analytics-filters__reset" onClick={resetFilters}>Reset filters</button>
        <p>Showing demo analytics for <strong>{selectedRegion}</strong> · <strong>{selectedTimePeriod}</strong> · <strong>{selectedIssueType}</strong></p>
      </section>

      <section className="analytics-workspace">
        <div className="heatmap-workspace-main">
          <RegionalHeatmap
            zones={visibleRiskZones}
            selectedZone={selectedRiskZone}
            onSelectZone={setSelectedRiskZone}
            onReset={resetFilters}
          />
          <ZoneDetails zone={selectedRiskZone} />
        </div>
        <aside className="analytics-panel priority-zones">
          <div className="analytics-panel__head">
            <div><p>Priority repair zones</p><span>Ranked by simulated engineering priority score.</span></div>
            <TrendingUp size={18} aria-hidden="true" />
          </div>
          <div className="priority-zones__list">
            {visibleRiskZones.map((zone, index) => (
              <button
                type="button"
                className={`priority-zone-card${selectedRiskZone?.id === zone.id ? ' priority-zone-card--selected' : ''}`}
                key={zone.id}
                onClick={() => setSelectedRiskZone(zone)}
              >
                <div className="priority-zone-card__top">
                  <span className="zone-rank">{String(index + 1).padStart(2, '0')}</span>
                  <div><h2>{zone.name}</h2><p>{zone.region} · {zone.issue}</p></div>
                  <span className={`risk-chip risk-chip--${getRiskClass(zone)}`}>{zone.risk}</span>
                </div>
                <div className="priority-zone-card__metrics">
                  <span>Reports <strong>{zone.reports}</strong></span>
                  <span>Priority <strong>{zone.score}/100</strong></span>
                </div>
                <p className="priority-zone-card__department">{zone.department}</p>
                <p className="priority-zone-card__action">{zone.action}</p>
              </button>
            ))}
            {visibleRiskZones.length === 0 && (
              <div className="priority-zones__empty">
                <p>No priority zones match the current filters.</p>
                <button type="button" onClick={resetFilters}>Reset filters</button>
              </div>
            )}
          </div>
        </aside>
      </section>

      <section className="analytics-charts" aria-label="Infrastructure charts">
        <ChartPanel title="Reports by category" subtitle={`${selectedTimePeriod} · ${selectedIssueType}`} type="bar" data={dashboardCharts.reportsByCategory} options={axisOptions} />
        <ChartPanel title="Severity distribution" subtitle={`${selectedRegion} · aggregated risk levels`} type="doughnut" data={dashboardCharts.severityDistribution} options={doughnutOptions} />
        <ChartPanel title="Monthly report trend" subtitle={`${selectedRegion} · ${selectedTimePeriod}`} type="line" data={dashboardCharts.monthlyTrend} options={axisOptions} />
        <ChartPanel title="Department workload" subtitle={`${selectedRegion} · routed reports`} type="bar" data={dashboardCharts.departmentWorkload} options={horizontalBarOptions} />
      </section>

      <section className="engineering-insights">
        <div className="dashboard-section-heading">
          <p className="eyebrow">[ ENGINEERING INSIGHTS ]</p>
          <h2>Patterns requiring field attention.</h2>
        </div>
        <div className="insight-grid">
          {dashboardInsights.map(({ icon: Icon, title, text }) => (
            <article className="insight-card" key={title}>
              <Icon size={19} aria-hidden="true" /><h3>{title}</h3><p>{text}</p>
            </article>
          ))}
        </div>
        {selectedRiskZone && (
          <article className="selected-zone-insight">
            <TrendingUp size={18} aria-hidden="true" />
            <p>
              <span>Selected zone insight</span>
              {selectedRiskZone.name} requires {selectedRiskZone.action.toLowerCase()} because it has {selectedRiskZone.reports} reports and a priority score of {selectedRiskZone.score}/100.
            </p>
          </article>
        )}
      </section>

      <section className="methodology-card">
        <div className="methodology-card__icon"><Building2 size={22} aria-hidden="true" /></div>
        <div>
          <p className="eyebrow">[ RISK METHODOLOGY ]</p>
          <h2>{dashboardMethodology.title}</h2>
          <p>
            {dashboardMethodology.note}
          </p>
          <div className="methodology-items">
            {(dashboardMethodology.factors || methodologyItems).map((item) => <span key={item}>{item}</span>)}
          </div>
        </div>
        <code>{dashboardMethodology.formula}</code>
      </section>
    </main>
  )
}
