import { useEffect, useMemo, useState } from 'react'
import { createTranslator, getInitialLanguage } from './language'

export function useLanguage() {
  const [language, setLanguage] = useState(getInitialLanguage)

  useEffect(() => {
    const handleLanguageChange = (event) => {
      if (event.detail?.language) {
        setLanguage(event.detail.language)
      }
    }

    window.addEventListener('civitra-language-change', handleLanguageChange)
    return () => window.removeEventListener('civitra-language-change', handleLanguageChange)
  }, [])

  const t = useMemo(() => createTranslator(language), [language])

  return { language, t }
}
