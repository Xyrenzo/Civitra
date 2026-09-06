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
import { getDepartmentLabel, getRegionLabel } from '../i18n/language'
import { useLanguage } from '../i18n/useLanguage'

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

const chartFontFamily = 'Noto Sans, Inter, Segoe UI, Arial, sans-serif'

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
    concern: 'Repeated junction and crossing safety reports.',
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
    concern: 'Surface wear along a coastal corridor.',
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
    concern: 'Standing water indicates drainage pressure.',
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
    concern: 'Repeated wear on a regional corridor.',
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
    concern: 'Low marking visibility at night.',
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
    concern: 'Signage damage and coastal asset wear.',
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

const issueGroupKeys = {
  'All issue types': 'heatmapPage.options.allIssueTypes',
  'Road surface': 'heatmapPage.options.roadSurface',
  Drainage: 'heatmapPage.options.drainage',
  'Traffic safety': 'heatmapPage.options.trafficSafety',
  'Transport assets': 'heatmapPage.options.transportAssets',
}

const timePeriodKeys = {
  'Last 30 days': 'heatmapPage.options.last30Days',
  'Last 3 months': 'heatmapPage.options.last3Months',
  'Last 6 months': 'heatmapPage.options.last6Months',
}

const heatmapRegionKeys = {
  'All Mangystau': 'regions.allMangystau',
  Aktau: 'regions.aktau',
  Munaily: 'regions.munaily',
  Zhanaozen: 'regions.zhanaozen',
  Shetpe: 'regions.shetpe',
  Bautino: 'regions.bautino',
}

const riskKeys = {
  Low: 'heatmapPage.risk.low',
  Medium: 'heatmapPage.risk.medium',
  High: 'heatmapPage.risk.high',
  'Low Risk': 'severity.lowRisk',
  'Medium Risk': 'severity.mediumRisk',
  'High Risk': 'severity.highRisk',
  'Low / Medium': 'heatmapPage.risk.lowMedium',
}

const zoneTextKeys = {
  'aktau-centre': {
    name: 'heatmapPage.zone.aktauCentre.name',
    issue: 'heatmapPage.zone.aktauCentre.issue',
    action: 'heatmapPage.zone.aktauCentre.action',
    concern: 'heatmapPage.zone.aktauCentre.concern',
  },
  waterfront: {
    name: 'heatmapPage.zone.waterfront.name',
    issue: 'heatmapPage.zone.waterfront.issue',
    action: 'heatmapPage.zone.waterfront.action',
    concern: 'heatmapPage.zone.waterfront.concern',
  },
  munaily: {
    name: 'heatmapPage.zone.munaily.name',
    issue: 'heatmapPage.zone.munaily.issue',
    action: 'heatmapPage.zone.munaily.action',
    concern: 'heatmapPage.zone.munaily.concern',
  },
  zhanaozen: {
    name: 'heatmapPage.zone.zhanaozen.name',
    issue: 'heatmapPage.zone.zhanaozen.issue',
    action: 'heatmapPage.zone.zhanaozen.action',
    concern: 'heatmapPage.zone.zhanaozen.concern',
  },
  shetpe: {
    name: 'heatmapPage.zone.shetpe.name',
    issue: 'heatmapPage.zone.shetpe.issue',
    action: 'heatmapPage.zone.shetpe.action',
    concern: 'heatmapPage.zone.shetpe.concern',
  },
  bautino: {
    name: 'heatmapPage.zone.bautino.name',
    issue: 'heatmapPage.zone.bautino.issue',
    action: 'heatmapPage.zone.bautino.action',
    concern: 'heatmapPage.zone.bautino.concern',
  },
}

const chartLabelKeys = {
  Potholes: 'heatmapPage.chartLabels.potholes',
  Flooding: 'categories.flooding',
  'Traffic lights': 'heatmapPage.chartLabels.trafficLights',
  'Road signs': 'heatmapPage.chartLabels.roadSigns',
  'Road markings': 'heatmapPage.chartLabels.roadMarkings',
  Junctions: 'heatmapPage.chartLabels.junctions',
  'Low Risk': 'severity.lowRisk',
  'Medium Risk': 'severity.mediumRisk',
  'High Risk': 'severity.highRisk',
  'Road Maintenance': 'departments.roadMaintenance',
  'Drainage / Utilities': 'departments.drainageUtilities',
  'Traffic Management': 'departments.trafficManagement',
  'Transport Authority': 'departments.transportAuthority',
  'Road Safety Team': 'departments.roadSafetyTeam',
  Jan: 'heatmapPage.months.jan',
  Feb: 'heatmapPage.months.feb',
  Mar: 'heatmapPage.months.mar',
  Apr: 'heatmapPage.months.apr',
  May: 'heatmapPage.months.may',
  Jun: 'heatmapPage.months.jun',
}

const getRiskClass = (zone) => {
  if (zone.riskClass) return zone.riskClass
  const riskText = String(zone.risk || '').toLowerCase()
  if (riskText.includes('high')) return 'high'
  if (riskText.includes('medium')) return 'medium'
  return 'low'
}

function translateKnownValue(value, keys, t) {
  const key = keys[value]
  return key ? t(key) : value
}

function getTimePeriodLabel(value, t) {
  return translateKnownValue(value, timePeriodKeys, t)
}

function getIssueGroupLabel(value, t) {
  return translateKnownValue(value, issueGroupKeys, t)
}

function getHeatmapRegionLabel(value, t) {
  return translateKnownValue(value, heatmapRegionKeys, t)
}

function getRiskLabel(value, t) {
  return translateKnownValue(value, riskKeys, t)
}

function getZoneText(zone, field, t) {
  const key = zoneTextKeys[zone.id]?.[field]
  return key ? t(key) : zone[field]
}

function getMethodologyItemLabel(value, t) {
  return translateKnownValue(value, {
    Severity: 'heatmapPage.methodology.severity',
    Repetition: 'heatmapPage.methodology.repetition',
    'Traffic risk': 'heatmapPage.methodology.trafficRisk',
    'Time unresolved': 'heatmapPage.methodology.timeUnresolved',
  }, t)
}

function getLocalizedChartData(data, datasetLabel, t) {
  return {
    ...data,
    labels: data.labels.map((label) => translateKnownValue(label, chartLabelKeys, t)),
    datasets: data.datasets.map((dataset) => ({
      ...dataset,
      label: datasetLabel ? t(datasetLabel) : dataset.label,
    })),
  }
}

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
      font: { family: chartFontFamily, size: 10 },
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
      ticks: { color: palette.text, font: { family: chartFontFamily, size: 10 } },
      border: { color: palette.grid },
    },
    y: {
      beginAtZero: true,
      grid: { color: palette.grid },
      ticks: { color: palette.text, font: { family: chartFontFamily, size: 10 } },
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
      ticks: { color: palette.text, font: { family: chartFontFamily, size: 10 } },
      border: { display: false },
    },
    y: {
      grid: { display: false },
      ticks: { color: palette.text, font: { family: chartFontFamily, size: 10 } },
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
  { labelKey: 'heatmapPage.summary.totalReports', value: '248', noteKey: 'heatmapPage.summary.totalReportsNote', icon: ClipboardList },
  { labelKey: 'heatmapPage.summary.highRiskZones', value: '12', noteKey: 'heatmapPage.summary.highRiskZonesNote', icon: TriangleAlert },
  { labelKey: 'heatmapPage.summary.floodingHotspots', value: '6', noteKey: 'heatmapPage.summary.floodingHotspotsNote', icon: Droplets },
  { labelKey: 'heatmapPage.summary.avgPriority', value: '74', suffix: '/100', noteKey: 'heatmapPage.summary.avgPriorityNote', icon: Gauge },
  { labelKey: 'heatmapPage.summary.resolvedIssues', value: '89', suffix: '%', noteKey: 'heatmapPage.summary.resolvedIssuesNote', icon: CheckCircle2 },
]

const insights = [
  { icon: Route, titleKey: 'heatmapPage.insights.roadTitle', textKey: 'heatmapPage.insights.roadText' },
  { icon: Droplets, titleKey: 'heatmapPage.insights.drainageTitle', textKey: 'heatmapPage.insights.drainageText' },
  { icon: ShieldAlert, titleKey: 'heatmapPage.insights.safetyTitle', textKey: 'heatmapPage.insights.safetyText' },
  { icon: Wrench, titleKey: 'heatmapPage.insights.priorityTitle', textKey: 'heatmapPage.insights.priorityText' },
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

function ZoneDetails({ zone, t }) {
  return (
    <article className={`selected-zone-panel${zone ? ' selected-zone-panel--active' : ''}`}>
      {!zone ? (
        <div className="selected-zone-panel__empty">
          <Map size={22} aria-hidden="true" />
          <div>
            <h2>{t('heatmapPage.zones.selectTitle')}</h2>
            <p>{t('heatmapPage.zones.selectText')}</p>
          </div>
        </div>
      ) : (
        <>
          <div className="selected-zone-panel__head">
            <div>
              <p className="eyebrow">{t('heatmapPage.zones.selectedLabel')}</p>
              <h2>{getZoneText(zone, 'name', t)}</h2>
            </div>
            <span className={`risk-chip risk-chip--${getRiskClass(zone)}`}>{getRiskLabel(zone.risk, t)}</span>
          </div>
          <dl className="selected-zone-data">
            <div><dt>{t('common.region')}</dt><dd>{getRegionLabel(zone.region, t)}</dd></div>
            <div><dt>{t('heatmapPage.zones.mainIssue')}</dt><dd>{getZoneText(zone, 'issue', t)}</dd></div>
            <div><dt>{t('heatmapPage.zones.reports')}</dt><dd>{zone.reports}</dd></div>
            <div><dt>{t('common.priorityScore')}</dt><dd>{zone.score}/100</dd></div>
            <div><dt>{t('heatmapPage.zones.unresolved')}</dt><dd>{zone.unresolved}%</dd></div>
            <div><dt>{t('common.department')}</dt><dd>{getDepartmentLabel(zone.department, t)}</dd></div>
            <div><dt>{t('heatmapPage.zones.action')}</dt><dd>{getZoneText(zone, 'action', t)}</dd></div>
            <div><dt>{t('heatmapPage.zones.concern')}</dt><dd>{getZoneText(zone, 'concern', t)}</dd></div>
          </dl>
        </>
      )}
    </article>
  )
}

function RegionalHeatmap({ zones, selectedZone, onSelectZone, onReset, t }) {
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
          <p>{t('heatmapPage.map.title')}</p>
          <span>{t('heatmapPage.map.subtitle')}</span>
        </div>
        <Map size={18} aria-hidden="true" />
      </div>
      <div className="regional-heatmap__canvas">
        <svg viewBox="0 0 760 450" role="img" aria-label={t('heatmapPage.map.aria')}>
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
              aria-label={`${t('heatmapPage.map.inspect')} ${getZoneText(zone, 'name', t)}, ${getRiskLabel(zone.risk, t)}`}
              onClick={() => onSelectZone(zone)}
              onKeyDown={(event) => handleKeyDown(event, zone)}
            >
              <circle className={`heat-zone heat-zone--${getRiskClass(zone)}`} cx={zone.x} cy={zone.y} r={zone.radius} />
              <circle className="heat-zone-core" cx={zone.x} cy={zone.y} r="5" />
              <text x={zone.x + 14} y={zone.y - 5}>{zone.mapLabel}</text>
              <text className="regional-label__meta" x={zone.x + 14} y={zone.y + 12}>
                {zone.reports} {t('heatmapPage.zones.reportsShort')} / {zone.score} {t('heatmapPage.zones.priorityShort')}
              </text>
            </g>
          ))}
        </svg>
        {zones.length === 0 && (
          <div className="heatmap-empty-state">
            <Map size={24} aria-hidden="true" />
            <h2>{t('heatmapPage.messages.noData')}</h2>
            <p>{t('heatmapPage.messages.noDataHint')}</p>
            <button type="button" className="button button--secondary" onClick={onReset}>{t('common.resetFilters')}</button>
          </div>
        )}
        <p className="regional-heatmap__helper">{t('heatmapPage.map.helper')}</p>
        <div className="regional-heatmap__legend" aria-label="Risk legend">
          <span><i className="risk-key risk-key--low"></i>{t('severity.lowRisk')}</span>
          <span><i className="risk-key risk-key--medium"></i>{t('severity.mediumRisk')}</span>
          <span><i className="risk-key risk-key--high"></i>{t('severity.highRisk')}</span>
        </div>
      </div>
    </article>
  )
}

export default function HeatmapDashboard() {
  const { t } = useLanguage()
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
    title: 'heatmapPage.methodology.title',
    formula: 'Priority Score = Severity x Repetition x Traffic Risk x Time Unresolved',
    factors: methodologyItems,
    note: 'heatmapPage.methodology.note',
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
            { labelKey: 'heatmapPage.summary.totalReports', value: String(data.summary.totalReportsAnalysed ?? 248), noteKey: 'heatmapPage.summary.totalReportsNote', icon: ClipboardList },
            { labelKey: 'heatmapPage.summary.highRiskZones', value: String(data.summary.highRiskZones ?? 12), noteKey: 'heatmapPage.summary.highRiskZonesNote', icon: TriangleAlert },
            { labelKey: 'heatmapPage.summary.floodingHotspots', value: String(data.summary.floodingHotspots ?? 6), noteKey: 'heatmapPage.summary.floodingHotspotsNote', icon: Droplets },
            { labelKey: 'heatmapPage.summary.avgPriority', value: String(data.summary.averagePriorityScore ?? 74), suffix: '/100', noteKey: 'heatmapPage.summary.avgPriorityNote', icon: Gauge },
            { labelKey: 'heatmapPage.summary.resolvedIssues', value: String(data.summary.resolvedIssuesPercent ?? 89), suffix: '%', noteKey: 'heatmapPage.summary.resolvedIssuesNote', icon: CheckCircle2 },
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
          const insightKeys = [
            ['heatmapPage.insights.roadTitle', 'heatmapPage.insights.roadText'],
            ['heatmapPage.insights.drainageTitle', 'heatmapPage.insights.drainageText'],
            ['heatmapPage.insights.safetyTitle', 'heatmapPage.insights.safetyText'],
            ['heatmapPage.insights.priorityTitle', 'heatmapPage.insights.priorityText'],
          ]
          setDashboardInsights(data.insights.map((_, index) => ({
            icon: insightIcons[index] || Wrench,
            titleKey: insightKeys[index]?.[0] || 'heatmapPage.insights.genericTitle',
            textKey: insightKeys[index]?.[1] || 'heatmapPage.insights.genericText',
          })))
        }

        if (data.methodology) {
          setDashboardMethodology({
            title: 'heatmapPage.methodology.title',
            formula: data.methodology.formula || 'Priority Score = Severity x Repetition x Traffic Risk x Time Unresolved',
            factors: data.methodology.factors || methodologyItems,
            note: 'heatmapPage.methodology.note',
          })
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
          title: 'heatmapPage.methodology.title',
          formula: 'Priority Score = Severity x Repetition x Traffic Risk x Time Unresolved',
          factors: methodologyItems,
          note: 'heatmapPage.methodology.note',
        })
        setAnalyticsMessage('heatmapPage.messages.backendUnavailable')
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

  const localizedCharts = useMemo(() => ({
    reportsByCategory: getLocalizedChartData(dashboardCharts.reportsByCategory, 'heatmapPage.chartLabels.reports', t),
    severityDistribution: getLocalizedChartData(dashboardCharts.severityDistribution, '', t),
    monthlyTrend: getLocalizedChartData(dashboardCharts.monthlyTrend, 'heatmapPage.chartLabels.reportsReceived', t),
    departmentWorkload: getLocalizedChartData(dashboardCharts.departmentWorkload, 'heatmapPage.chartLabels.assignedReports', t),
  }), [dashboardCharts, t])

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
          <p className="eyebrow">{t('heatmapPage.label')}</p>
          <h1>{t('heatmapPage.title')}</h1>
          <p className="heatmap-dashboard__subtitle">
            {t('heatmapPage.subtitle')}
          </p>
          <div className="dashboard-statuses">
            <span>{t('heatmapPage.status.aggregated')}</span>
            <span>{t('heatmapPage.status.priorityView')}</span>
            <span>{analyticsMessage ? t('heatmapPage.status.localDemo') : t('heatmapPage.status.backend')}</span>
            <span>{t('regions.allMangystau')}</span>
          </div>
          {(isLoadingAnalytics || analyticsMessage) && (
            <p className={`api-status ${analyticsMessage ? 'api-status--notice' : ''}`}>
              {isLoadingAnalytics ? t('heatmapPage.messages.loading') : t(analyticsMessage)}
            </p>
          )}
        </div>
        <a className="button button--secondary analytics-back-link" href="/index.html#home">
          <ArrowLeft size={16} aria-hidden="true" /><span>{t('common.backToHome')}</span>
        </a>
      </section>

      <section className="analytics-stats" aria-label="Heatmap analytics summary">
        {dashboardSummaryStats.map(({ labelKey, value, suffix, noteKey, icon: Icon }) => (
          <article key={labelKey}>
            <div className="analytics-stat__head"><span>{t(labelKey)}</span><Icon size={15} aria-hidden="true" /></div>
            <strong>{value}{suffix && <em>{suffix}</em>}</strong>
            <small>{t(noteKey)}</small>
          </article>
        ))}
      </section>

      <section className="analytics-filters" aria-label="Analytics filters">
        <div className="analytics-filters__title"><Filter size={16} aria-hidden="true" /><span>{t('heatmapPage.filters.title')}</span></div>
        <label><span>{t('heatmapPage.filters.timePeriod')}</span><select value={selectedTimePeriod} onChange={(event) => setSelectedTimePeriod(event.target.value)}>
          {filterOptions.timePeriods.map((option) => <option key={option} value={option}>{getTimePeriodLabel(option, t)}</option>)}
        </select></label>
        <label><span>{t('heatmapPage.filters.issueType')}</span><select value={selectedIssueType} onChange={(event) => setSelectedIssueType(event.target.value)}>
          {filterOptions.issueTypes.map((option) => <option key={option} value={option}>{getIssueGroupLabel(option, t)}</option>)}
        </select></label>
        <label><span>{t('common.region')}</span><select value={selectedRegion} onChange={(event) => setSelectedRegion(event.target.value)}>
          {filterOptions.regions.map((option) => <option key={option} value={option}>{getHeatmapRegionLabel(option, t)}</option>)}
        </select></label>
        <button type="button" className="analytics-filters__reset" onClick={resetFilters}>{t('common.resetFilters')}</button>
        <p><strong>{getHeatmapRegionLabel(selectedRegion, t)}</strong> · <strong>{getTimePeriodLabel(selectedTimePeriod, t)}</strong> · <strong>{getIssueGroupLabel(selectedIssueType, t)}</strong></p>
      </section>

      <section className="analytics-workspace">
        <div className="heatmap-workspace-main">
          <RegionalHeatmap
            zones={visibleRiskZones}
            selectedZone={selectedRiskZone}
            onSelectZone={setSelectedRiskZone}
            onReset={resetFilters}
            t={t}
          />
          <ZoneDetails zone={selectedRiskZone} t={t} />
        </div>
        <aside className="analytics-panel priority-zones">
          <div className="analytics-panel__head">
            <div><p>{t('heatmapPage.zones.title')}</p><span>{t('heatmapPage.zones.subtitle')}</span></div>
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
                  <div><h2>{getZoneText(zone, 'name', t)}</h2><p>{getRegionLabel(zone.region, t)} · {getZoneText(zone, 'issue', t)}</p></div>
                  <span className={`risk-chip risk-chip--${getRiskClass(zone)}`}>{getRiskLabel(zone.risk, t)}</span>
                </div>
                <div className="priority-zone-card__metrics">
                  <span>{t('heatmapPage.zones.reports')} <strong>{zone.reports}</strong></span>
                  <span>{t('heatmapPage.zones.priority')} <strong>{zone.score}/100</strong></span>
                </div>
                <p className="priority-zone-card__department">{getDepartmentLabel(zone.department, t)}</p>
                <p className="priority-zone-card__action">{getZoneText(zone, 'action', t)}</p>
              </button>
            ))}
            {visibleRiskZones.length === 0 && (
              <div className="priority-zones__empty">
                <p>{t('heatmapPage.messages.noData')}</p>
                <button type="button" onClick={resetFilters}>{t('common.resetFilters')}</button>
              </div>
            )}
          </div>
        </aside>
      </section>

      <section className="analytics-charts" aria-label="Infrastructure charts">
        <ChartPanel title={t('heatmapPage.charts.reportsByCategory')} subtitle={`${getTimePeriodLabel(selectedTimePeriod, t)} · ${getIssueGroupLabel(selectedIssueType, t)}`} type="bar" data={localizedCharts.reportsByCategory} options={axisOptions} />
        <ChartPanel title={t('heatmapPage.charts.severityDistribution')} subtitle={`${getHeatmapRegionLabel(selectedRegion, t)} · ${t('heatmapPage.charts.aggregatedRisk')}`} type="doughnut" data={localizedCharts.severityDistribution} options={doughnutOptions} />
        <ChartPanel title={t('heatmapPage.charts.monthlyTrend')} subtitle={`${getHeatmapRegionLabel(selectedRegion, t)} · ${getTimePeriodLabel(selectedTimePeriod, t)}`} type="line" data={localizedCharts.monthlyTrend} options={axisOptions} />
        <ChartPanel title={t('heatmapPage.charts.departmentWorkload')} subtitle={`${getHeatmapRegionLabel(selectedRegion, t)} · ${t('heatmapPage.charts.routedReports')}`} type="bar" data={localizedCharts.departmentWorkload} options={horizontalBarOptions} />
      </section>

      <section className="engineering-insights">
        <div className="dashboard-section-heading">
          <p className="eyebrow">{t('heatmapPage.insights.label')}</p>
          <h2>{t('heatmapPage.insights.title')}</h2>
        </div>
        <div className="insight-grid">
          {dashboardInsights.map(({ icon: Icon, titleKey, textKey }) => (
            <article className="insight-card" key={titleKey}>
              <Icon size={19} aria-hidden="true" /><h3>{t(titleKey)}</h3><p>{t(textKey)}</p>
            </article>
          ))}
        </div>
        {selectedRiskZone && (
          <article className="selected-zone-insight">
            <TrendingUp size={18} aria-hidden="true" />
            <p>
              <span>{t('heatmapPage.insights.selected')}</span>
              {t('heatmapPage.insights.selectedText')
                .replace('{zone}', getZoneText(selectedRiskZone, 'name', t))
                .replace('{reports}', selectedRiskZone.reports)
                .replace('{score}', selectedRiskZone.score)}
            </p>
          </article>
        )}
      </section>

      <section className="methodology-card">
        <div className="methodology-card__icon"><Building2 size={22} aria-hidden="true" /></div>
        <div>
          <p className="eyebrow">{t('heatmapPage.methodology.label')}</p>
          <h2>{t(dashboardMethodology.title)}</h2>
          <p>
            {t(dashboardMethodology.note)}
          </p>
          <div className="methodology-items">
            {(dashboardMethodology.factors || methodologyItems).map((item) => <span key={item}>{getMethodologyItemLabel(item, t)}</span>)}
          </div>
        </div>
        <code>{t('heatmapPage.methodology.formula')}</code>
      </section>
    </main>
  )
}
