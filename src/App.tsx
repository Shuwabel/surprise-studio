import { useEffect, useState } from 'react'
import { parseHash } from './lib/route'
import { Editor } from './pages/Editor'
import { Landing } from './pages/Landing'
import { FullPreview, SharedView } from './pages/Viewer'
import { ImagesProvider } from './state/images'

function useRoute() {
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const on = () => {
      setHash(window.location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return parseHash(hash)
}

export default function App() {
  const route = useRoute()
  return (
    <ImagesProvider>
      <a className="skip" href="#main" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      {route.name === 'home' && <Landing />}
      {route.name === 'edit' && <Editor key={route.id} templateId={route.id} />}
      {route.name === 'preview' && <FullPreview />}
      {route.name === 'view' && <SharedView token={route.token} />}
      {route.name === 'missing' && (
        <div className="notice">
          <h1>That page does not exist</h1>
          <a className="btn primary" href="#/">Back to the start</a>
        </div>
      )}
    </ImagesProvider>
  )
}
