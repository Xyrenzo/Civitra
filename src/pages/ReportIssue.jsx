import React, { useEffect, useMemo, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  Droplets,
  MapPin,
  Navigation,
  Route,
  ShieldAlert,
  Signpost,
  TrafficCone,
  UploadCloud,
} from 'lucide-react'
import { createReport, normalizeReport } from '../api/civitraApi'
import {
  getCategoryLabel,
  getDepartmentLabel,
  getSeverityLabel,
  getUrgencyLabel,
} from '../i18n/language'
import { useLanguage } from '../i18n/useLanguage'

const categories = [
  {
    id: 'pothole',
    name: 'Pothole',
    label: 'Road surface defect',
    labelKey: 'reportIssue.classPothole',
    icon: TrafficCone,
    department: 'Road Maintenance',
    defaultSeverity: 'Medium Risk',
    score: 62,
    helper: 'Helps map repeated road surface defects.',
    helperKey: 'reportIssue.helperPothole',
  },
  {
    id: 'flooding',
    name: 'Flooding',
    label: 'Drainage risk',
    labelKey: 'reportIssue.classFlooding',
    icon: Droplets,
    department: 'Drainage / Utilities',
    defaultSeverity: 'High Risk',
    score: 78,
    helper: 'Flags drainage pressure and standing water.',
    helperKey: 'reportIssue.helperFlooding',
  },
  {
    id: 'traffic-light',
    name: 'Broken traffic light',
    label: 'Signal fault',
    labelKey: 'reportIssue.classSignal',
    icon: AlertTriangle,
    department: 'Traffic Management',
    defaultSeverity: 'High Risk',
    score: 84,
    helper: 'Routes signal faults to traffic management.',
    helperKey: 'reportIssue.helperSignal',
  },
  {
    id: 'road-sign',
    name: 'Damaged road sign',
    label: 'Transport asset damage',
    labelKey: 'reportIssue.classSign',
    icon: Signpost,
    department: 'Transport Authority',
    defaultSeverity: 'Medium Risk',
    score: 56,
    helper: 'Tracks damaged signs and visibility loss.',
    helperKey: 'reportIssue.helperSign',
  },
  {
    id: 'marking',
    name: 'Poor road marking',
    label: 'Lane visibility issue',
    labelKey: 'reportIssue.classMarking',
    icon: Route,
    department: 'Road Maintenance',
    defaultSeverity: 'Medium Risk',
    score: 58,
    helper: 'Highlights worn markings and lane visibility.',
    helperKey: 'reportIssue.helperMarking',
  },
  {
    id: 'junction',
    name: 'Dangerous junction',
    label: 'Traffic safety hotspot',
    labelKey: 'reportIssue.classJunction',
    icon: ShieldAlert,
    department: 'Road Safety Team',
    defaultSeverity: 'High Risk',
    score: 88,
    helper: 'Marks repeated junction safety concerns.',
    helperKey: 'reportIssue.helperJunction',
  },
]

const urgencyOptions = [
  { id: 'low', name: 'Low', descriptionKey: 'reportIssue.urgencyLowText', modifier: -10 },
  { id: 'medium', name: 'Medium', descriptionKey: 'reportIssue.urgencyMediumText', modifier: 0 },
  { id: 'high', name: 'High', descriptionKey: 'reportIssue.urgencyHighText', modifier: 10 },
]

const guidance = [
  {
    titleKey: 'reportIssue.guideSpecific',
    descriptionKey: 'reportIssue.guideSpecificText',
    icon: MapPin,
  },
  {
    titleKey: 'reportIssue.guidePhoto',
    descriptionKey: 'reportIssue.guidePhotoText',
    icon: Camera,
  },
  {
    titleKey: 'reportIssue.guideUrgent',
    descriptionKey: 'reportIssue.guideUrgentText',
    icon: AlertTriangle,
  },
]

function ReportLocationPicker({ coordinates, onSelect }) {
  const mapContainerRef = useRef(null)
  const mapRef = useRef(null)
  const markerRef = useRef(null)

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) {
      return
    }

    const mangystauBounds = L.latLngBounds(
      [42.5, 50.0],
      [45.5, 53.5],
    )

    const map = L.map(mapContainerRef.current, {
      center: [43.6532, 51.1975],
      zoom: 12,
      minZoom: 9,
      maxZoom: 16,
      maxBounds: mangystauBounds,
      maxBoundsViscosity: 1,
      zoomControl: true,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 16,
    }).addTo(map)

    map.on('click', (event) => {
      onSelect([event.latlng.lat, event.latlng.lng])
    })

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [onSelect])

  useEffect(() => {
    if (!mapRef.current) {
      return
    }

    if (!coordinates) {
      markerRef.current?.remove()
      markerRef.current = null
      return
    }

    const markerIcon = L.divIcon({
      className: '',
      html: '<div class="report-location-marker"><span></span></div>',
      iconSize: [28, 34],
      iconAnchor: [14, 32],
    })

    if (!markerRef.current) {
      markerRef.current = L.marker(coordinates, { icon: markerIcon }).addTo(mapRef.current)
    } else {
      markerRef.current.setLatLng(coordinates)
    }

    mapRef.current.panTo(coordinates)
  }, [coordinates])

  return <div ref={mapContainerRef} className="report-location-map" aria-label="Select report location on the Aktau map" />
}

function ReportIssue() {
  const { t } = useLanguage()
  const [selectedCategory, setSelectedCategory] = useState('')
  const [reportedUrgency, setReportedUrgency] = useState('medium')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [validationMessage, setValidationMessage] = useState('')
  const [submitMessage, setSubmitMessage] = useState('')
  const [submittedReport, setSubmittedReport] = useState(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadDragging, setIsUploadDragging] = useState(false)
  const [selectedCoordinates, setSelectedCoordinates] = useState(null)

  const category = categories.find((item) => item.id === selectedCategory)
  const selectedUrgency = urgencyOptions.find((item) => item.id === reportedUrgency)
  const descriptionStatus = description.trim().length > 0 ? t('reportIssue.descriptionAdded') : t('reportIssue.noDescription')
  const helperMessage = selectedUrgency?.id === 'high'
    ? t('reportIssue.highHelper')
    : category?.helperKey ? t(category.helperKey) : t('reportIssue.defaultHelper')

  const priorityScore = useMemo(() => {
    if (!category || !selectedUrgency) {
      return 0
    }

    return Math.min(98, Math.max(35, category.score + selectedUrgency.modifier))
  }, [category, selectedUrgency])

  const aiSeverity = useMemo(() => {
    if (!category) {
      return 'Not estimated'
    }

    if (priorityScore >= 75) {
      return 'High Risk'
    }

    if (priorityScore >= 55) {
      return 'Medium Risk'
    }

    return 'Low Risk'
  }, [category, priorityScore])

  const reviewStatus = useMemo(() => {
    if (!category) {
      return t('reportIssue.reviewAwaiting')
    }

    if (priorityScore >= 80) {
      return t('reportIssue.reviewImmediate')
    }

    if (priorityScore >= 60) {
      return t('reportIssue.reviewRequired')
    }

    return t('reportIssue.reviewStandard')
  }, [category, priorityScore, t])

  const riskClass = aiSeverity === 'High Risk' ? 'risk-high' : aiSeverity === 'Medium Risk' ? 'risk-medium' : 'risk-low'
  const coordinateLabel = selectedCoordinates
    ? `${selectedCoordinates[0].toFixed(5)}, ${selectedCoordinates[1].toFixed(5)}`
    : ''
  const locationSummary = location.trim() || (coordinateLabel ? `${t('reportIssue.mapPoint')}: ${coordinateLabel}` : t('reportIssue.awaitingLocation'))

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!category || (!location.trim() && !selectedCoordinates) || !description.trim()) {
      setSuccessMessage('')
      setSubmitMessage('')
      setSubmittedReport(null)
      setValidationMessage(t('reportIssue.validation'))
      return
    }

    setValidationMessage('')
    setSuccessMessage('')
    setSubmitMessage(t('common.submittingReport'))
    setSubmittedReport(null)
    setIsSubmitting(true)

    const payload = {
      title: `${category.name} reported near ${locationSummary}`,
      category: category.name,
      description: description.trim(),
      locationName: location.trim() || 'Selected map point',
      region: 'Aktau',
      latitude: selectedCoordinates?.[0] || 43.6532,
      longitude: selectedCoordinates?.[1] || 51.1975,
      reportedUrgency: selectedUrgency?.name || 'Medium',
    }

    try {
      const data = await createReport(payload)
      const backendReport = normalizeReport(data.report)

      setSubmittedReport(backendReport)
      setSubmitMessage(t('reportIssue.successBackend'))
      setSuccessMessage(
        `${t('reportIssue.reportRouted')} ${backendReport.priorityScore}/100.`
      )
    } catch {
      setSubmittedReport({
        id: 'LOCAL-DEMO',
        category: category.name,
        severity: aiSeverity,
        priorityScore,
        department: category.department,
        status: 'Reported',
      })
      setSubmitMessage(t('reportIssue.successLocal'))
      setSuccessMessage(
        `${t('reportIssue.localPreview')} ${priorityScore}/100.`
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="report-page">
      <section className="report-hero">
        <p className="eyebrow">{t('reportIssue.label')}</p>
        <h1>{t('reportIssue.title')}</h1>
        <p>{t('reportIssue.subtitle')}</p>
        <div className="report-chips" aria-label="Report page status">
          <span>{t('reportIssue.chipDemo')}</span>
          <span>{t('reportIssue.chipSmart')}</span>
          <span>{t('reportIssue.chipCivil')}</span>
        </div>
      </section>

      <section className="report-workspace" aria-label="Report issue workspace">
        <form className="report-form-panel" onSubmit={handleSubmit}>
          <div className="report-panel-head">
            <div>
              <p className="monitor-kicker">{t('reportIssue.intake')}</p>
              <h2>{t('reportIssue.newReport')}</h2>
            </div>
            <span className="status-pill status-pill--live">{t('reportIssue.draft')}</span>
          </div>
          <p className="report-panel-copy">{t('reportIssue.panelCopy')}</p>

          <fieldset className="report-fieldset">
            <legend>{t('reportIssue.issueCategory')}</legend>
            <div className="category-selector">
              {categories.map((item) => {
                const Icon = item.icon
                return (
                  <button
                    className={`report-category ${selectedCategory === item.id ? 'is-selected selected' : ''}`}
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedCategory(item.id)}
                  >
                    <Icon aria-hidden="true" />
                    <i aria-hidden="true" />
                    <span>{getCategoryLabel(item.name, t)}</span>
                    <small>{t(item.labelKey)}</small>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <label className="report-input">
            <span><MapPin aria-hidden="true" />{t('common.location')}</span>
            <div className="input-shell">
              <input
                type="text"
                value={location}
                placeholder={t('reportIssue.locationPlaceholder')}
                onChange={(event) => setLocation(event.target.value)}
              />
            </div>
            <small>{t('reportIssue.locationHelp')}</small>
          </label>

          <label className="report-input">
            <span>{t('reportIssue.descriptionLabel')}</span>
            <textarea
              value={description}
              placeholder={t('reportIssue.descriptionPlaceholder')}
              rows="5"
              maxLength="300"
              onChange={(event) => setDescription(event.target.value.slice(0, 300))}
            />
            <em className="character-counter">{description.length} / 300 {t('reportIssue.characters')}</em>
            <small>{t('reportIssue.descriptionHelp')}</small>
          </label>

          <label
            className={`upload-mock ${isUploadDragging ? 'drag-over' : ''}`}
            onDragOver={(event) => {
              event.preventDefault()
              setIsUploadDragging(true)
            }}
            onDragLeave={() => setIsUploadDragging(false)}
            onDrop={(event) => {
              event.preventDefault()
              setIsUploadDragging(false)
              const droppedFile = event.dataTransfer.files?.[0]
              if (droppedFile && ['image/png', 'image/jpeg', 'image/jpg'].includes(droppedFile.type)) {
                setSelectedFile(droppedFile)
              }
            }}
          >
            <UploadCloud aria-hidden="true" />
            <span>{selectedFile?.name || t('reportIssue.upload')}</span>
            <small>{t('reportIssue.uploadHelp')}</small>
            <em>{t('reportIssue.photoHelp')}</em>
            {selectedFile && <strong>{t('reportIssue.evidenceAttached')}</strong>}
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
            />
          </label>

          <p className="smart-helper">{helperMessage}</p>

          <fieldset className="report-fieldset">
            <legend>{t('reportIssue.reportedUrgency')}</legend>
            <div className="urgency-selector">
              {urgencyOptions.map((item) => (
                <button
                  className={`urgency-button urgency-button--${item.id} ${reportedUrgency === item.id ? 'is-selected selected' : ''}`}
                  key={item.id}
                  type="button"
                  onClick={() => setReportedUrgency(item.id)}
                >
                  <span>{getUrgencyLabel(item.name, t)}</span>
                  <small>{t(item.descriptionKey)}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <button className="button button--primary report-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? t('common.submittingReport') : t('common.submitReport')}
          </button>
          {validationMessage && (
            <p className="report-warning">
              <AlertTriangle aria-hidden="true" />
              {validationMessage}
            </p>
          )}
          {successMessage && (
            <p className="report-success">
              <CheckCircle2 aria-hidden="true" />
              <span>
                <strong>{submitMessage || t('reportIssue.previewSuccess')}</strong>
                {successMessage}
              </span>
            </p>
          )}
          {submitMessage && !successMessage && (
            <p className="api-status">
              {submitMessage}
            </p>
          )}
          {submittedReport && (
            <div className="backend-confirmation">
              <div><span>{t('details.reportId')}</span><strong>{submittedReport.id}</strong></div>
              <div><span>{t('common.priorityScore')}</span><strong>{submittedReport.priorityScore}/100</strong></div>
              <div><span>{t('reportIssue.estimatedSeverity')}</span><strong>{getSeverityLabel(submittedReport.severity, t)}</strong></div>
              <div><span>{t('common.responsibleDepartment')}</span><strong>{getDepartmentLabel(submittedReport.department, t)}</strong></div>
            </div>
          )}
        </form>

        <aside className="classification-panel" aria-label="AI classification preview">
          <div className="report-panel-head">
            <div>
              <p className="eyebrow">{t('reportIssue.aiPreviewLabel')}</p>
              <h2>{t('reportIssue.aiPreviewTitle')}</h2>
            </div>
          </div>

          {!category ? (
            <div className="preview-empty">
              <Navigation aria-hidden="true" />
              <p>{t('reportIssue.emptyPreview')}</p>
            </div>
          ) : (
            <div className="preview-data">
              <div className="preview-data-row"><span>{t('reportIssue.detectedType')}</span><strong>{getCategoryLabel(category.name, t)}</strong></div>
              <div className="preview-data-row"><span>{t('reportIssue.infrastructureClass')}</span><strong>{t(category.labelKey)}</strong></div>
              <div className="preview-data-row"><span>{t('reportIssue.reportedUrgency')}</span><strong>{getUrgencyLabel(selectedUrgency?.name, t)}</strong></div>
              <div className="preview-data-row"><span>{t('reportIssue.estimatedSeverity')}</span><strong>{getSeverityLabel(aiSeverity, t)}</strong></div>
              <div className="preview-data-row"><span>{t('reportIssue.suggestedDepartment')}</span><strong>{getDepartmentLabel(category.department, t)}</strong></div>
              <div className="preview-data-row"><span>{t('reportIssue.reviewStatus')}</span><strong>{reviewStatus}</strong></div>
              <div className={`priority-preview ${riskClass}`}>
                <span>{t('common.priorityScore')}</span>
                <strong>{priorityScore}/100</strong>
                <i><b style={{ width: `${priorityScore}%` }} /></i>
                <p>{t('reportIssue.priorityNote')}</p>
              </div>
              <div className="preview-chips">
                <em className={`badge ${aiSeverity === 'High Risk' ? 'badge--critical' : aiSeverity === 'Medium Risk' ? 'badge--high' : 'badge--review'}`}>
                  {getSeverityLabel(aiSeverity, t)}
                </em>
                <em className="badge badge--review">{getDepartmentLabel(category.department, t)}</em>
                <em className="badge badge--review">{reviewStatus}</em>
              </div>
            </div>
          )}

          <div className="report-summary">
            <div className="panel-title">
              <span>{t('reportIssue.summary')}</span>
              <code>{t('reportIssue.frontendState')}</code>
            </div>
            <dl>
              <div className={`summary-row ${category ? 'filled' : ''}`}><dt>{t('common.category')}</dt><dd>{category ? getCategoryLabel(category.name, t) : t('reportIssue.notSelected')}</dd></div>
              <div className={`summary-row ${category ? 'filled' : ''}`}><dt>{t('reportIssue.infrastructureClass')}</dt><dd>{category ? t(category.labelKey) : t('reportIssue.notSelected')}</dd></div>
              <div className={`summary-row ${selectedUrgency ? 'filled' : ''}`}><dt>{t('reportIssue.reportedUrgency')}</dt><dd>{getUrgencyLabel(selectedUrgency?.name || 'Medium', t)}</dd></div>
              <div className={`summary-row ${location.trim() || selectedCoordinates ? 'filled' : ''}`}><dt>{t('common.location')}</dt><dd>{locationSummary}</dd></div>
              <div className={`summary-row ${selectedFile ? 'filled' : ''}`}><dt>{t('reportIssue.photoAttached')}</dt><dd>{selectedFile ? t('reportIssue.yes') : t('reportIssue.noPhoto')}</dd></div>
              <div className={`summary-row ${description.trim() ? 'filled' : ''}`}><dt>{t('common.description')}</dt><dd>{descriptionStatus}</dd></div>
              <div className={`summary-row ${category ? 'filled' : ''}`}><dt>{t('reportIssue.suggestedDepartment')}</dt><dd>{category ? getDepartmentLabel(category.department, t) : t('reportIssue.notSelected')}</dd></div>
              <div className={`summary-row ${category ? 'filled' : ''}`}><dt>{t('common.priorityScore')}</dt><dd>{category ? `${priorityScore}/100` : t('reportIssue.notEstimated')}</dd></div>
            </dl>
          </div>

          <div className="location-preview">
            <div className="panel-title">
              <span>{t('reportIssue.locationPreview')}</span>
              <code>{coordinateLabel || '43.6532N / 51.1975E'}</code>
            </div>
            <ReportLocationPicker coordinates={selectedCoordinates} onSelect={setSelectedCoordinates} />
            <div className="report-location-map__footer">
              <span>{location.trim() || t('reportIssue.clickMap')}</span>
              {selectedCoordinates && <button type="button" onClick={() => setSelectedCoordinates(null)}>{t('reportIssue.clearPoint')}</button>}
            </div>
          </div>
        </aside>
      </section>

      <section className="report-guidance">
        {guidance.map((item) => {
          const Icon = item.icon
          return (
            <article className="info-card" key={item.titleKey}>
              <span className="icon-wrap" aria-hidden="true"><Icon /></span>
              <h3>{t(item.titleKey)}</h3>
              <p>{t(item.descriptionKey)}</p>
            </article>
          )
        })}
      </section>

      <p className="report-note">
        {t('reportIssue.note')}
      </p>
    </main>
  )
}

export default ReportIssue
