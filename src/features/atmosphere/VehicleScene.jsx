import { useEffect, useRef, useState } from 'react'
import P from 'prop-types'
import { models } from '../showroom/models'
import Tachometer from './Tachometer'
export default function VehicleScene({ blueprint = false }) {
  const canvas = useRef(null)
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    const fallback = () => {
      if (!signal.aborted) setStatus('fallback')
    }
    if (
      !navigator.connection?.saveData &&
      window.WebGL2RenderingContext &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const state = {
        model: models[0],
        color: '#e91e14',
        angle: -1.02,
        zoom: 1,
        tilt: 0,
        blueprint,
        cinematic: !blueprint,
      }
      import('../showroom/studio')
        .then(({ studio }) => {
          if (!signal.aborted)
            return studio(canvas.current, state, signal, () =>
              setStatus('ready'),
            )
        })
        .catch(fallback)
    } else fallback()
    return () => controller.abort()
  }, [blueprint])
  return (
    <div
      className={blueprint ? 'vehicle-scene blueprint' : 'vehicle-scene reel'}
      aria-hidden="true"
    >
      {status === 'loading' && <Tachometer />}
      {status === 'fallback' ? (
        <img src="/poster.webp" alt="" />
      ) : (
        <canvas ref={canvas} />
      )}
    </div>
  )
}
VehicleScene.propTypes = { blueprint: P.bool }
