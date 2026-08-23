const API_BASE_URL = 'http://localhost:8080'

async function requestJSON(path, options = {}) {
  let response

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })
  } catch {
    throw new Error('Civitra backend is unavailable')
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    throw new Error(data?.error || `Civitra API request failed with status ${response.status}`)
  }

  return data
}

export function normalizeReport(report) {
  if (!report) {
    return null
  }

  const latitude = report.location?.latitude ?? report.coordinates?.[0] ?? 43.6532
  const longitude = report.location?.longitude ?? report.coordinates?.[1] ?? 51.1975

  return {
    ...report,
    id: report.id,
    locationName: report.locationName || report.location?.name || 'Aktau infrastructure report',
    region: report.region || report.location?.region || 'Aktau',
    coordinates: [latitude, longitude],
    aiConfidence: report.ai?.confidence,
    aiReviewNote: report.ai?.reviewNote,
  }
}

export async function getReports(filters = {}) {
  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value && value !== 'All') {
      params.set(key, value)
    }
  })

  const query = params.toString()
  return requestJSON(`/api/reports${query ? `?${query}` : ''}`)
}

export async function getReportById(id) {
  return requestJSON(`/api/reports/${encodeURIComponent(id)}`)
}

export async function createReport(payload) {
  return requestJSON('/api/reports', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function updateReportStatus(id, status) {
  return requestJSON(`/api/reports/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}

export async function getHeatmapAnalytics(filters = {}) {
  const params = new URLSearchParams()

  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value)
    }
  })

  const query = params.toString()
  return requestJSON(`/api/analytics/heatmap${query ? `?${query}` : ''}`)
}

export async function loginDemo(payload) {
  return requestJSON('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function signupDemo(payload) {
  return requestJSON('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function googleDemo(payload) {
  return requestJSON('/api/auth/google-demo', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}
