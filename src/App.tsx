import DesignPreview from './features/design-preview/DesignPreview'
import StyleValidation from './features/design-preview/StyleValidation'
import PreviewGuide from './features/design-preview/PreviewGuide'
import TopBarShowcase from './components/layout/TopBarShowcase'
import './App.css'

export default function App() {
  const params = new URLSearchParams(window.location.search)
  if (params.has('layout')) {
    params.delete('layout')
    const next = params.toString()
    window.history.replaceState({}, '', `${window.location.pathname}${next ? `?${next}` : ''}${window.location.hash}`)
  }
  const preview = params.get('design-preview') === '1'
  const topbar = params.get('topbar') === '1'
  const validation = params.get('style-validation') === '1'
  const guide = params.get('preview-guide') === '1'
  return guide ? <PreviewGuide /> : validation ? <StyleValidation /> : topbar ? <TopBarShowcase /> : preview ? <DesignPreview /> : <WorkspaceApp />
}
import WorkspaceApp from './features/workspace/WorkspaceApp'
