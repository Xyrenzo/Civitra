const demoUserStorageKey = 'civitraDemoUser'

export function getStoredUser() {
  try {
    return JSON.parse(window.localStorage.getItem(demoUserStorageKey) || 'null')
  } catch {
    return null
  }
}

export function saveStoredUser(user) {
  if (!user) return null

  const normalizedUser = {
    ...user,
    fullName: user.fullName || user.name || 'Civitra Demo User',
    name: user.name || user.fullName || 'Civitra Demo User',
    role: user.role || 'Citizen',
    region: user.region || 'All Mangystau Region',
  }

  window.localStorage.setItem(demoUserStorageKey, JSON.stringify(normalizedUser))
  window.dispatchEvent(new CustomEvent('civitra-user-change', { detail: { user: normalizedUser } }))
  return normalizedUser
}

export function clearStoredUser() {
  window.localStorage.removeItem(demoUserStorageKey)
  window.dispatchEvent(new CustomEvent('civitra-user-change', { detail: { user: null } }))
}

export function isModeratorRole(role) {
  return ['Moderator', 'City Engineer', 'Department Admin'].includes(role)
}

export function getRoleLandingPath(role) {
  return isModeratorRole(role) ? '/moderator-dashboard.html' : '/index.html#home'
}

export function redirectByRole(user) {
  window.location.href = getRoleLandingPath(user?.role || 'Citizen')
}
