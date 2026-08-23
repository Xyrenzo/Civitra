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

const categories = [
  {
    id: 'pothole',
    name: 'Pothole',
    label: 'Road surface defect',
    icon: TrafficCone,
    department: 'Road Maintenance',
    defaultSeverity: 'Medium Risk',
    score: 62,
    helper: 'Pothole reports help identify road surface defect clusters for maintenance prioritisation.',
  },
  {
    id: 'flooding',
    name: 'Flooding',
    label: 'Drainage risk',
    icon: Droplets,
    department: 'Drainage / Utilities',
    defaultSeverity: 'High Risk',
    score: 78,
    helper: 'Flooding reports may indicate drainage capacity or surface water management issues.',
  },
  {
    id: 'traffic-light',
    name: 'Broken traffic light',
    label: 'Signal fault',
    icon: AlertTriangle,
    department: 'Traffic Management',
    defaultSeverity: 'High Risk',
    score: 84,
    helper: 'Signal faults are routed to traffic management due to safety and flow risk.',
  },
  {
    id: 'road-sign',
    name: 'Damaged road sign',
    label: 'Transport asset damage',
    icon: Signpost,
    department: 'Transport Authority',
    defaultSeverity: 'Medium Risk',
    score: 56,
    helper: 'Damaged transport assets can reduce driver guidance and field visibility.',
  },
  {
    id: 'marking',
    name: 'Poor road marking',
    label: 'Lane visibility issue',
    icon: Route,
    department: 'Road Maintenance',
    defaultSeverity: 'Medium Risk',
    score: 58,
    helper: 'Poor road markings affect lane visibility and vulnerable road user safety.',
  },
  {
    id: 'junction',
    name: 'Dangerous junction',
    label: 'Traffic safety hotspot',
    icon: ShieldAlert,
    department: 'Road Safety Team',
    defaultSeverity: 'High Risk',
    score: 88,
    helper: 'Repeated reports at junctions can indicate a traffic safety hotspot.',
  },
]

const urgencyOptions = [
  { id: 'low', name: 'Low', description: 'Minor issue, low immediate risk', modifier: -10 },
  { id: 'medium', name: 'Medium', description: 'Visible risk or repeated issue', modifier: 0 },
  { id: 'high', name: 'High', description: 'Safety hazard or urgent repair required', modifier: 10 },
]

const guidance = [
  {
    title: 'Be specific',
    description: 'Include nearby junctions, road names, or landmarks.',
    icon: MapPin,
  },
  {
    title: 'Add photo evidence',
    description: 'Clear images help engineers verify the defect faster.',
    icon: Camera,
  },
  {
    title: 'Mark urgent risks',
    description: 'Use High urgency for hazards affecting pedestrians, traffic flow, or safety.',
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
  const descriptionStatus = description.trim().length > 0 ? 'Description added' : 'No description yet'
  const helperMessage = selectedUrgency?.id === 'high'
    ? 'High urgency should be used for hazards affecting traffic flow, pedestrians, or immediate safety.'
    : category?.helper || 'Select a category to preview engineering routing and infrastructure risk.'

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
      return 'Awaiting issue category'
    }

    if (priorityScore >= 80) {
      return 'Immediate review recommended'
    }

    if (priorityScore >= 60) {
      return 'Engineering review required'
    }

    return 'Standard maintenance queue'
  }, [category, priorityScore])

  const riskClass = aiSeverity === 'High Risk' ? 'risk-high' : aiSeverity === 'Medium Risk' ? 'risk-medium' : 'risk-low'
  const coordinateLabel = selectedCoordinates
    ? `${selectedCoordinates[0].toFixed(5)}, ${selectedCoordinates[1].toFixed(5)}`
    : ''
  const locationSummary = location.trim() || (coordinateLabel ? `Map point: ${coordinateLabel}` : 'Awaiting location')

  const handleSubmit = async (event) => {
    event.preventDefault()

    if (!category || (!location.trim() && !selectedCoordinates) || !description.trim()) {
      setSuccessMessage('')
      setSubmitMessage('')
      setSubmittedReport(null)
      setValidationMessage('Please complete category, location, and description before creating a report preview.')
      return
    }

    setValidationMessage('')
    setSuccessMessage('')
    setSubmitMessage('Submitting report...')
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
      setSubmitMessage('Report submitted successfully to Civitra backend.')
      setSuccessMessage(
        `Report ${backendReport.id} was routed to ${backendReport.department} with priority score ${backendReport.priorityScore}/100.`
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
      setSubmitMessage('Backend unavailable. Demo report preview is shown locally.')
      setSuccessMessage(
        `${category.name} report preview created for ${category.department} with priority score ${priorityScore}/100.`
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <main className="report-page">
      <section className="report-hero">
        <p className="eyebrow">[ CITIZEN INFRASTRUCTURE REPORT ]</p>
        <h1>Report an infrastructure issue.</h1>
        <p>
          Help city engineers identify road surface defects, drainage risks, and traffic safety hazards
          before they become larger failures.
        </p>
        <div className="report-chips" aria-label="Report page status">
          <span>Frontend demo</span>
          <span>Smart city reporting</span>
          <span>Civil engineering data</span>
        </div>
      </section>

      <section className="report-workspace" aria-label="Report issue workspace">
        <form className="report-form-panel" onSubmit={handleSubmit}>
          <div className="report-panel-head">
            <div>
              <p className="monitor-kicker">Citizen intake</p>
              <h2>New road asset report</h2>
            </div>
            <span className="status-pill status-pill--live">Draft</span>
          </div>
          <p className="report-panel-copy">
            Submit visible infrastructure defects with category, location, urgency, and supporting evidence.
          </p>

          <fieldset className="report-fieldset">
            <legend>Issue category</legend>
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
                    <span>{item.name}</span>
                    <small>{item.label}</small>
                  </button>
                )
              })}
            </div>
          </fieldset>

          <label className="report-input">
            <span><MapPin aria-hidden="true" />Location</span>
            <div className="input-shell">
              <input
                type="text"
                value={location}
                placeholder="Enter road name, postcode, or nearby landmark"
                onChange={(event) => setLocation(event.target.value)}
              />
            </div>
            <small>Use the nearest street, junction, or landmark so engineers can locate the issue accurately.</small>
          </label>

          <label className="report-input">
            <span>Issue description</span>
            <textarea
              value={description}
              placeholder="Describe the defect, nearby risks, traffic impact, or safety concern..."
              rows="5"
              maxLength="300"
              onChange={(event) => setDescription(event.target.value.slice(0, 300))}
            />
            <em className="character-counter">{description.length} / 300 characters</em>
            <small>Mention if the issue affects pedestrians, cyclists, traffic flow, school zones, bus routes, or drainage.</small>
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
            <span>{selectedFile?.name || 'Upload photo evidence'}</span>
            <small>PNG or JPG up to 10MB. Frontend preview only.</small>
            <em>Clear photos help engineers verify the issue faster.</em>
            {selectedFile && <strong>Evidence attached</strong>}
            <input
              type="file"
              accept="image/png,image/jpeg,image/jpg"
              onChange={(event) => setSelectedFile(event.target.files?.[0] || null)}
            />
          </label>

          <p className="smart-helper">{helperMessage}</p>

          <fieldset className="report-fieldset">
            <legend>Reported urgency</legend>
            <div className="urgency-selector">
              {urgencyOptions.map((item) => (
                <button
                  className={`urgency-button urgency-button--${item.id} ${reportedUrgency === item.id ? 'is-selected selected' : ''}`}
                  key={item.id}
                  type="button"
                  onClick={() => setReportedUrgency(item.id)}
                >
                  <span>{item.name}</span>
                  <small>{item.description}</small>
                </button>
              ))}
            </div>
          </fieldset>

          <button className="button button--primary report-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Submitting report...' : 'Submit report'}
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
                <strong>{submitMessage || 'Report preview created successfully.'}</strong>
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
              <div><span>Report ID</span><strong>{submittedReport.id}</strong></div>
              <div><span>Priority score</span><strong>{submittedReport.priorityScore}/100</strong></div>
              <div><span>AI estimated severity</span><strong>{submittedReport.severity}</strong></div>
              <div><span>Responsible department</span><strong>{submittedReport.department}</strong></div>
            </div>
          )}
        </form>

        <aside className="classification-panel" aria-label="AI classification preview">
          <div className="report-panel-head">
            <div>
              <p className="eyebrow">[ SIMULATED ENGINEERING ANALYSIS ]</p>
              <h2>AI classification preview</h2>
            </div>
          </div>

          {!category ? (
            <div className="preview-empty">
              <Navigation aria-hidden="true" />
              <p>Select an issue category to generate a simulated engineering preview.</p>
            </div>
          ) : (
            <div className="preview-data">
              <div><span>Detected issue type</span><strong>{category.name}</strong></div>
              <div><span>Infrastructure class</span><strong>{category.label}</strong></div>
              <div><span>Reported urgency</span><strong>{selectedUrgency?.name}</strong></div>
              <div><span>AI estimated severity</span><strong>{aiSeverity}</strong></div>
              <div><span>Suggested department</span><strong>{category.department}</strong></div>
              <div><span>Review status</span><strong>{reviewStatus}</strong></div>
              <div className={`priority-preview ${riskClass}`}>
                <span>Engineering priority score</span>
                <strong>{priorityScore}/100</strong>
                <i><b style={{ width: `${priorityScore}%` }} /></i>
                <p>This score combines issue type, reported urgency, and expected infrastructure risk.</p>
              </div>
              <div className="preview-chips">
                <em className={`badge ${aiSeverity === 'High Risk' ? 'badge--critical' : aiSeverity === 'Medium Risk' ? 'badge--high' : 'badge--review'}`}>
                  {aiSeverity}
                </em>
                <em className="badge badge--review">{category.department}</em>
                <em className="badge badge--review">{reviewStatus}</em>
              </div>
            </div>
          )}

          <div className="report-summary">
            <div className="panel-title">
              <span>Report summary</span>
              <code>frontend state</code>
            </div>
            <dl>
              <div className={category ? 'filled' : ''}><dt>Category</dt><dd>{category?.name || 'Not selected'}</dd></div>
              <div className={category ? 'filled' : ''}><dt>Infrastructure class</dt><dd>{category?.label || 'Not selected'}</dd></div>
              <div className={selectedUrgency ? 'filled' : ''}><dt>Reported urgency</dt><dd>{selectedUrgency?.name || 'Medium'}</dd></div>
              <div className={location.trim() || selectedCoordinates ? 'filled' : ''}><dt>Location</dt><dd>{locationSummary}</dd></div>
              <div className={selectedFile ? 'filled' : ''}><dt>Photo attached</dt><dd>{selectedFile ? 'Yes' : 'No photo attached'}</dd></div>
              <div className={description.trim() ? 'filled' : ''}><dt>Description</dt><dd>{descriptionStatus}</dd></div>
              <div className={category ? 'filled' : ''}><dt>Suggested department</dt><dd>{category?.department || 'Not selected'}</dd></div>
              <div className={category ? 'filled' : ''}><dt>Priority score</dt><dd>{category ? `${priorityScore}/100` : 'Not estimated'}</dd></div>
            </dl>
          </div>

          <div className="location-preview">
            <div className="panel-title">
              <span>Location preview</span>
              <code>{coordinateLabel || '43.6532N / 51.1975E'}</code>
            </div>
            <ReportLocationPicker coordinates={selectedCoordinates} onSelect={setSelectedCoordinates} />
            <div className="report-location-map__footer">
              <span>{location.trim() || 'Click the map to select an exact location'}</span>
              {selectedCoordinates && <button type="button" onClick={() => setSelectedCoordinates(null)}>Clear point</button>}
            </div>
          </div>
        </aside>
      </section>

      <section className="report-guidance">
        {guidance.map((item) => {
          const Icon = item.icon
          return (
            <article className="info-card" key={item.title}>
              <span className="icon-wrap" aria-hidden="true"><Icon /></span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          )
        })}
      </section>

      <p className="report-note">
        Reports submitted through Civitra support infrastructure asset monitoring, maintenance prioritisation,
        and safer city planning.
      </p>
    </main>
  )
}

export default ReportIssue
