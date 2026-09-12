import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  Eye,
  Flag,
  Gauge,
  MapPin,
  MessageSquareText,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  UserCheck,
  Wrench,
  XCircle,
} from 'lucide-react'
import { getReports, normalizeReport, updateReportStatus } from '../api/civitraApi'
import { getStoredUser, isModeratorRole } from '../auth/demoSession'
import { demoReports } from '../data/demoReports'
import {
  getCategoryLabel,
  getDepartmentLabel,
  getRegionLabel,
  getRoleLabel,
  getSeverityLabel,
  getStatusLabel,
  getUrgencyLabel,
} from '../i18n/language'
import { useLanguage } from '../i18n/useLanguage'

const categories = ['All', 'Pothole', 'Flooding', 'Broken traffic light', 'Damaged road sign', 'Poor road marking', 'Dangerous junction']
const severities = ['All', 'Low Risk', 'Medium Risk', 'High Risk']
const statuses = ['All', 'Reported', 'Engineering Review', 'In Progress', 'Resolved']
const departments = ['All', 'Road Maintenance', 'Drainage / Utilities', 'Traffic Management', 'Transport Authority', 'Road Safety Team']
const regions = ['All', 'Aktau', 'Munaily', 'Zhanaozen', 'Shetpe', 'Bautino']
const backendStatuses = ['Reported', 'Engineering Review', 'In Progress', 'Resolved']
const sortOptions = ['priorityScore', 'newest', 'status', 'severity']
const sortDirections = ['desc', 'asc']
const timelineStages = ['Reported', 'Engineering Review', 'In Progress', 'Resolved']

const severityClass = {
  'Low Risk': 'low',
  'Medium Risk': 'medium',
  'High Risk': 'high',
}

const severityRank = {
  'High Risk': 3,
  'Medium Risk': 2,
  'Low Risk': 1,
}

const statusRank = {
  Reported: 4,
  'Engineering Review': 3,
  'In Progress': 2,
  Resolved: 1,
}

const notesStorageKey = 'civitraModeratorNotes'

function getReportLocation(report) {
  return report.locationName || report.location?.name || 'Mangystau Region'
}

function getReportRegion(report) {
  return report.region || report.location?.region || 'Aktau'
}

function getDateLocale(language) {
  if (language === 'ru') return 'ru-RU'
  if (language === 'kk') return 'kk-KZ'
  return 'en'
}

function formatDate(value, language) {
  if (!value) return 'Demo intake'

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Demo intake'

  return new Intl.DateTimeFormat(getDateLocale(language), { month: 'short', day: '2-digit' }).format(date)
}

function formatTime(value, language) {
  return new Intl.DateTimeFormat(getDateLocale(language), { hour: '2-digit', minute: '2-digit' }).format(value)
}

function getDisplayStatus(status, t) {
  if (status === 'Rejected') return t('moderator.rejected')
  return getStatusLabel(status, t)
}

function getStatusClass(status) {
  return String(status || 'reported').toLowerCase().replace(/\s+/g, '-')
}

function getPriorityLevel(score) {
  const value = Number(score || 0)
  if (value >= 75) return 'high'
  if (value >= 55) return 'medium'
  return 'low'
}

function getPriorityLabel(score, t) {
  return t(`moderator.priority.${getPriorityLevel(score)}`)
}

function getShortDescription(description) {
  const text = String(description || '').trim()
  return text.length > 96 ? `${text.slice(0, 93).trim()}...` : text
}

function getTimelineIndex(status) {
  return Math.max(0, timelineStages.indexOf(status))
}

function loadModeratorNotes() {
  try {
    return JSON.parse(window.localStorage.getItem(notesStorageKey) || '{}')
  } catch {
    return {}
  }
}

function saveModeratorNotes(notes) {
  window.localStorage.setItem(notesStorageKey, JSON.stringify(notes))
}

function FilterSelect({ label, value, options, onChange, getOptionLabel }) {
  return (
    <label className="moderator-filter">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option} value={option}>{getOptionLabel ? getOptionLabel(option) : option}</option>
        ))}
      </select>
    </label>
  )
}

function ModeratorDashboard() {
  const { language, t } = useLanguage()
  const [reports, setReports] = useState(demoReports)
  const [selectedReportId, setSelectedReportId] = useState(demoReports[0]?.id || null)
  const [isLoading, setIsLoading] = useState(true)
  const [dataMessage, setDataMessage] = useState('')
  const [actionMessage, setActionMessage] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [severity, setSeverity] = useState('All')
  const [status, setStatus] = useState('All')
  const [department, setDepartment] = useState('All')
  const [region, setRegion] = useState('All')
  const [sortBy, setSortBy] = useState('priorityScore')
  const [sortDirection, setSortDirection] = useState('desc')
  const [localReviewStates, setLocalReviewStates] = useState({})
  const [moderatorNotes, setModeratorNotes] = useState(loadModeratorNotes)

  const demoUser = useMemo(() => getStoredUser(), [])
  const hasModeratorAccess = demoUser ? isModeratorRole(demoUser.role) : false
  const selectedReport = reports.find((report) => String(report.id) === String(selectedReportId)) || reports[0] || null
  const selectedReviewState = selectedReport ? localReviewStates[selectedReport.id] : ''
  const selectedNote = selectedReport ? moderatorNotes[selectedReport.id] || '' : ''
  const selectedTimelineIndex = selectedReport ? getTimelineIndex(selectedReport.status) : 0

  useEffect(() => {
    if (!hasModeratorAccess) {
      setIsLoading(false)
      return undefined
    }

    let isMounted = true

    async function loadReports() {
      setIsLoading(true)

      try {
        const data = await getReports()
        const backendReports = Array.isArray(data.reports)
          ? data.reports.map(normalizeReport).filter(Boolean)
          : []

        if (!isMounted) return

        if (backendReports.length > 0) {
          setReports(backendReports)
          setSelectedReportId(backendReports[0].id)
          setDataMessage('')
        }
      } catch {
        if (!isMounted) return

        setReports(demoReports)
        setSelectedReportId(demoReports[0]?.id || null)
        setDataMessage(t('moderator.backendUnavailable'))
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    loadReports()

    return () => {
      isMounted = false
    }
  }, [hasModeratorAccess, t])

  const metrics = useMemo(() => {
    const pending = reports.filter((report) => report.status === 'Reported').length
    const high = reports.filter((report) => report.severity === 'High Risk' || Number(report.priorityScore) >= 75).length
    const progress = reports.filter((report) => report.status === 'In Progress').length
    const resolved = reports.filter((report) => report.status === 'Resolved').length
    const total = reports.length

    return [
      { key: 'pending', label: t('moderator.pendingReview'), value: pending, icon: Clock3 },
      { key: 'priority', label: t('moderator.highPriority'), value: high, icon: AlertTriangle },
      { key: 'progress', label: t('moderator.inProgress'), value: progress, icon: Wrench },
      { key: 'resolved', label: t('moderator.resolved'), value: resolved, icon: CheckCircle2 },
      { key: 'total', label: t('moderator.totalReports'), value: total, icon: ClipboardCheck },
    ]
  }, [reports, t])

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase()

    return reports
      .filter((report) => {
        const reportRegion = getReportRegion(report)
        const matchesSearch = !query || [
          report.title,
          report.category,
          report.infrastructureClass,
          getReportLocation(report),
          reportRegion,
          report.severity,
          report.status,
          report.department,
        ].some((value) => String(value || '').toLowerCase().includes(query))

        return matchesSearch
          && (category === 'All' || report.category === category)
          && (severity === 'All' || report.severity === severity)
          && (status === 'All' || report.status === status)
          && (department === 'All' || report.department === department)
          && (region === 'All' || reportRegion === region)
      })
      .sort((a, b) => {
        let result = 0

        if (sortBy === 'priorityScore') {
          result = Number(b.priorityScore || 0) - Number(a.priorityScore || 0)
          if (result === 0) result = statusRank[b.status] - statusRank[a.status]
        }

        if (sortBy === 'newest') {
          result = new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        }

        if (sortBy === 'status') {
          result = statusRank[b.status] - statusRank[a.status]
        }

        if (sortBy === 'severity') {
          result = severityRank[b.severity] - severityRank[a.severity]
        }

        if (result === 0) {
          result = new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
        }

        return sortDirection === 'desc' ? result : -result
      })
  }, [category, department, region, reports, search, severity, sortBy, sortDirection, status])

  const updateLocalReportStatus = (reportId, nextStatus) => {
    setReports((currentReports) => currentReports.map((report) => (
      String(report.id) === String(reportId)
        ? { ...report, status: nextStatus, updatedAt: new Date().toISOString() }
        : report
    )))
    setSelectedReportId(reportId)
  }

  const handleStatusAction = async (reportId, nextStatus) => {
    setActionMessage('')
    setSelectedReportId(reportId)

    try {
      if (backendStatuses.includes(nextStatus)) {
        const data = await updateReportStatus(reportId, nextStatus)
        const updatedReport = normalizeReport(data.report)

        if (updatedReport) {
          setReports((currentReports) => currentReports.map((report) => (
            String(report.id) === String(reportId) ? updatedReport : report
          )))
          setSelectedReportId(updatedReport.id)
        } else {
          updateLocalReportStatus(reportId, nextStatus)
        }

        setActionMessage(t(`moderator.actionMessage.${getStatusClass(nextStatus)}`))
      }
    } catch {
      updateLocalReportStatus(reportId, nextStatus)
      setActionMessage(t('moderator.localStatusUpdated'))
    }
  }

  const handleLocalReviewAction = (reportId, reviewState) => {
    setLocalReviewStates((current) => ({
      ...current,
      [reportId]: reviewState,
    }))
    setSelectedReportId(reportId)
    setActionMessage(reviewState === 'invalid' ? t('moderator.localInvalid') : t('moderator.localNeedsInfo'))
  }

  const handleNoteChange = (value) => {
    if (!selectedReport) return

    setModeratorNotes((current) => ({
      ...current,
      [selectedReport.id]: value,
    }))
  }

  const handleSaveNote = () => {
    saveModeratorNotes(moderatorNotes)
    setActionMessage(t('moderator.noteSaved'))
  }

  const resetFilters = () => {
    setSearch('')
    setCategory('All')
    setSeverity('All')
    setStatus('All')
    setDepartment('All')
    setRegion('All')
    setSortBy('priorityScore')
    setSortDirection('desc')
  }

  if (!demoUser) {
    return (
      <main className="moderator-dashboard moderator-dashboard--access">
        <section className="moderator-access-card">
          <p className="eyebrow">{t('moderator.label')}</p>
          <h1>{t('moderator.signInRequired')}</h1>
          <p>{t('moderator.signInRequiredText')}</p>
          <div>
            <a className="button button--primary" href="/login.html">{t('nav.login')}</a>
            <a className="button button--secondary" href="/sign-up.html">{t('nav.signUp')}</a>
          </div>
        </section>
      </main>
    )
  }

  if (!hasModeratorAccess) {
    return (
      <main className="moderator-dashboard moderator-dashboard--access">
        <section className="moderator-access-card">
          <p className="eyebrow">{t('moderator.label')}</p>
          <h1>{t('moderator.accessOnly')}</h1>
          <p>{t('moderator.accessOnlyText')}</p>
          <div>
            <a className="button button--primary" href="/index.html#home">{t('common.backToHome')}</a>
          </div>
        </section>
      </main>
    )
  }

  const profileRole = getRoleLabel(demoUser.role, t)
  const profileRegion = demoUser?.region || t('moderator.mangystauRegion')

  return (
    <main className="moderator-dashboard">
      <section className="moderator-hero">
        <div>
          <p className="eyebrow">{t('moderator.label')}</p>
          <h1>{t('moderator.title')}</h1>
          <p>{t('moderator.subtitle')}</p>
          <div className="moderator-chips" aria-label="Moderator dashboard context">
            <span>{t('moderator.mangystauRegion')}</span>
            <span>{t('moderator.liveReports')}</span>
            <span>{profileRole}</span>
            <span>{t('moderator.lastUpdated')}: {formatTime(new Date(), language)}</span>
          </div>
        </div>

        <aside className="moderator-profile-card">
          <UserCheck size={20} aria-hidden="true" />
          <div>
            <strong>{profileRole}</strong>
            <span>{getRegionLabel(profileRegion, t)}</span>
            <em>{t('moderator.moderatorReview')}</em>
          </div>
        </aside>
      </section>

      <section className="moderator-metrics" aria-label="Moderator report metrics">
        {metrics.map((metric) => {
          const Icon = metric.icon
          return (
            <article className={`moderator-metric moderator-metric--${metric.key}`} key={metric.key}>
              <Icon size={20} aria-hidden="true" />
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </article>
          )
        })}
      </section>

      <section className="moderator-workspace">
        <div className="moderator-queue">
          <section className="moderator-filters" aria-label={t('moderator.filters')}>
            <div className="moderator-search">
              <Search size={16} aria-hidden="true" />
              <input
                type="search"
                value={search}
                placeholder={t('moderator.searchPlaceholder')}
                onChange={(event) => setSearch(event.target.value)}
              />
            </div>
            <FilterSelect label={t('common.category')} value={category} options={categories} onChange={setCategory} getOptionLabel={(value) => value === 'All' ? t('common.all') : getCategoryLabel(value, t)} />
            <FilterSelect label={t('common.severity')} value={severity} options={severities} onChange={setSeverity} getOptionLabel={(value) => value === 'All' ? t('common.all') : getSeverityLabel(value, t)} />
            <FilterSelect label={t('common.status')} value={status} options={statuses} onChange={setStatus} getOptionLabel={(value) => value === 'All' ? t('common.all') : getDisplayStatus(value, t)} />
            <FilterSelect label={t('common.department')} value={department} options={departments} onChange={setDepartment} getOptionLabel={(value) => value === 'All' ? t('common.all') : getDepartmentLabel(value, t)} />
            <FilterSelect label={t('common.region')} value={region} options={regions} onChange={setRegion} getOptionLabel={(value) => value === 'All' ? t('common.all') : getRegionLabel(value, t)} />
            <FilterSelect label={t('moderator.sortBy')} value={sortBy} options={sortOptions} onChange={setSortBy} getOptionLabel={(value) => t(`moderator.sort.${value}`)} />
            <FilterSelect label={t('moderator.direction')} value={sortDirection} options={sortDirections} onChange={setSortDirection} getOptionLabel={(value) => t(`moderator.sort.${value}`)} />
            <button className="moderator-reset" type="button" onClick={resetFilters}>
              <SlidersHorizontal size={15} aria-hidden="true" />
              {t('common.resetFilters')}
            </button>
          </section>

          <div className="moderator-section-head">
            <div>
              <p className="eyebrow">{t('moderator.queueLabel')}</p>
              <h2>{t('moderator.reviewQueue')}</h2>
            </div>
            <span>{isLoading ? t('moderator.loadingReports') : `${filteredReports.length} ${t('moderator.filteredResults')}`}</span>
          </div>

          {dataMessage && <p className="moderator-notice">{dataMessage}</p>}
          {actionMessage && <p className="moderator-notice moderator-notice--action">{actionMessage}</p>}

          <div className="moderator-report-list">
            {!isLoading && filteredReports.length === 0 && (
              <article className="moderator-empty-state">
                <ClipboardCheck size={24} aria-hidden="true" />
                <strong>{t('moderator.noReports')}</strong>
                <span>{t('moderator.noReportsHint')}</span>
              </article>
            )}

            {filteredReports.map((report) => (
              <article
                className={[
                  'moderator-report-row',
                  String(selectedReport?.id) === String(report.id) ? 'is-selected' : '',
                  getPriorityLevel(report.priorityScore) === 'high' ? 'is-high-priority' : '',
                ].filter(Boolean).join(' ')}
                key={report.id}
              >
                <button className="moderator-report-row__main" type="button" onClick={() => setSelectedReportId(report.id)}>
                  <span className={`moderator-category-dot moderator-category-dot--${severityClass[report.severity] || 'medium'}`}></span>
                  <span>
                    <strong>{report.title}</strong>
                    <small>{getCategoryLabel(report.category, t)} - {getReportLocation(report)} - {getRegionLabel(getReportRegion(report), t)}</small>
                  </span>
                </button>

                <div className="moderator-report-row__meta">
                  <span className={`map-chip map-chip--${severityClass[report.severity] || 'medium'}`}>{getSeverityLabel(report.severity, t)}</span>
                  <span className={`map-chip map-chip--status-${getStatusClass(report.status)}`}>{getDisplayStatus(report.status, t)}</span>
                  <span className={`moderator-priority-chip moderator-priority-chip--${getPriorityLevel(report.priorityScore)}`}>
                    <strong>{report.priorityScore || 0}</strong>
                    <em>{getPriorityLabel(report.priorityScore, t)}</em>
                  </span>
                  <small>{getDepartmentLabel(report.department, t)}</small>
                  <small>{formatDate(report.createdAt, language)}</small>
                  {localReviewStates[report.id] && <span className="map-chip map-chip--status-flagged">{t(`moderator.reviewState.${localReviewStates[report.id]}`)}</span>}
                </div>

                <div className="moderator-row-actions">
                  <button type="button" onClick={() => setSelectedReportId(report.id)}>
                    <Eye size={14} aria-hidden="true" />
                    {t('moderator.view')}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="moderator-side-panel">
          {selectedReport ? (
            <>
              <div className="moderator-selected-head">
                <div className="moderator-selected-title">
                  <p className="eyebrow">{t('moderator.selectedReport')}</p>
                  <h2>{selectedReport.title}</h2>
                </div>
                <div className="moderator-selected-score">
                  <Gauge size={18} aria-hidden="true" />
                  <strong>{selectedReport.priorityScore || 0}</strong>
                  <span>{getPriorityLabel(selectedReport.priorityScore, t)}</span>
                </div>
              </div>

              <div className="moderator-selected-chips">
                <span className={`map-chip map-chip--${severityClass[selectedReport.severity] || 'medium'}`}>{getSeverityLabel(selectedReport.severity, t)}</span>
                <span className={`map-chip map-chip--status-${getStatusClass(selectedReport.status)}`}>{getDisplayStatus(selectedReport.status, t)}</span>
                <span className="map-chip">{getDepartmentLabel(selectedReport.department, t)}</span>
                {selectedReviewState && <span className="map-chip map-chip--status-flagged">{t(`moderator.reviewState.${selectedReviewState}`)}</span>}
              </div>

              <dl className="moderator-detail-grid">
                <div><dt>{t('common.category')}</dt><dd>{getCategoryLabel(selectedReport.category, t)}</dd></div>
                <div><dt>{t('common.location')}</dt><dd>{getReportLocation(selectedReport)}</dd></div>
                <div><dt>{t('common.region')}</dt><dd>{getRegionLabel(getReportRegion(selectedReport), t)}</dd></div>
                <div><dt>{t('common.department')}</dt><dd>{getDepartmentLabel(selectedReport.department, t)}</dd></div>
                <div><dt>{t('common.severity')}</dt><dd>{getSeverityLabel(selectedReport.severity, t)}</dd></div>
                <div><dt>{t('moderator.createdDate')}</dt><dd>{formatDate(selectedReport.createdAt, language)}</dd></div>
                <div>
                  <dt>{t('moderator.reportedUrgency')}</dt>
                  <dd>{selectedReport.reportedUrgency ? getUrgencyLabel(selectedReport.reportedUrgency, t) : getSeverityLabel(selectedReport.severity, t)}</dd>
                </div>
              </dl>

              <article className="moderator-description-card">
                <strong>{t('common.description')}</strong>
                <p>{getShortDescription(selectedReport.description) || t('moderator.noDescription')}</p>
              </article>

              <article className="moderator-ai-card">
                <div>
                  <ShieldCheck size={18} aria-hidden="true" />
                  <strong>{t('moderator.aiInsight')}</strong>
                </div>
                <dl>
                  <div><dt>{t('moderator.detectedIssue')}</dt><dd>{selectedReport.ai?.detectedIssueType || selectedReport.infrastructureClass || selectedReport.category}</dd></div>
                  <div><dt>{t('moderator.infrastructureClass')}</dt><dd>{selectedReport.infrastructureClass || selectedReport.category}</dd></div>
                  <div><dt>{t('moderator.estimatedSeverity')}</dt><dd>{selectedReport.ai?.estimatedSeverity || selectedReport.severity}</dd></div>
                  <div><dt>{t('moderator.suggestedDepartment')}</dt><dd>{getDepartmentLabel(selectedReport.ai?.suggestedDepartment || selectedReport.department, t)}</dd></div>
                  <div><dt>{t('moderator.confidence')}</dt><dd>{selectedReport.ai?.confidence || selectedReport.aiConfidence || 84}%</dd></div>
                  <div><dt>{t('moderator.priorityScore')}</dt><dd>{selectedReport.priorityScore || 0} / 100</dd></div>
                </dl>
                <p className="moderator-formula">{t('moderator.priorityFormula')}</p>
                <p>{t('moderator.aiReason')}</p>
              </article>

              <article className="moderator-timeline-card">
                <strong>{t('moderator.timeline')}</strong>
                <div className="moderator-timeline">
                  {timelineStages.map((stage, index) => (
                    <span className={index <= selectedTimelineIndex ? 'is-complete' : ''} key={stage}>
                      <i></i>
                      {getStatusLabel(stage, t)}
                    </span>
                  ))}
                </div>
              </article>

              <article className="moderator-notes-card">
                <div>
                  <MessageSquareText size={17} aria-hidden="true" />
                  <strong>{t('moderator.moderatorNotes')}</strong>
                </div>
                <textarea
                  value={selectedNote}
                  placeholder={t('moderator.notesPlaceholder')}
                  onChange={(event) => handleNoteChange(event.target.value)}
                />
                <button type="button" onClick={handleSaveNote}>{t('moderator.saveNote')}</button>
              </article>

              <div className="moderator-panel-actions">
                <strong>{t('moderator.moderatorActions')}</strong>
                <button type="button" onClick={() => handleStatusAction(selectedReport.id, 'Engineering Review')}>
                  <ClipboardCheck size={15} aria-hidden="true" />
                  {t('moderator.sendToReview')}
                </button>
                <button type="button" onClick={() => handleStatusAction(selectedReport.id, 'In Progress')}>
                  <Wrench size={15} aria-hidden="true" />
                  {t('moderator.markInProgress')}
                </button>
                <button type="button" onClick={() => handleStatusAction(selectedReport.id, 'Resolved')}>
                  <CheckCircle2 size={15} aria-hidden="true" />
                  {t('moderator.markResolved')}
                </button>
                <button type="button" onClick={() => handleLocalReviewAction(selectedReport.id, 'invalid')}>
                  <XCircle size={15} aria-hidden="true" />
                  {t('moderator.flagInvalid')}
                </button>
                <button type="button" onClick={() => handleLocalReviewAction(selectedReport.id, 'needsInfo')}>
                  <Flag size={15} aria-hidden="true" />
                  {t('moderator.needsMoreInfo')}
                </button>
              </div>
            </>
          ) : (
            <article className="moderator-empty-state">
              <MapPin size={24} aria-hidden="true" />
              <strong>{t('moderator.noReportSelected')}</strong>
              <span>{t('moderator.selectReportHint')}</span>
            </article>
          )}
        </aside>
      </section>
    </main>
  )
}

export default ModeratorDashboard
