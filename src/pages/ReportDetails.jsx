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
import {
  getCategoryLabel,
  getDepartmentLabel,
  getSeverityLabel,
  getStatusLabel,
} from '../i18n/language'
import { useLanguage } from '../i18n/useLanguage'

const statusStages = [
  { name: 'Reported', labelKey: 'details.timelineReported', date: '03 Jun 2026' },
  { name: 'Engineering Review', labelKey: 'details.timelineReview', date: 'Pending / Demo' },
  { name: 'In Progress', labelKey: 'details.timelineProgress', date: 'Demo' },
  { name: 'Resolved', labelKey: 'details.timelineResolved', date: 'Demo' },
]

const confidenceByCategory = {
  'Broken traffic light': 89,
  'Dangerous junction': 89,
  Flooding: 86,
  Pothole: 84,
  'Damaged road sign': 81,
  'Poor road marking': 79,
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

function getReportedImpact(t) {
  return {
    traffic: t('details.trafficImpactText'),
    pedestrian: t('details.pedestrianText'),
    urgency: t('details.urgencyText'),
  }
}

function EmptyReportState({ t }) {
  return (
    <main className="report-details-page report-details-page--empty">
      <section className="report-details-empty">
        <FileText size={30} aria-hidden="true" />
        <p className="eyebrow">{t('details.label')}</p>
        <h1>{t('details.noSelectedTitle')}</h1>
        <p>{t('details.noSelectedText')}</p>
        <a className="button button--primary" href="/map-page.html">
          <ArrowLeft size={16} aria-hidden="true" /><span data-i18n="common.backToMap">Back to Map</span>
        </a>
      </section>
    </main>
  )
}

function MiniLocationMap({ report, t }) {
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
  const { t } = useLanguage()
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

        setDetailsMessage(report ? t('common.backendUnavailableDetails') : '')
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
  }, [reportId, t])

  if (!report && isLoadingDetails) {
    return (
      <main className="report-details-page report-details-page--empty">
        <section className="report-details-empty">
          <FileText size={30} aria-hidden="true" />
          <p className="eyebrow">{t('details.label')}</p>
          <h1>{t('common.loadingReportDetails')}</h1>
          <p>{t('details.loadingText')}</p>
        </section>
      </main>
    )
  }

  if (!report) {
    return <EmptyReportState t={t} />
  }

  const severityClass = getSeverityClass(report.severity)
  const activeStage = getActiveStage(report.status)
  const impact = getReportedImpact(t)
  const confidence = confidenceByCategory[report.category] || 82
  const caseId = getCaseId(report.id)
  const mapUrl = `/map-page.html?report=${encodeURIComponent(report.id)}`

  return (
    <main className="report-details-page">
      <section className="report-details-header">
        <div>
          <p className="eyebrow">{t('details.label')}</p>
          <h1>{t('details.title')}</h1>
          <p>{t('details.subtitle')}</p>
          <div className="report-detail-statuses">
            <span>{detailsMessage ? t('details.selectedDemo') : t('details.backendDetails')}</span>
            <span>{t('details.engineeringReview')}</span>
            <span>{t('regions.allMangystau')}</span>
            <span>{t('details.priorityTracked')}</span>
          </div>
          {(isLoadingDetails || detailsMessage) && (
            <p className={`api-status ${detailsMessage ? 'api-status--notice' : ''}`}>
              {isLoadingDetails ? t('common.loadingReportDetails') : detailsMessage}
            </p>
          )}
        </div>
        <div className="report-details-header__actions">
          <a className="button-link" href="/index.html#home" data-i18n="common.backToHome">Back to Home</a>
          <a className="button button--secondary report-details-back" href={mapUrl}>
            <ArrowLeft size={16} aria-hidden="true" /><span data-i18n="common.backToMap">Back to Map</span>
          </a>
        </div>
      </section>

      <section className="report-case-strip" aria-label="Report case summary">
        <div><span>{t('details.reportId')}</span><strong>{caseId}</strong><small>{report.id}</small></div>
        <div><span>{t('details.currentStatus')}</span><strong>{getStatusLabel(report.status, t)}</strong></div>
        <div><span>{t('common.priorityScore')}</span><strong>{report.priorityScore}<small>/100</small></strong></div>
        <div><span>{t('common.responsibleDepartment')}</span><strong>{getDepartmentLabel(report.department, t)}</strong></div>
        <div><span>{t('common.location')}</span><strong>{report.locationName}</strong></div>
        <div><span>{t('details.lastUpdated')}</span><strong>09 Jun 2026</strong><small>{t('details.demoTimestamp')}</small></div>
      </section>

      <section className="report-details-workspace">
        <div className="report-details-main">
          <article className="detail-panel report-overview-card">
            <div className="detail-panel__head">
              <div><p>{t('details.overview')}</p><span>{t('details.overviewSub')}</span></div>
              <ClipboardCheck size={18} aria-hidden="true" />
            </div>
            <div className="report-overview-card__body">
              <div className="report-overview-card__title">
                <div><code>{report.id}</code><h2>{report.title}</h2></div>
                <div className="report-overview-chips">
                  <span className={`map-chip map-chip--${severityClass}`}>{getSeverityLabel(report.severity, t)}</span>
                  <span className={`map-chip map-chip--status-${report.status.toLowerCase().replace(' ', '-')}`}>{getStatusLabel(report.status, t)}</span>
                  <span className="map-chip">{getCategoryLabel(report.category, t)}</span>
                </div>
              </div>
              <dl className="report-overview-data">
                <div><dt>{t('reportIssue.infrastructureClass')}</dt><dd>{report.infrastructureClass}</dd></div>
                <div><dt>{t('common.location')}</dt><dd>{report.locationName}</dd></div>
                <div><dt>{t('common.responsibleDepartment')}</dt><dd>{getDepartmentLabel(report.department, t)}</dd></div>
                <div><dt>{t('common.priorityScore')}</dt><dd>{report.priorityScore}/100</dd></div>
                <div><dt>{t('details.currentRepairStatus')}</dt><dd>{getStatusLabel(report.status, t)}</dd></div>
                <div><dt>{t('details.reportCategory')}</dt><dd>{getCategoryLabel(report.category, t)}</dd></div>
              </dl>
            </div>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>{t('details.issueDescription')}</p><span>{t('details.issueDescriptionSub')}</span></div>
              <FileText size={18} aria-hidden="true" />
            </div>
            <div className="issue-description-body">
              <p>{report.description || t('details.noDescription')}</p>
              <div className="potential-impact">
                <span>{t('details.potentialImpact')}</span>
                <p>{t('details.fieldInspection')}</p>
              </div>
              <div className="reported-impact-grid">
                <div><Route size={16} aria-hidden="true" /><span>{t('details.trafficImpact')}</span><p>{impact.traffic}</p></div>
                <div><ShieldAlert size={16} aria-hidden="true" /><span>{t('details.pedestrianConcern')}</span><p>{impact.pedestrian}</p></div>
                <div><Wrench size={16} aria-hidden="true" /><span>{t('details.maintenanceUrgency')}</span><p>{impact.urgency}</p></div>
              </div>
            </div>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>{t('details.photoEvidence')}</p><span>{t('details.frontendPlaceholder')}</span></div>
              <Camera size={18} aria-hidden="true" />
            </div>
            <div className="photo-evidence">
              <div className="photo-evidence__frame">
                <Camera size={31} aria-hidden="true" />
                <strong>{t('details.photoPreview')}</strong>
                <span>USER SUBMISSION / {report.id}</span>
              </div>
              <div>
                <p>{t('details.userImagesLater')}</p>
                <small>{t('details.evidenceNote')}</small>
                <div className="evidence-chips">
                  <span>{t('details.evidenceRequired')}</span>
                  <span>{t('details.frontendPlaceholder')}</span>
                  <span>{t('details.engineeringVerification')}</span>
                </div>
              </div>
            </div>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>{t('details.locationPreview')}</p><span>{t('details.approxCoordinates')}</span></div>
              <MapPin size={18} aria-hidden="true" />
            </div>
            <MiniLocationMap report={report} t={t} />
          </article>
        </div>

        <aside className="report-details-side">
          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>{t('common.aiClassification')}</p><span>{t('details.simulatedAnalysis')}</span></div>
              <BrainCircuit size={18} aria-hidden="true" />
            </div>
            <dl className="classification-data">
              <div><dt>{t('reportIssue.detectedType')}</dt><dd>{getCategoryLabel(report.category, t)}</dd></div>
              <div><dt>{t('reportIssue.infrastructureClass')}</dt><dd>{report.infrastructureClass}</dd></div>
              <div><dt>{t('reportIssue.estimatedSeverity')}</dt><dd>{getSeverityLabel(report.severity, t)}</dd></div>
              <div><dt>{t('details.confidence')}</dt><dd>{confidence}%</dd></div>
              <div><dt>{t('reportIssue.suggestedDepartment')}</dt><dd>{getDepartmentLabel(report.department, t)}</dd></div>
            </dl>
            <p className="detail-disclaimer">{t('details.demoAiNote')}</p>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>{t('common.priorityScore')}</p><span>{t('details.prioritySub')}</span></div>
              <Gauge size={18} aria-hidden="true" />
            </div>
            <div className="priority-detail">
              <div><strong>{report.priorityScore}</strong><span>/100</span><em className={`risk-chip risk-chip--${severityClass}`}>{getSeverityLabel(report.severity, t)}</em></div>
              <div className="priority-detail__track"><i style={{ width: `${report.priorityScore}%` }}></i></div>
              <p>{t('details.priorityFormula')}</p>
              <div className="priority-factor-chips">
                <span>{t('common.severity')}</span>
                <span>{t('details.trafficRisk')}</span>
                <span>{t('details.timeUnresolved')}</span>
                <span>{t('details.repetitionPotential')}</span>
              </div>
            </div>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>{t('details.departmentRouting')}</p><span>{t('details.owner')}</span></div>
              <Building2 size={18} aria-hidden="true" />
            </div>
            <div className="department-routing">
              <div className="department-routing__name"><Building2 size={18} aria-hidden="true" /><strong>{getDepartmentLabel(report.department, t)}</strong></div>
              <dl>
                <div><dt>{t('details.routingReason')}</dt><dd>{t('details.departmentReasonText')}</dd></div>
                <div><dt>{t('map.suggestedAction')}</dt><dd>{t('details.departmentActionText')}</dd></div>
                <div><dt>{t('details.nextReviewStep')}</dt><dd>{t('details.nextReviewText')}</dd></div>
              </dl>
            </div>
          </article>

          <article className="detail-panel">
            <div className="detail-panel__head">
              <div><p>{t('details.timeline')}</p><span>{t('details.demoWorkflow')}</span></div>
              <CircleDot size={18} aria-hidden="true" />
            </div>
            <ol className="repair-timeline">
              {statusStages.map((stage, index) => (
                <li className={`${index <= activeStage ? 'is-complete' : ''}${index === activeStage ? ' is-current' : ''}`} key={stage.name}>
                  <i></i>
                  <div>
                    <strong>{getStatusLabel(stage.name, t)}</strong>
                    <span>{t(stage.labelKey)}</span>
                    <time>{index === 0 || index <= activeStage ? stage.date : t('details.pendingDemo')}</time>
                  </div>
                </li>
              ))}
            </ol>
          </article>
        </aside>
      </section>

      <section className="report-detail-actions">
        <div>
          <p className="eyebrow">{t('details.relatedActions')}</p>
          <h2>{t('details.continueWorkflow')}</h2>
        </div>
        <div>
          <a className="button button--secondary" href={mapUrl}><ArrowLeft size={16} aria-hidden="true" /><span data-i18n="common.backToMap">Back to Map</span></a>
          <a className="button button--secondary" href={mapUrl}><Navigation size={16} aria-hidden="true" /><span>{t('common.viewOnMap')}</span></a>
          <a className="button button--primary" href="/report-issue.html"><FileText size={16} aria-hidden="true" /><span data-i18n="common.createNewReport">Create New Report</span></a>
        </div>
      </section>
    </main>
  )
}
