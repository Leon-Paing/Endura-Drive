import { useLayoutEffect, useRef } from 'react'
import './carScrollbar.css'

const clamp = (value) => Math.max(0, Math.min(1, value))
const scrollRange = () =>
  document.documentElement.scrollHeight - document.documentElement.clientHeight

export default function CarScrollbar() {
  const rail = useRef(null)
  const car = useRef(null)
  const grab = useRef(0)
  useLayoutEffect(() => {
    const track = rail.current
    const thumb = car.current
    let frame,
      travel = 0,
      range = 0,
      previous = 0
    function sync() {
      frame = 0
      const position = range > 0 ? clamp(window.scrollY / range) : 0
      thumb.style.transform = 'translate3d(0,' + position * travel + 'px,0)'
      const percent = Math.round(position * 100)
      if (percent !== Math.round(previous * 100))
        track.setAttribute('aria-valuenow', percent)
      const reverse = String(position < previous && position > 0)
      if (position !== previous && track.dataset.reverse !== reverse)
        track.dataset.reverse = reverse
      previous = position
    }
    function measure() {
      range = scrollRange()
      track.hidden = range <= 0
      travel = Math.max(0, track.clientHeight - thumb.offsetHeight)
      sync()
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(sync)
    }
    const observer = new ResizeObserver(measure)
    observer.observe(document.body)
    observer.observe(document.documentElement)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', measure)
    measure()
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', measure)
    }
  }, [])
  function seek(event) {
    const track = rail.current
    const distance = track.clientHeight - car.current.offsetHeight
    if (distance <= 0) return
    const offset =
      event.clientY - track.getBoundingClientRect().top - grab.current
    window.scrollTo(0, clamp(offset / distance) * scrollRange())
  }
  function start(event) {
    if (!event.isPrimary || event.button !== 0) return
    const thumb = car.current.getBoundingClientRect()
    grab.current = car.current.contains(event.target)
      ? event.clientY - thumb.top
      : thumb.height / 2
    event.currentTarget.setPointerCapture(event.pointerId)
    seek(event)
  }
  function keyboard(event) {
    const page = window.innerHeight * 0.85
    const moves = {
      ArrowUp: -48,
      ArrowDown: 48,
      PageUp: -page,
      PageDown: page,
      Home: -window.scrollY,
      End: scrollRange(),
    }
    if (!Object.hasOwn(moves, event.key)) return
    event.preventDefault()
    window.scrollBy(0, moves[event.key])
  }
  return (
    <div
      ref={rail}
      className="road-scroll"
      role="scrollbar"
      aria-label="Page position"
      aria-controls="root"
      aria-orientation="vertical"
      aria-valuemin="0"
      aria-valuemax="100"
      aria-valuenow="0"
      tabIndex={0}
      onKeyDown={keyboard}
      onPointerDown={start}
      onPointerMove={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) seek(event)
      }}
    >
      <div ref={car} className="road-car">
        <svg viewBox="0 0 32 64" aria-hidden="true">
          <defs>
            <linearGradient id="body-red">
              <stop stopColor="#840e0a" />
              <stop offset=".14" stopColor="#ff5441" />
              <stop offset=".32" stopColor="#ed2219" />
              <stop offset=".68" stopColor="#ed2219" />
              <stop offset=".86" stopColor="#ff5441" />
              <stop offset="1" stopColor="#840e0a" />
            </linearGradient>
            <linearGradient id="auto-glass" x2="0" y2="1">
              <stop stopColor="#0a0c11" />
              <stop offset="1" stopColor="#495361" />
            </linearGradient>
          </defs>
          <path fill="#050608" d="M2 9h28v12H2zM2 42h28v11H2z" />
          <path
            fill="url(#body-red)"
            stroke="#ff6856"
            strokeWidth=".7"
            d="M6 3Q16 1 26 3Q31 6 29 21L28 38Q32 55 25 60Q16 64 7 60Q0 55 4 38L3 21Q1 6 6 3Z"
          />
          <path
            fill="#171b22"
            d="M7 9h18l-3 10H10ZM5 22l4 8-4 9ZM27 22l-4 8 4 9Z"
          />
          <path
            fill="url(#auto-glass)"
            d="M9 31Q16 33 23 31L27 41Q16 45 5 41Z"
          />
          <path fill="#ff3424" d="M6 38 0 40v2l6-1ZM26 38l6 2v2l-6-1Z" />
          <path fill="#ffede3" d="M5 49l7 9-6-2ZM27 49l-7 9 6-2Z" />
          <path stroke="#111318" strokeWidth="3" d="M2 5h28M10 60h12" />
          <path stroke="#ffaf8a" strokeWidth="1.5" d="M5 7h6m10 0h6" />
        </svg>
      </div>
    </div>
  )
}
