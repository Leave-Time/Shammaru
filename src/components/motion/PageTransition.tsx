import { ReactNode, useEffect, useState } from 'react'
import './PageTransition.css'

interface PageTransitionProps {
  children: ReactNode
  pageKey: string
  mode?: 'fade' | 'slide' | 'scale'
}

export function PageTransition({ children, pageKey, mode = 'fade' }: PageTransitionProps) {
  const [displayKey, setDisplayKey] = useState(pageKey)
  const [isTransitioning, setIsTransitioning] = useState(false)

  useEffect(() => {
    if (pageKey !== displayKey) {
      setIsTransitioning(true)
      const timer = setTimeout(() => {
        setDisplayKey(pageKey)
        setIsTransitioning(false)
      }, 150)
      return () => clearTimeout(timer)
    }
  }, [pageKey, displayKey])

  return (
    <div
      key={displayKey}
      className={`page-transition page-transition-${mode} ${isTransitioning ? 'page-transition-exit' : 'page-transition-enter'}`}
      style={{ width: '100%', height: '100%' }}
    >
      {children}
    </div>
  )
}
