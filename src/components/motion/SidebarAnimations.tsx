import { ReactNode, CSSProperties } from 'react'
import './SidebarAnimations.css'

interface SidebarItemProps {
  children: ReactNode
  onClick?: () => void
  delay?: number
}

export function SidebarItem({ children, onClick, delay = 0 }: SidebarItemProps) {
  const style: CSSProperties = {
    animationDelay: `${delay}s`,
  }

  return (
    <div
      className="sidebar-item-animate"
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

interface StaggerContainerProps {
  children: ReactNode
}

export function StaggerContainer({ children }: StaggerContainerProps) {
  return (
    <div className="stagger-container">
      {children}
    </div>
  )
}
