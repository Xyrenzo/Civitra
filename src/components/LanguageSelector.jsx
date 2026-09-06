import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  applyDocumentTranslations,
  createLanguageOptions,
  getInitialLanguage,
  setActiveLanguage,
} from '../i18n/language'

function LanguageSelector() {
  const options = createLanguageOptions()
  const [language, setLanguage] = useState(getInitialLanguage)
  const [isOpen, setIsOpen] = useState(false)
  const selectorRef = useRef(null)
  const activeOption = options.find((option) => option.code === language) || options[0]

  useEffect(() => {
    applyDocumentTranslations(language)
  }, [language])

  useEffect(() => {
    const handleClickAway = (event) => {
      if (!selectorRef.current?.contains(event.target)) {
        setIsOpen(false)
      }
    }

    const handleLanguageChange = (event) => {
      if (event.detail?.language) {
        setLanguage(event.detail.language)
      }
    }

    document.addEventListener('click', handleClickAway)
    window.addEventListener('civitra-language-change', handleLanguageChange)

    return () => {
      document.removeEventListener('click', handleClickAway)
      window.removeEventListener('civitra-language-change', handleLanguageChange)
    }
  }, [])

  const chooseLanguage = (code) => {
    setLanguage(setActiveLanguage(code))
    setIsOpen(false)
  }

  return (
    <div className="language-selector" ref={selectorRef}>
      <button
        className="language-selector__button"
        type="button"
        aria-label="Select language"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <span>{activeOption.flag}</span>
        <strong>{activeOption.shortLabel}</strong>
      </button>
      {isOpen && (
        <div className="language-selector__menu">
          {options.map((option) => (
            <button
              className={option.code === language ? 'is-active' : ''}
              key={option.code}
              type="button"
              onClick={() => chooseLanguage(option.code)}
            >
              <span>{option.flag}</span>
              <strong>{option.shortLabel}</strong>
              <em>{option.label}</em>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export function mountLanguageSelector() {
  const mountNode = document.getElementById('language-nav-root')

  if (mountNode) {
    createRoot(mountNode).render(<LanguageSelector />)
  }
}

export default LanguageSelector
