import React, { useEffect, useState } from 'react'
import {
  ArrowLeft,
  BrainCircuit,
  Building2,
  Camera,
  CircleDot,
  ClipboardCheck,
  FileText,
  Gauge,
  MapPin,
  Navigation,
  Route,
  ShieldAlert,
  Wrench,
} from 'lucide-react'
import { getReportById, normalizeReport } from '../api/civitraApi'
import { getDemoReport } from '../data/demoReports'

const statusStages = [
  { name: 'Reported', label: 'Citizen report received', date: '03 Jun 2026' },
  { name: 'Engineering Review', label: 'Issue classified and routed', date: 'Pending / Demo' },
  { name: 'In Progress', label: 'Department repair or inspection underway', date: 'Demo' },
  { name: 'Resolved', label: 'Issue marked as completed', date: 'Demo' },
]

const departmentReasons = {
  'Road Maintenance': 'Routed due to a road surface defect requiring inspection, repair planning, or resurfacing review.',
  'Drainage / Utilities': 'Routed due to flooding or standing water that may indicate drainage capacity or surface water management issues.',
  'Traffic Management': 'Routed due to a signal fault affecting junction control, traffic flow, or pedestrian crossing safety.',
  'Transport Authority': 'Routed due to signs, markings, or transport asset condition affecting driver guidance and visibility.',
  'Road Safety Team': 'Routed due to junction risk, pedestrian conflict, or repeated traffic safety concerns.',
}

const departmentActions = {
  'Road Maintenance': 'Inspect the affected asset and define an appropriate repair treatment.',
  'Drainage / Utilities': 'Assess drainage capacity, surface gradients, and local inlet condition.',
  'Traffic Management': 'Verify signal operation and introduce temporary traffic control if required.',
  'Transport Authority': 'Inspect the transport asset and schedule replacement or remarking works.',
  'Road Safety Team': 'Complete a site safety review covering movements, visibility, and crossings.',
}

const categoryImpact = {
  Pothole: 'Road surface damage may affect vehicle comfort, road safety, and maintenance planning.',
  Flooding: 'Standing water may indicate drainage capacity issues or surface water management risk.',
  'Broken traffic light': 'Signal faults may affect traffic flow, junction safety, and pedestrian crossing reliability.',
  'Damaged road sign': 'Transport asset damage may reduce driver awareness and route safety.',
  'Poor road marking': 'Low visibility markings may affect lane discipline and night-time road safety.',
  'Dangerous junction': 'Repeated safety concerns may indicate junction design, visibility, or traffic conflict issues.',
}

const evidenceNotes = {
  Pothole: 'Photos help estimate defect size and road surface deterioration.',
  Flooding: 'Photos help verify water depth, location, and drainage impact.',
  'Broken traffic light': 'Photos help verify signal fault, pole condition, or junction impact.',
  'Damaged road sign': 'Photos help verify sign damage, visibility, and replacement requirements.',
  'Poor road marking': 'Photos help assess marking wear, contrast, and night-time visibility.',
  'Dangerous junction': 'Photos help document sight lines, crossing conditions, and traffic conflicts.',
}

const confidenceByCategory = {
  'Broken traffic light': 89,
  'Dangerous junction': 89,
  Flooding: 86,
  Pothole: 84,
  'Damaged road sign': 81,
  'Poor road marking': 79,
}

const nextReviewSteps = {
  'Road Maintenance': 'Confirm defect dimensions and select a repair or resurfacing treatment.',
  'Drainage / Utilities': 'Review drainage assets and confirm whether a field capacity assessment is required.',
  'Traffic Management': 'Verify the signal fault and determine temporary junction control requirements.',
  'Transport Authority': 'Confirm asset condition and add the work to the appropriate maintenance programme.',
  'Road Safety Team': 'Complete a site observation and document conflict movements before intervention design.',
}

function getSeverityClass(severity) {
  if (severity === 'High Risk') return 'high'
  if (severity === 'Medium Risk') return 'medium'
  return 'low'
}

function getActiveStage(status) {
  if (status === 'Resolved') return 3
  if (status === 'In Progress') return 2
  if (status === 'Engineering Review') return 1
  return 0
}

function getCaseId(reportId) {
  const numericId = Number(String(reportId || '').match(/\d+$/)?.[0])
  const sequence = Number.isFinite(numericId) ? Math.max(1, numericId - 2100) : 1
  return `CIV-2026-${String(sequence).padStart(3, '0')}`
}

function getReportedImpact(report) {
  const traffic = report.category === 'Flooding'
    ? 'Standing water may reduce lane capacity and vehicle control.'
    : report.category === 'Broken traffic light'
      ? 'Signal failure may disrupt junction flow and increase delay.'
      : 'The reported defect may affect normal traffic movement at the location.'

  const pedestrian = ['Dangerous junction', 'Broken traffic light', 'Damaged road sign'].includes(report.category)
    ? 'Pedestrian exposure requires review around crossings and conflict points.'
    : 'No direct pedestrian impact is confirmed, but field verification is recommended.'

  const urgency = report.severity === 'High Risk'
    ? 'Priority inspection is recommended before routine maintenance work.'
    : report.severity === 'Medium Risk'
      ? 'Schedule an engineering inspection within the normal priority programme.'
      : 'Monitor through the standard maintenance queue.'

  return { traffic, pedestrian, urgency }
}

function EmptyReportState() {
  return (
    <main className="report-details-page report-details-page--empty">
      <section className="report-details-empty">
        <FileText size={30} aria-hidden="true" />
        <p className="eyebrow">[ INFRASTRUCTURE REPORT DETAILS ]</p>
        <h1>No report selected.</h1>
        <p>Return to the live map to choose an infrastructure report.</p>
        <a className="button button--primary" href="/map-page.html">
          <ArrowLeft size={16} aria-hidden="true" />Back to Map
        </a>
      </section>
    </main>
  )
}

function MiniLocationMap({ report }) {
  return (
    <div className="report-location-preview">
      <svg viewBox="0 0 620 260" role="img" aria-label={`Approximate location of ${report.title}`}>
        <path className="detail-map-road detail-map-road--major" d="M28 177c90-34 146-13 221 23 88 42 174 35 338-44" />
        <path className="detail-map-road" d="M84 35c34 65 60 121 73 202M226 18c-17 72 12 142 76 224M421 20c-35 85-18 156 55 220M22 91c150 22 267 14 574-35" />
        <path className="detail-map-road detail-map-road--minor" d="M45 221c106-78 207-91 313-48 72 29 136 26 225-16M326 26c37 56 80 83 176 101" />
        <circle className="detail-map-zone" cx="330" cy="137" r="48" />
        <circle className="detail-map-pin-ring" cx="330" cy="137" r="13" />
        <circle className="detail-map-pin" cx="330" cy="137" r="5" />
        <text x="350" y="133">APPROXIMATE REPORT LOCATION</text>
        <text className="detail-map-label" x="350" y="151">{report.locationName.toUpperCase()}</text>
      </svg>
      <div className="report-location-preview__meta">
        <div>
          <span><MapPin size={13} aria-hidden="true" />{report.locationName}</span>
          <small>Mangystau Region · Demo location data</small>
        </div>
        <code>{report.coordinates[0].toFixed(4)}, {report.coordinates[1].toFixed(4)}</code>
      </div>
    </div>
  )
}

export default function ReportDetails() {
  const reportId = new URLSearchParams(window.location.search).get('report')
  const [report, setReport] = useState(() => {
    const demoReport = getDemoReport(reportId)

    try {
      const storedReport = JSON.parse(window.localStorage.getItem('civitra:selectedReport'))
      if (storedReport && (!reportId || String(storedReport.id) === String(reportId))) {
        return normalizeReport(storedReport)
      }
    } catch {
      window.localStorage.removeItem('civitra:selectedReport')
    }

    return demoReport
  })
  const [isLoadingDetails, setIsLoadingDetails] = useState(Boolean(reportId))
  const [detailsMessage, setDetailsMessage] = useState('')

  useEffect(() => {
    if (!reportId) {
      setIsLoadingDetails(false)
      return
    }

    let isMounted = true

    async function loadReportDetails() {
      setIsLoadingDetails(true)

      try {
        const data = await getReportById(reportId)
        if (!isMounted) {
          return
        }

        const backendReport = normalizeReport(data.report)
        setReport(backendReport)
        setDetailsMessage('')
        window.localStorage.setItem('civitra:selectedReport', JSON.stringify(backendReport))
      } catch {
        if (!isMounted) {
          return
        }

        setDetailsMessage(report ? 'Backend unavailable. Showing selected demo report.' : '')
      } finally {
        if (isMounted) {
          setIsLoadingDetails(false)
        }
      }
    }

    loadReportDetails()

    return () => {
      isMounted = false
    }
  }, [reportId])

  if (!report && isLoadingDetails) {
    return (
      <main className="report-details-page report-details-page--empty">
        <section className="report-details-empty">
          <FileText size={30} aria-hidden="true" />
          <p className="eyebrow">[ INFRASTRUCTURE REPORT DETAILS ]</p>
          <h1>Loading report details...</h1>
          <p>Retrieving the selected infrastructure report from Civitra backend.</p>
        </section>
      </main>
    )
  }

  if (!report) {
    return <EmptyReportState />
  }

  const severityClass = getSeverityClass(report.severity)
  const activeStage = getActiveStage(report.status)
  const impact = getReportedImpact(report)
  const confidence = confidenceByCategory[report.category] || 82
  const caseId = getCaseId(report.id)
  const mapUrl = `/map-page.html?report=${encodeURIComponent(report.id)}`

  return (
    <main className="report-details-page">
      <section className="report-details-header">
        <div>
          <p className="eyebrow">[ INFRASTRUCTURE REPORT DETAILS ]</p>
          <h1>{report.title}</h1>
          <p>Detailed engineering review for a selected infrastructure issue in Aktau and the Mangystau Region.</p>
          <div className="report-detail-statuses">
            <span>{detailsMessage ? 'Selected demo report' : 'Backend report details'}</span>
            <span>Engineering review</span>
            <span>Mangystau Region</span>
            <span>Priority tracked</span>
          </div>
          {(isLoadingDetails || detailsMessage) && (
            <p className={`api-status ${detailsMessage ? 'api-status--notice' : ''}`}>
              {isLoadingDetails ? 'Loading report details...' : detailsMessage}
            </p>
          )}
        </div>
        <div className="report-details-header__actions">
          <a className="button-link" href="/index.html#home">Back to Home</a>
          <a className="button button--secondary report-details-back" href={mapUrl}>
            <ArrowLeft size={16} aria-hidden="true" />Back to Map
          </a>
        </div>
      </section>

      <section className="report-case-strip" aria-label="Report case summary">
        <div><span>Report ID</span><strong>{caseId}</strong><small>{report.id}</small></div>
        <div><span>Current status</span><strong>{report.status}</strong></div>
        <div><span>Priority score</span><strong>{report.priorityScore}<small>/100</small></strong></div>
        <div><span>Responsible department</span><strong>{report.department}</strong></div>
        <div><span>Location</span><strong>{report.locationName}</strong></div>
        <div><span>Last updated</span><strong>09 Jun 2026</strong><small>Demo timestamp</small></div>
      </section>

      <section className="report-details-workspace">
        <div className="report-details-main">
          <article className="detail-panel report-overview-card">
            <div className="detail-panel__head">
              <div><p>Report overview</p><span>Selected infrastructure case file</span></div>
              <ClipboardCheck size={18} aria-hidden="true" />
            </div>
            <div className="report-overview-card__body">
              <div className="report-overview-card__title">
                <div><code>{report.id}</code><h2>{report.title}</h2></div>
                <div className="report-overview-chips">
                  <span className={`map-chip map-chip--${severityClass}`}>{report.severity}</span>
                  <span className={`map-chip map-chip--status-${report.status.toLowerCase().replace(' ', '-')}`}>{report.status}</span>
                  <span className="map-chip">{report.category}</span>
                </div>
              </div>
              <dl className="report-overview-data">
                <div><dt>Infrastructure class</dt><dd>{report.infrastructureClass}</dd></div>
                <div><dt>Location</dt><dd>{report.locationName}</dd></div>
                <div><dt>Responsible department</dt><dd>{report.department}</dd></div>
                <div><dt>Engineering priority score</dt><dd>{report.priorityScore}/100</dd></div>
                <div><dt>Current repair status</dt><dd>{report.status}</dd></div>
                <div><dt>Report category</dt><dd>{report.category}</dd></div>
              </dl>
            </div>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>Issue description</p><span>Reported condition and expected impact</span></div>
              <FileText size={18} aria-hidden="true" />
            </div>
            <div className="issue-description-body">
              <p>{report.description || 'No description provided for this demo report.'}</p>
              <div className="potential-impact">
                <span>Potential infrastructure impact</span>
                <p>{categoryImpact[report.category] || 'Field inspection is required to verify the infrastructure impact and maintenance response.'}</p>
              </div>
              <div className="reported-impact-grid">
                <div><Route size={16} aria-hidden="true" /><span>Traffic flow impact</span><p>{impact.traffic}</p></div>
                <div><ShieldAlert size={16} aria-hidden="true" /><span>Pedestrian safety concern</span><p>{impact.pedestrian}</p></div>
                <div><Wrench size={16} aria-hidden="true" /><span>Maintenance urgency</span><p>{impact.urgency}</p></div>
              </div>
            </div>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>Photo evidence</p><span>Frontend verification preview</span></div>
              <Camera size={18} aria-hidden="true" />
            </div>
            <div className="photo-evidence">
              <div className="photo-evidence__frame">
                <Camera size={31} aria-hidden="true" />
                <strong>Photo evidence preview</strong>
                <span>USER SUBMISSION / {report.id}</span>
              </div>
              <div>
                <p>User-submitted images would appear here in a deployed system.</p>
                <small>{evidenceNotes[report.category] || 'Photos would support engineering verification and maintenance planning.'}</small>
                <div className="evidence-chips">
                  <span>Evidence required</span>
                  <span>Frontend placeholder</span>
                  <span>Engineering verification</span>
                </div>
              </div>
            </div>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>Location preview</p><span>Approximate report coordinates</span></div>
              <MapPin size={18} aria-hidden="true" />
            </div>
            <MiniLocationMap report={report} />
          </article>
        </div>

        <aside className="report-details-side">
          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>AI classification</p><span>Simulated frontend analysis</span></div>
              <BrainCircuit size={18} aria-hidden="true" />
            </div>
            <dl className="classification-data">
              <div><dt>Detected issue type</dt><dd>{report.category}</dd></div>
              <div><dt>Infrastructure class</dt><dd>{report.infrastructureClass}</dd></div>
              <div><dt>Estimated severity</dt><dd>{report.severity}</dd></div>
              <div><dt>Confidence</dt><dd>{confidence}%</dd></div>
              <div><dt>Suggested department</dt><dd>{report.department}</dd></div>
            </dl>
            <p className="detail-disclaimer">This is a frontend demo classification. In a real deployment, Civitra would combine verified reports, image analysis, and inspection data.</p>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>Engineering priority score</p><span>Maintenance prioritisation indicator</span></div>
              <Gauge size={18} aria-hidden="true" />
            </div>
            <div className="priority-detail">
              <div><strong>{report.priorityScore}</strong><span>/100</span><em className={`risk-chip risk-chip--${severityClass}`}>{report.severity}</em></div>
              <div className="priority-detail__track"><i style={{ width: `${report.priorityScore}%` }}></i></div>
              <p>This score combines issue type, reported urgency, expected infrastructure risk, and unresolved status.</p>
              <div className="priority-factor-chips">
                <span>Severity</span>
                <span>Traffic risk</span>
                <span>Time unresolved</span>
                <span>Repetition potential</span>
              </div>
            </div>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>Department routing</p><span>Suggested engineering owner</span></div>
              <Building2 size={18} aria-hidden="true" />
            </div>
            <div className="department-routing">
              <div className="department-routing__name"><Building2 size={18} aria-hidden="true" /><strong>{report.department}</strong></div>
              <dl>
                <div><dt>Routing reason</dt><dd>{departmentReasons[report.department]}</dd></div>
                <div><dt>Suggested action</dt><dd>{departmentActions[report.department]}</dd></div>
                <div><dt>Next review step</dt><dd>{nextReviewSteps[report.department]}</dd></div>
              </dl>
            </div>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>Repair status timeline</p><span>Frontend demo workflow</span></div>
              <CircleDot size={18} aria-hidden="true" />
            </div>
            <ol className="repair-timeline">
              {statusStages.map((stage, index) => (
                <li className={`${index <= activeStage ? 'is-complete' : ''}${index === activeStage ? ' is-current' : ''}`} key={stage.name}>
                  <i></i>
                  <div>
                    <strong>{stage.name}</strong>
                    <span>{stage.label}</span>
                    <time>{index === 0 || index <= activeStage ? stage.date : 'Pending / Demo'}</time>
                  </div>
                </li>
              ))}
            </ol>
          </article>
        </aside>
      </section>

      <section className="report-detail-actions">
        <div>
          <p className="eyebrow">[ RELATED ACTIONS ]</p>
          <h2>Continue the infrastructure workflow.</h2>
        </div>
        <div>
          <a className="button button--secondary" href={mapUrl}><ArrowLeft size={16} aria-hidden="true" />Back to Map</a>
          <a className="button button--secondary" href={mapUrl}><Navigation size={16} aria-hidden="true" />View on Map</a>
          <a className="button button--primary" href="/report-issue.html"><FileText size={16} aria-hidden="true" />Create New Report</a>
        </div>
      </section>
    </main>
  )
}
