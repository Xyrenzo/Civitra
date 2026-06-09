import React, { useEffect, useState } from 'react'
import ReportIssue from './pages/ReportIssue.jsx'
import { initCivitraUi } from './main.js'

function App() {
  const [page, setPage] = useState(() => (window.location.hash === '#report-issue' ? 'report' : 'home'))

  useEffect(() => {
    initCivitraUi()
  }, [])

  useEffect(() => {
    const body = document.body
    body.classList.toggle('is-report-page', page === 'report')

    document.querySelectorAll('.nav__links a').forEach((link) => {
      const isReportLink = link.dataset.page === 'report'
      const isHomeLink = link.dataset.page === 'home'
      link.classList.toggle('is-active', (page === 'report' && isReportLink) || (page === 'home' && isHomeLink))
    })

    if (page === 'report') {
      window.history.replaceState(null, '', '#report-issue')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    return () => {
      body.classList.remove('is-report-page')
    }
  }, [page])

  useEffect(() => {
    const handleNavigation = (event) => {
      const link = event.target.closest('a[data-page]')

      if (!link) {
        return
      }

      if (link.dataset.page === 'report') {
        event.preventDefault()
        setPage('report')
        return
      }

      if (link.dataset.page === 'home') {
        if (document.body.classList.contains('is-report-page')) {
          event.preventDefault()
          const targetHash = link.getAttribute('href') || '#home'
          setPage('home')
          requestAnimationFrame(() => {
            window.history.replaceState(null, '', targetHash)
            document.querySelector(targetHash)?.scrollIntoView({ behavior: 'smooth' })
          })
          return
        }

        setPage('home')
      }
    }

    const handleHashChange = () => {
      if (window.location.hash === '#report-issue') {
        setPage('report')
      }
    }

    document.addEventListener('click', handleNavigation)
    window.addEventListener('hashchange', handleHashChange)

    return () => {
      document.removeEventListener('click', handleNavigation)
      window.removeEventListener('hashchange', handleHashChange)
    }
  }, [])

  return page === 'report' ? <ReportIssue /> : null
}

export default App
