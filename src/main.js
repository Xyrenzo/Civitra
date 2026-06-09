import gsap from 'gsap'

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
const useStaticBackground = window.matchMedia('(max-width: 1060px)').matches || reduceMotion
const scrollStorageKey = 'civitra-scroll-y'

if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual'
}

function initCityScene() {
  const canvas = document.querySelector('#city-scene')

  if (!canvas || useStaticBackground) {
    return
  }

  const context = canvas.getContext('2d')
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.6)
  let width = 0
  let height = 0
  let frame = 0

  const resize = () => {
    const rect = canvas.getBoundingClientRect()
    width = rect.width
    height = rect.height
    canvas.width = Math.floor(width * pixelRatio)
    canvas.height = Math.floor(height * pixelRatio)
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
  }

  const drawLine = (fromX, fromY, toX, toY, alpha = 0.18) => {
    context.strokeStyle = `rgba(126, 206, 247, ${alpha})`
    context.lineWidth = 1
    context.beginPath()
    context.moveTo(fromX, fromY)
    context.lineTo(toX, toY)
    context.stroke()
  }

  const drawBuilding = (x, y, buildingHeight, alpha = 0.55) => {
    const buildingWidth = 16
    context.fillStyle = `rgba(22, 54, 96, ${alpha})`
    context.strokeStyle = 'rgba(126, 206, 247, 0.18)'
    context.lineWidth = 1
    context.fillRect(x, y - buildingHeight, buildingWidth, buildingHeight)
    context.strokeRect(x, y - buildingHeight, buildingWidth, buildingHeight)
    context.fillStyle = 'rgba(45, 156, 219, 0.16)'
    context.fillRect(x, y - buildingHeight, buildingWidth, 3)
  }

  const render = () => {
    context.clearRect(0, 0, width, height)

    const drift = reduceMotion ? 0 : Math.sin(frame / 140) * 4
    const originX = width * 0.5 + drift
    const originY = height * 0.66

    for (let i = -6; i <= 6; i += 1) {
      drawLine(originX - 260, originY + i * 22, originX + 260, originY + i * 22, 0.12)
      drawLine(originX + i * 38, originY - 150, originX + i * 38, originY + 140, 0.1)
    }

    drawLine(originX - 230, originY + 74, originX + 230, originY - 82, 0.28)
    drawLine(originX - 210, originY - 28, originX + 210, originY + 46, 0.2)

    const buildings = [
      [-160, 30, 42],
      [-92, -36, 68],
      [-18, 44, 54],
      [62, -18, 78],
      [136, 20, 46],
      [178, -68, 58],
    ]

    buildings.forEach(([x, y, buildingHeight], index) => {
      drawBuilding(originX + x, originY + y, buildingHeight, 0.45 + index * 0.035)
    })

    context.fillStyle = 'rgba(45, 156, 219, 0.52)'
    ;[
      [originX - 210, originY - 28],
      [originX - 18, originY + 44],
      [originX + 136, originY + 20],
      [originX + 178, originY - 68],
    ].forEach(([x, y]) => {
      context.beginPath()
      context.arc(x, y, 2.5, 0, Math.PI * 2)
      context.fill()
    })

    frame += 1
    requestAnimationFrame(render)
  }

  resize()
  window.addEventListener('resize', resize)
  render()
}

function initAnimations() {
  if (reduceMotion) {
    document.querySelectorAll('.reveal').forEach((element) => {
      element.classList.add('revealed')
    })
    return
  }

  gsap.from('.nav', {
    opacity: 0,
    y: -12,
    duration: 0.55,
    ease: 'power3.out',
  })
}

function initNavbarState() {
  const nav = document.querySelector('.nav')

  if (!nav) {
    return
  }

  const updateNavbarState = () => {
    nav.classList.toggle('scrolled', window.scrollY > 12)
  }

  updateNavbarState()
  window.addEventListener('scroll', updateNavbarState, { passive: true })
}

function initActiveNavigation() {
  const navLinks = [...document.querySelectorAll('.nav__links a')]
  const navTargetIds = new Set(navLinks.map((link) => link.getAttribute('href')?.slice(1)))

  if (navLinks.length === 0) {
    return
  }

  const setActiveLink = (activeId) => {
    navLinks.forEach((link) => {
      link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`)
    })
  }

  const getSectionContent = (section) => {
    return (
      section.querySelector('.card-grid') ||
      section.querySelector('.heatmap-layout') ||
      section.querySelector('.future-panel') ||
      section.querySelector('.monitor-card') ||
      section.querySelector('.section__inner') ||
      section
    )
  }

  const isSectionContentVisible = (section) => {
    if (section.id === 'workflow') {
      const rect = section.getBoundingClientRect()
      return rect.top < window.innerHeight * 0.75 && rect.bottom > window.innerHeight * 0.22
    }

    const content = getSectionContent(section)
    const rect = content.getBoundingClientRect()
    const viewportHeight = window.innerHeight
    const visibleTop = Math.max(rect.top, 0)
    const visibleBottom = Math.min(rect.bottom, viewportHeight)
    const visibleHeight = Math.max(0, visibleBottom - visibleTop)
    const requiredVisibility = Math.min(rect.height, viewportHeight) * 0.42

    return visibleHeight >= requiredVisibility && rect.top < viewportHeight * 0.72
  }

  const updateActiveLink = () => {
    const visibleSections = [...document.querySelectorAll('main section, footer')]
      .filter((section) => section.id && navTargetIds.has(section.id) && isSectionContentVisible(section))
      .map((section) => {
        const rect = getSectionContent(section).getBoundingClientRect()
        return {
          id: section.id,
          distanceFromCenter: Math.abs(rect.top + rect.height / 2 - window.innerHeight / 2),
        }
      })
      .sort((a, b) => a.distanceFromCenter - b.distanceFromCenter)

    if (visibleSections.length === 0) {
      setActiveLink(null)
      return
    }

    setActiveLink(visibleSections[0].id)
  }

  let ticking = false

  const requestUpdate = () => {
    if (ticking) {
      return
    }

    window.requestAnimationFrame(() => {
      updateActiveLink()
      ticking = false
    })
    ticking = true
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      link.blur()
      requestUpdate()
    })
  })

  updateActiveLink()
  window.addEventListener('scroll', requestUpdate, { passive: true })
  window.addEventListener('resize', requestUpdate)
  window.addEventListener('load', requestUpdate)
}

function initScrollMemory() {
  const savedScrollY = Number(sessionStorage.getItem(scrollStorageKey))
  let isRestoringScroll = Number.isFinite(savedScrollY) && savedScrollY > 0

  const saveScrollPosition = () => {
    if (isRestoringScroll) {
      return
    }

    sessionStorage.setItem(scrollStorageKey, String(Math.round(window.scrollY)))
  }

  const restoreScrollPosition = () => {
    if (!Number.isFinite(savedScrollY) || savedScrollY <= 0) {
      document.documentElement.classList.remove('is-restoring-scroll')
      return
    }

    window.scrollTo(0, savedScrollY)
  }

  const revealPage = () => {
    document.documentElement.classList.remove('is-restoring-scroll')
  }

  let ticking = false

  const requestSave = () => {
    if (ticking) {
      return
    }

    window.requestAnimationFrame(() => {
      saveScrollPosition()
      ticking = false
    })
    ticking = true
  }

  restoreScrollPosition()
  window.addEventListener('load', restoreScrollPosition)
  window.addEventListener('pageshow', restoreScrollPosition)
  setTimeout(restoreScrollPosition, 80)
  setTimeout(restoreScrollPosition, 250)
  setTimeout(restoreScrollPosition, 600)
  requestAnimationFrame(() => {
    restoreScrollPosition()
    revealPage()
  })
  setTimeout(() => {
    isRestoringScroll = false
    saveScrollPosition()
    revealPage()
  }, 750)

  window.addEventListener('scroll', requestSave, { passive: true })
  window.addEventListener('pagehide', saveScrollPosition)
  window.addEventListener('beforeunload', saveScrollPosition)
}

export function initCivitraUi() {
  initScrollMemory()
  initCityScene()
  initAnimations()
  initActiveNavigation()
  initNavbarState()
}
