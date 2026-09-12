import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { ArrowLeft, Eye, MapPin, SlidersHorizontal } from 'lucide-react'
import { getReports, normalizeReport } from '../api/civitraApi'
import { demoReports, getDemoReport } from '../data/demoReports'
import {
  getCategoryLabel,
  getDepartmentLabel,
  getRegionLabel,
  getSeverityLabel,
  getStatusLabel,
} from '../i18n/language'
import { useLanguage } from '../i18n/useLanguage'

const categories = ['All', 'Pothole', 'Flooding', 'Broken traffic light', 'Damaged road sign', 'Poor road marking', 'Dangerous junction']
const severities = ['All', 'Low Risk', 'Medium Risk', 'High Risk']
const statuses = ['All', 'Reported', 'Engineering Review', 'In Progress', 'Resolved']
const regions = ['All', 'Aktau', 'Munaily', 'Zhanaozen', 'Shetpe', 'Bautino', 'All Mangystau Region']
const departments = ['All', 'Road Maintenance', 'Drainage / Utilities', 'Traffic Management', 'Transport Authority', 'Road Safety Team']
const sortOptions = [
  { value: 'priority-desc', labelKey: 'map.highestPriority' },
  { value: 'priority-asc', labelKey: 'map.lowestPriority' },
  { value: 'default', labelKey: 'map.newestFirst' },
  { value: 'status', labelKey: 'common.status' },
]

const severityClass = {
  'Low Risk': 'low',
  'Medium Risk': 'medium',
  'High Risk': 'high',
}

function findReportById(reports, reportId) {
  return reports.find((report) => String(report.id) === String(reportId)) || null
}

function getShortDescription(description) {
  const text = String(description || '').trim()
  return text.length > 86 ? `${text.slice(0, 83).trim()}...` : text
}

function makeMarkerIcon(severity, isSelected = false) {
  const markerSeverity = {
    'High Risk': 'critical',
    'Medium Risk': 'high',
    'Low Risk': 'low',
  }[severity] || 'medium'

  return L.divIcon({
    className: '',
    html: `
      <div class="civitra-marker civitra-marker--${markerSeverity}${isSelected ? ' is-selected' : ''}">
        <div class="civitra-marker__ring"></div>
        <div class="civitra-marker__dot"></div>
        <div class="civitra-marker__tail"></div>
      </div>
    `,
    iconSize: [28, 34],
    iconAnchor: [14, 34],
    popupAnchor: [0, -34],
  })
}

function ReportMap({ reports, selectedReport, onSelect, onDetails, t }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const markerLayerRef = useRef(null)
  const markerRefs = useRef(new Map())

  useEffect(() => {
    if (!containerRef.current || mapRef.current) {
      return
    }

    const mangystauBounds = L.latLngBounds(
      [42.5, 50.0],
      [45.5, 53.5],
    )

    const map = L.map(containerRef.current, {
      center: [43.6532, 51.1975],
      zoom: 9,
      zoomControl: true,
      minZoom: 9,
      maxZoom: 16,
      maxBounds: mangystauBounds,
      maxBoundsViscosity: 1,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 16,
    }).addTo(map)

    markerLayerRef.current = L.layerGroup().addTo(map)
    mapRef.current = map

    const handlePopupAction = (event) => {
      const button = event.target.closest('[data-report-details]')
      if (button) {
        onDetails(button.dataset.reportDetails)
      }
    }

    containerRef.current.addEventListener('click', handlePopupAction)

    return () => {
      containerRef.current?.removeEventListener('click', handlePopupAction)
      map.remove()
      mapRef.current = null
    }
  }, [onDetails])

  useEffect(() => {
    const layer = markerLayerRef.current
    if (!layer) {
      return
    }

    layer.clearLayers()
    markerRefs.current.clear()

    reports.forEach((report) => {
      const isSelected = selectedReport?.id === report.id

      const marker = L.marker(report.coordinates, { icon: makeMarkerIcon(report.severity, isSelected) })
        .bindPopup(`
          <div class="map-popup">
            <code>${report.id}</code>
            <strong>${report.title}</strong>
            <span>${report.category} · ${report.locationName}</span>
            <span>${report.severity} · ${report.status}</span>
            <span>${getDepartmentLabel(report.department, t)}</span>
            <b>${t('common.priorityScore')} ${report.priorityScore}/100</b>
            <button type="button" data-report-details="${report.id}">${t('common.viewDetails')}</button>
          </div>
        `)
        .on('click', () => onSelect(report))
        .addTo(layer)

      markerRefs.current.set(report.id, marker)
    })
  }, [reports, selectedReport, onSelect, t])

  useEffect(() => {
    if (!selectedReport || !mapRef.current) {
      return
    }

    mapRef.current.flyTo(selectedReport.coordinates, 14, { duration: 0.55 })
    markerRefs.current.get(selectedReport.id)?.openPopup()
  }, [selectedReport])

  return <div ref={containerRef} className="leaflet-map" aria-label="Interactive Aktau and Mangystau Region infrastructure report map" />
}

function FilterSelect({ label, value, options, onChange, getOptionLabel }) {
  return (
    <label className="map-filter">
      <span className="filter-label">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => <option key={option} value={option}>{getOptionLabel ? getOptionLabel(option) : option}</option>)}
      </select>
    </label>
  )
}

function MapPage() {
  const { t } = useLanguage()
  const initialReportId = new URLSearchParams(window.location.search).get('report')
  const [reports, setReports] = useState(demoReports)
  const [isLoadingReports, setIsLoadingReports] = useState(true)
  const [dataMessage, setDataMessage] = useState('')
  const [category, setCategory] = useState('All')
  const [severity, setSeverity] = useState('All')
  const [status, setStatus] = useState('All')
  const [region, setRegion] = useState('All')
  const [department, setDepartment] = useState('All')
  const [search, setSearch] = useState('')
  const [sortOrder, setSortOrder] = useState('priority-desc')
  const [selectedReport, setSelectedReport] = useState(() => getDemoReport(initialReportId))

  useEffect(() => {
    let isMounted = true

    async function loadReports() {
      setIsLoadingReports(true)

      try {
        const data = await getReports()
        const backendReports = Array.isArray(data.reports)
          ? data.reports.map(normalizeReport).filter(Boolean)
          : []

        if (!isMounted) {
          return
        }

        if (backendReports.length > 0) {
          setReports(backendReports)
          setDataMessage('')
          if (initialReportId) {
            setSelectedReport(findReportById(backendReports, initialReportId))
          }
        }
      } catch {
        if (!isMounted) {
          return
        }

        setReports(demoReports)
        setDataMessage(t('common.backendUnavailableReports'))
        if (initialReportId) {
          setSelectedReport(getDemoReport(initialReportId))
        }
      } finally {
        if (isMounted) {
          setIsLoadingReports(false)
        }
      }
    }

    loadReports()

    return () => {
      isMounted = false
    }
  }, [initialReportId, t])

  const filteredReports = useMemo(() => {
    const query = search.trim().toLowerCase()
    const matchingReports = reports.filter((report) => {
      const matchesCategory = category === 'All' || report.category === category
      const matchesSeverity = severity === 'All' || report.severity === severity
      const matchesStatus = status === 'All' || report.status === status
      const matchesRegion = region === 'All' || region === 'All Mangystau Region' || report.region === region || String(report.locationName || '').toLowerCase().includes(region.toLowerCase())
      const matchesDepartment = department === 'All' || report.department === department
      const matchesSearch = !query || [
        report.title,
        report.category,
        report.infrastructureClass,
        report.locationName,
        report.region,
        report.department,
        report.description,
      ]
        .some((value) => String(value || '').toLowerCase().includes(query))
      return matchesCategory && matchesSeverity && matchesStatus && matchesRegion && matchesDepartment && matchesSearch
    })

    if (sortOrder === 'priority-desc') {
      return [...matchingReports].sort((a, b) => b.priorityScore - a.priorityScore)
    }

    if (sortOrder === 'priority-asc') {
      return [...matchingReports].sort((a, b) => a.priorityScore - b.priorityScore)
    }

    if (sortOrder === 'status') {
      const statusRank = { Reported: 0, 'Engineering Review': 1, 'In Progress': 2, Resolved: 3 }
      return [...matchingReports].sort((a, b) => statusRank[a.status] - statusRank[b.status])
    }

    return matchingReports
  }, [category, severity, status, region, department, search, sortOrder, reports])

  const stats = useMemo(() => ({
    total: reports.length,
    visible: filteredReports.length,
    high: filteredReports.filter((report) => report.severity === 'High Risk').length,
    progress: filteredReports.filter((report) => report.status === 'In Progress').length,
    resolved: filteredReports.filter((report) => report.status === 'Resolved').length,
  }), [filteredReports, reports.length])

  useEffect(() => {
    if (selectedReport && !filteredReports.some((report) => report.id === selectedReport.id)) {
      setSelectedReport(null)
    }
  }, [filteredReports, selectedReport])

  const handleDetails = useCallback((reportId) => {
    const report = findReportById(reports, reportId)
    if (report) {
      window.localStorage.setItem('civitra:selectedReport', JSON.stringify(report))
    }

    window.location.href = `/report-details.html?report=${encodeURIComponent(reportId)}`
  }, [reports])

  const resetFilters = () => {
    setCategory('All')
    setSeverity('All')
    setStatus('All')
    setRegion('All')
    setDepartment('All')
    setSearch('')
    setSortOrder('priority-desc')
    setSelectedReport(null)
  }

  const suggestedAction = selectedReport?.severity === 'High Risk'
    ? t('map.actionHigh')
    : selectedReport?.severity === 'Medium Risk'
      ? t('map.actionMedium')
      : t('map.actionLow')

  return (
    <main className="map-page">
      <section className="map-page__header">
        <a className="map-back-link" href="/index.html#home"><ArrowLeft /><span data-i18n="common.backToHome">Back to Home</span></a>
        <p className="eyebrow">{t('map.label')}</p>
        <h1>{t('map.title')}</h1>
        <p>{t('map.subtitle')}</p>
        <div className="report-chips">
          <span>{t('map.operationalView')}</span>
          <span>{dataMessage ? t('common.fallbackDemoData') : t('common.backendData')}</span>
          <span>{t('map.leafletMap')}</span>
          <span>{t('map.liveMarkers')}</span>
        </div>
        {(isLoadingReports || dataMessage) && (
          <p className={`api-status ${dataMessage ? 'api-status--notice' : ''}`}>
            {isLoadingReports ? t('common.loadingReports') : dataMessage}
          </p>
        )}
      </section>

      <section className="map-stats" aria-label="Map report summary">
        <div><strong>{stats.total}</strong><span>{t('map.totalReports')}</span></div>
        <div><strong>{stats.visible}</strong><span>{t('map.visibleReports')}</span></div>
        <div><strong>{stats.high}</strong><span>{t('map.highRisk')}</span></div>
        <div><strong>{stats.progress}</strong><span>{t('map.inProgress')}</span></div>
        <div><strong>{stats.resolved}</strong><span>{t('map.resolved')}</span></div>
      </section>

      <section className="map-workspace">
        <aside className="map-sidebar">
          <div className="map-panel map-filters">
            <div className="map-panel__head">
              <div><p className="monitor-kicker">{t('map.controls')}</p><h2>{t('map.filterReports')}</h2></div>
              <SlidersHorizontal aria-hidden="true" />
            </div>
            <label className="map-search">
              <input className="filter-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={t('map.searchPlaceholder')} />
            </label>
            <FilterSelect label={t('common.category')} value={category} options={categories} onChange={setCategory} getOptionLabel={(value) => value === 'All' ? t('common.all') : getCategoryLabel(value, t)} />
            <FilterSelect label={t('common.severity')} value={severity} options={severities} onChange={setSeverity} getOptionLabel={(value) => value === 'All' ? t('common.all') : getSeverityLabel(value, t)} />
            <FilterSelect label={t('common.status')} value={status} options={statuses} onChange={setStatus} getOptionLabel={(value) => value === 'All' ? t('common.all') : getStatusLabel(value, t)} />
            <FilterSelect label={t('common.region')} value={region} options={regions} onChange={setRegion} getOptionLabel={(value) => value === 'All' ? t('common.all') : getRegionLabel(value, t)} />
            <FilterSelect label={t('common.department')} value={department} options={departments} onChange={setDepartment} getOptionLabel={(value) => value === 'All' ? t('common.all') : getDepartmentLabel(value, t)} />
            <label className="map-filter">
              <span>{t('map.sortReports')}</span>
              <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                {sortOptions.map((option) => <option key={option.value} value={option.value}>{t(option.labelKey)}</option>)}
              </select>
            </label>
            <div className="map-filter-actions">
              <p className="map-result-count">{filteredReports.length} {t('map.reportsVisible')}</p>
              <button type="button" onClick={resetFilters}>{t('common.resetFilters')}</button>
            </div>
          </div>

          <div className="map-panel map-report-list">
            <div className="map-panel__head">
              <div><p className="monitor-kicker">{t('map.reportRegister')}</p><h2>{t('map.visibleReports')}</h2></div>
            </div>
            <div className="map-report-list__items">
              {filteredReports.length === 0 && (
                <div className="map-empty">
                  <strong>{t('map.noMatches')}</strong>
                  <p>{t('map.noMatchesHint')}</p>
                  <button type="button" onClick={resetFilters}>{t('common.resetFilters')}</button>
                </div>
              )}
              {filteredReports.map((report) => (
                <article
                  className={`map-report-card report-card ${selectedReport?.id === report.id ? 'is-selected active' : ''}`}
                  key={report.id}
                >
                  <button
                    className="map-report-card__select"
                    type="button"
                    onClick={() => setSelectedReport(report)}
                  >
                    <span className="map-report-card__top"><code>{report.id}</code><b>{report.priorityScore}/100</b></span>
                    <strong>{report.title}</strong>
                    <span className="map-report-card__category">{getCategoryLabel(report.category, t)}</span>
                    <small><MapPin />{report.locationName}</small>
                    <span className="map-report-card__meta">
                      <em className={`map-chip map-chip--${severityClass[report.severity]}`}>{getSeverityLabel(report.severity, t)}</em>
                      <em className={`map-chip map-chip--status-${report.status.toLowerCase().replace(' ', '-')}`}>{getStatusLabel(report.status, t)}</em>
                    </span>
                    <span className="map-report-card__department">{getDepartmentLabel(report.department, t)}</span>
                  </button>
                  <button className="map-report-card__details" type="button" onClick={() => handleDetails(report.id)}>
                    <Eye /><span data-i18n="common.viewDetails">View Details</span>
                  </button>
                </article>
              ))}
            </div>
          </div>
        </aside>

        <div className="map-main-column">
          <div className="map-panel map-frame">
            <div className="map-panel__head">
              <div><p className="monitor-kicker">{t('map.demoNetwork')}</p><h2>{t('map.liveReportMap')}</h2></div>
              <span>{t('map.markerHelp')}</span>
            </div>
            <ReportMap reports={filteredReports} selectedReport={selectedReport} onSelect={setSelectedReport} onDetails={handleDetails} t={t} />
          </div>

          <div className="map-panel selected-report">
            <div className="map-panel__head">
              <div><p className="monitor-kicker">{t('map.workspace')}</p><h2>{t('map.selectedReport')}</h2></div>
              {selectedReport && <code>{selectedReport.id}</code>}
            </div>
            {!selectedReport ? (
              <div className="report-empty-state" id="report-empty-state">
                <svg width="32" height="32" viewBox="0 0 20 20" fill="none" stroke="rgba(45,156,219,0.3)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 2a5 5 0 0 1 5 5c0 3.5-5 11-5 11S5 10.5 5 7a5 5 0 0 1 5-5z" />
                  <circle cx="10" cy="7" r="1.5" />
                </svg>
                <p className="report-empty-state__title">{t('common.noReportSelected')}</p>
                <p className="report-empty-state__sub">{t('map.selectHint')}</p>
                <div className="report-empty-state__hint">
                  <span>CVT-XXXX</span>
                  <span>·</span>
                  <span>{t('map.awaitingSelection')}</span>
                </div>
              </div>
            ) : (
              <div className="selected-report__content">
                <div>
                  <h3>{selectedReport.title}</h3>
                  <dl>
                    <div><dt>{t('reportIssue.infrastructureClass')}</dt><dd>{selectedReport.infrastructureClass}</dd></div>
                    <div><dt>{t('common.location')}</dt><dd>{selectedReport.locationName}</dd></div>
                    <div><dt>{t('common.category')}</dt><dd>{getCategoryLabel(selectedReport.category, t)}</dd></div>
                    <div><dt>{t('common.severity')}</dt><dd>{getSeverityLabel(selectedReport.severity, t)}</dd></div>
                    <div><dt>{t('common.status')}</dt><dd>{getStatusLabel(selectedReport.status, t)}</dd></div>
                    <div><dt>{t('common.department')}</dt><dd>{getDepartmentLabel(selectedReport.department, t)}</dd></div>
                    <div><dt>{t('common.priorityScore')}</dt><dd>{selectedReport.priorityScore}/100</dd></div>
                    <div><dt>{t('map.suggestedAction')}</dt><dd>{suggestedAction}</dd></div>
                  </dl>
                </div>
                <button className="button button--secondary selected-report__button" type="button" onClick={() => handleDetails(selectedReport.id)}>
                  <Eye /><span data-i18n="common.viewDetails">View Details</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  )
}

export default MapPage
