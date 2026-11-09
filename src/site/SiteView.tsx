import { useEffect, useRef } from 'react'
import { initSiteRuntime } from '../lib/runtime'
import { Site, type SiteProps } from './Site'

/** Renders the page and runs the same countdown, animation and RSVP behaviour as a downloaded file. */
export function SiteView(props: Omit<SiteProps, 'now'>) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    return el ? initSiteRuntime(el) : undefined
  }, [])
  return (
    <div ref={ref} className="site-view">
      <Site {...props} />
    </div>
  )
}
