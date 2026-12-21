import { useLocation, matchPath } from 'react-router-dom'
import { useEffect, useRef } from 'react'
import { catalog } from '../inventory/catalog'
import './atmosphere.css'

const paint = {
  White: '#c8dfff',
  Black: '#8b99b1',
  Blue: '#257aff',
  Green: '#18d886',
  Gray: '#a4b8cc',
  Orange: '#ff781e',
  Yellow: '#ffd045',
  Red: '#ff253a',
}

function PointerLight() {
  const light = useRef(null)
  useEffect(() => {
    const query = matchMedia(
      '(pointer:fine) and (prefers-reduced-motion:no-preference)',
    )
    const node = light.current
    let current
    function clear() {
      if (!current && node.style.opacity !== '1') return
      current?.style.removeProperty('--mx')
      current?.style.removeProperty('--my')
      current = null
      node.style.opacity = 0
    }
    function move(event) {
      if (!query.matches || event.pointerType === 'touch') return clear()
      const { clientX: x, clientY: y, target } = event
      const next = target.closest(
        'article,.action,.garage,.filmButton,.tools button',
      )
      if (current !== next) clear()
      current = next
      node.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)'
      node.style.opacity = 1
      node.classList.toggle(
        'interactive',
        !!target.closest('a,button,input,select,canvas'),
      )
      if (next) {
        const rect = next.getBoundingClientRect()
        next.style.setProperty('--mx', (x - rect.left) / rect.width - 0.5)
        next.style.setProperty('--my', (y - rect.top) / rect.height - 0.5)
      }
    }
    document.addEventListener('pointermove', move)
    document.addEventListener('pointerleave', clear)
    window.addEventListener('blur', clear)
    window.addEventListener('scroll', clear)
    return () => {
      document.removeEventListener('pointermove', move)
      document.removeEventListener('pointerleave', clear)
      window.removeEventListener('blur', clear)
      window.removeEventListener('scroll', clear)
      clear()
    }
  }, [])
  return <div aria-hidden="true" ref={light} className="pointer-light" />
}

export function Atmosphere() {
  const backdrop = useRef(null)
  useEffect(() => {
    const node = backdrop.current
    let timer
    function onScroll() {
      if (!timer) node.classList.add('scrolling')
      clearTimeout(timer)
      timer = setTimeout(() => {
        node.classList.remove('scrolling')
        timer = null
      }, 140)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])
  const { pathname } = useLocation()
  const route = pathname.split('/')[1] || 'home'
  const slug = matchPath('/details/:carname', pathname)?.params.carname
  const color = slug && catalog.find((car) => car.slug === slug)?.color
  return (
    <>
      <div
        ref={backdrop}
        className={'atmosphere scene-' + route}
        style={{ '--aura': paint[color] || '#ff253a' }}
        aria-hidden="true"
      >
        <div className="radiance" />
        <div className="mist" />
        <div className="motes" />
        {route === 'stocks' && (
          <div className="road">
            <div />
            <i />
            <i />
          </div>
        )}
        {route === 'garage' && (
          <div className="ceiling">
            <i />
            <i />
            <i />
          </div>
        )}
        {route === 'sell' && <div className="draft-grid" />}
        <div className="trace" />
      </div>
      <div aria-hidden="true" className="grain" />
      <PointerLight key={pathname} />
      <div aria-hidden="true" key={'wipe' + pathname} className="wipe" />
    </>
  )
}
