import Tachometer from '../atmosphere/Tachometer'
import { models } from './models'
import { useSearchParams } from 'react-router-dom'
import P from 'prop-types'
import { FiPlay, FiSquare } from 'react-icons/fi'
import { garageProps } from '../garage/garageProps'
import { useState, useRef, useEffect, useLayoutEffect } from 'react'
import {
  FiHeart,
  FiRotateCcw,
  FiPlus,
  FiMinus,
  FiSun,
  FiArrowDown,
} from 'react-icons/fi'
import { Action } from '../../shared/ui'
import './showroom.css'
const start = -0.97
export default function Showroom({ garage }) {
  const [params] = useSearchParams()
  const initial = Math.max(
    0,
    models.findIndex((m) => m.id === params.get('car')),
  )
  const [index, setIndex] = useState(0)
  const track = useRef(null)
  const progress = useRef(0)
  const first = useRef(true)
  const [staticView, setStatic] = useState(
    () =>
      matchMedia('(prefers-reduced-motion: reduce)').matches ||
      !!navigator.connection?.saveData ||
      !window.WebGL2RenderingContext,
  )
  function select(i) {
    if (staticView) {
      setIndex(order.indexOf(i))
      return
    }
    const section = track.current
    const step =
      (section.offsetHeight - section.firstElementChild.offsetHeight) /
      models.length
    window.scrollTo(0, Math.ceil(i * step))
  }
  useLayoutEffect(() => {
    if (staticView) return
    const section = track.current
    function sync() {
      const stage = section.firstElementChild
      const step = (section.offsetHeight - stage.offsetHeight) / models.length
      if (step <= 0) return
      const position = Math.min(
        models.length - 0.001,
        Math.max(0, window.scrollY / step),
      )
      const i = Math.floor(position)
      progress.current = position - i
      if (i !== 0) first.current = false
      setIndex(i)
      section.style.setProperty('--progress', position / models.length)
    }
    window.addEventListener('scroll', sync, { passive: true })
    window.addEventListener('resize', sync)
    sync()
    return () => {
      window.removeEventListener('scroll', sync)
      window.removeEventListener('resize', sync)
    }
  }, [staticView, initial])
  const order = models.map((_, i) => (i + initial) % models.length)
  const active = order[index]
  return (
    <div
      className={'tour' + (staticView ? ' single' : '')}
      style={{ '--cars': models.length }}
      ref={track}
    >
      <Viewer
        model={models[active]}
        enter={first.current}
        garage={garage}
        progress={progress}
        onFallback={setStatic}
        select={(id) => {
          first.current = false
          const i = models.findIndex((m) => m.id === id)
          select(staticView ? i : order.indexOf(i))
        }}
      />
    </div>
  )
}
function Viewer({
  model: requested,
  garage,
  select,
  progress,
  enter,
  onFallback,
}) {
  const [displayed, setDisplayed] = useState(requested)
  const [failed, setFailed] = useState(null)
  const model = displayed
  const overlay = useRef(null)
  const marker = useRef(null)
  const [inspect, setInspect] = useState(false)
  const [film, setFilm] = useState(false)
  const [status, setStatus] = useState('loading')
  const canvas = useRef()
  const state = useRef({
    model,
    tour: true,
    requested,
    blendFrom(source) {
      const layer = overlay.current
      if (!layer) return
      layer.getAnimations().forEach((animation) => animation.cancel())
      layer.width = source.width
      layer.height = source.height
      layer.getContext('2d').drawImage(source, 0, 0)
      layer.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 300,
        easing: 'ease-out',
      })
    },
    enter,
    get progress() {
      return progress.current
    },
    placeMarker(x, y) {
      if (marker.current) {
        marker.current.style.left = Math.min(94, Math.max(6, x)) + '%'
        marker.current.style.top = y + '%'
      }
    },
    angle: start,
    tilt: 0,
    zoom: 1,
    color: model.color,
  })
  const view = state.current
  useLayoutEffect(() => {
    view.requested = requested
    view.activate = (next) => {
      view.color = next.color
      setInspect(false)
      setDisplayed(next)
    }
  }, [view, requested])
  useEffect(() => {
    if (status === 'fallback') {
      view.activate(requested)
      return
    }
    if (status !== 'ready' || failed === requested) return
    if (view.model === requested) return
    let cancelled = false
    const timer = setTimeout(() => {
      view.switchVehicle(requested).catch(() => {
        if (!cancelled) setFailed(requested)
      })
    }, 60)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [view, requested, status, failed])
  // Decode only the next car while the current one is already visible.
  useEffect(() => {
    if (
      status !== 'ready' ||
      requested !== displayed ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return
    const next = models[models.indexOf(displayed) + 1]
    if (!next) return
    const timer = setTimeout(() => view.prepare?.(next).catch(() => {}), 800)
    return () => clearTimeout(timer)
  }, [view, requested, displayed, status])
  function change(values) {
    if (film && ('angle' in values || 'zoom' in values)) {
      setFilm(false)
      view.film = false
    }
    Object.assign(view, values)
    view.wake?.()
  }
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    if (!navigator.connection?.saveData && window.WebGL2RenderingContext) {
      import('./studio')
        .then(({ studio }) => {
          if (!signal.aborted)
            return studio(canvas.current, view, signal, () =>
              setStatus('ready'),
            )
        })
        .catch(() => {
          if (!signal.aborted) setStatus('fallback')
        })
    } else setStatus('fallback')
    return () => controller.abort()
  }, [view])
  useEffect(() => {
    if (status === 'fallback') onFallback(true)
  }, [status, onFallback])
  function rotate(e) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
    change({
      angle: view.angle + (e.clientX - view.x) * 0.009,
      tilt: Math.min(
        0.43,
        Math.max(-0.09, view.tilt + (e.clientY - view.y) * 0.003),
      ),
      x: e.clientX,
      y: e.clientY,
    })
  }
  const saved = garage.showroom.includes(model.id)
  return (
    <section
      style={{ '--glow': model.accent || model.color }}
      data-enter={enter}
      data-car={model.id}
      className={film ? 'hero film' : 'hero'}
      data-status={status}
    >
      {status === 'ready' && (
        <button
          className="filmButton"
          aria-pressed={film}
          onClick={() => {
            change({ film: !film })
            setFilm(!film)
          }}
        >
          {film ? (
            <>
              <FiSquare />
              Exit film
            </>
          ) : (
            <>
              <FiPlay />
              Play film
            </>
          )}
        </button>
      )}
      {enter && status === 'ready' && (
        <div aria-hidden="true" className="emblem">
          <img src="/mark.svg" alt="" />
          Endura Drive
        </div>
      )}
      <div className="title">
        <small>Showroom / 0{models.indexOf(model) + 1}</small>
        <b>{model.brand}</b>
        <h1>{model.name}</h1>
        <p className="motor">
          {model.engine} <span /> {model.power} PS
        </p>
      </div>
      <div className="stage">
        <picture>
          <source
            media="(min-width:800px)"
            srcSet={'/bays/' + model.id + '.webp'}
          />
          <img
            alt={model.brand + ' ' + model.name}
            src={
              model.id === 'ferrari' ? '/poster.webp' : '/' + model.id + '.webp'
            }
          />
        </picture>
        <canvas
          ref={canvas}
          aria-label={model.name + '. Use arrow keys to rotate.'}
          tabIndex={status === 'ready' ? 0 : -1}
          onKeyDown={(e) => {
            if (['ArrowLeft', 'ArrowRight'].includes(e.key))
              change({
                angle: view.angle + (e.key === 'ArrowLeft' ? -0.3 : 0.3),
              })
          }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId)
            if (film) change({ angle: start })
            view.x = e.clientX
            view.y = e.clientY
          }}
          onPointerMove={rotate}
        />
        <canvas className="outgoing-frame" ref={overlay} aria-hidden="true" />
      </div>
      {status === 'loading' &&
        (enter ? (
          <Tachometer />
        ) : (
          <div className="drag" role="status">
            Preparing 3D view…
          </div>
        ))}
      {status === 'ready' && !film && (
        <div className="hotspot" ref={marker}>
          <button
            aria-label="Engine specifications"
            aria-expanded={inspect}
            onClick={() => setInspect(!inspect)}
          >
            {inspect ? '−' : '+'}
          </button>
          {inspect && (
            <div className="callout">
              <small>{model.layout}</small>
              <b>{model.engine}</b>
              <div>{model.power} PS · Peak power</div>
            </div>
          )}
        </div>
      )}
      {status === 'fallback' && <div className="drag">Showroom preview</div>}
      {status === 'ready' && (
        <>
          <div className="tools">
            {[
              [
                FiPlus,
                'Zoom in',
                () => change({ zoom: Math.min(1.28, view.zoom + 0.1) }),
              ],
              [
                FiMinus,
                'Zoom out',
                () => change({ zoom: Math.max(0.72, view.zoom - 0.1) }),
              ],
              [FiSun, 'Toggle lighting', () => change({ light: !view.light })],
              [
                FiRotateCcw,
                'Reset view',
                () => change({ angle: start, tilt: 0, zoom: 1, light: false }),
              ],
              [
                FiHeart,
                saved ? 'Remove from garage' : 'Save car to garage',
                () => garage.toggleModel(model.id),
              ],
            ].map(([Icon, title, click]) => (
              <button
                key={title}
                title={title}
                aria-label={title}
                onClick={click}
              >
                <Icon
                  fill={Icon === FiHeart && saved ? 'var(--red)' : 'none'}
                />
              </button>
            ))}
          </div>
          <div className="drag">
            <FiArrowDown />
            {failed === requested && requested !== displayed
              ? 'Model unavailable · Choose another car'
              : 'Scroll to tour · Drag to rotate'}
          </div>
        </>
      )}
      <div className="dashboard">
        <div className="lineup" aria-label="Showroom cars">
          {models.map((item, index) => (
            <button
              key={item.id}
              aria-label={item.brand + ' ' + item.name}
              aria-pressed={item.id === model.id}
              onClick={() => {
                setFailed(null)
                select(item.id)
              }}
            >
              <span>0{index + 1}</span>
              {item.short}
            </button>
          ))}
        </div>
        <Action to="/stocks">Explore inventory</Action>
      </div>
    </section>
  )
}

Showroom.propTypes = garageProps

Viewer.propTypes = {
  ...garageProps,
  model: P.object.isRequired,
  progress: P.object.isRequired,
  enter: P.bool,
  onFallback: P.func.isRequired,
  select: P.func.isRequired,
}
