import CarScrollbar from './CarScrollbar'
import { Atmosphere } from '../features/atmosphere/Atmosphere'
import P from 'prop-types'
import { useState, useEffect } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { FiHeart, FiMenu, FiX } from 'react-icons/fi'
const links = {
  '/': 'Home',
  '/stocks': 'Inventory',
  '/sell': 'Sell your car',
  '/about': 'About',
  '/contact': 'Contact',
}
function Logo() {
  return (
    <Link to="/" className="logo">
      <img src="/mark.svg" alt="" />
      Endura Drive
    </Link>
  )
}
export default function Layout({ children, count }) {
  const [open, set] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    set(false)
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <>
      <Atmosphere />
      <CarScrollbar />
      <header>
        <Logo />
        <nav className={open ? 'open' : ''}>
          {Object.entries(links).map(([path, text]) => (
            <NavLink onClick={() => set(false)} to={path} key={path}>
              {text}
            </NavLink>
          ))}
        </nav>
        <Link className="garage" to="/garage">
          <FiHeart />
          Garage {count || ''}
        </Link>
        <button
          aria-label="Menu"
          aria-expanded={open}
          className="menu"
          onClick={() => set(!open)}
        >
          {open ? <FiX /> : <FiMenu />}
        </button>
      </header>
      <main>{children}</main>
      <footer>
        <Logo />
        <Link to="/contact">Kabar Aye Pagoda Road, Yangon</Link>
        <a href="tel:+959773456789">+95 9773456789</a>
        <Link to="/about">Credits</Link>
      </footer>
    </>
  )
}
Layout.propTypes = { count: P.number.isRequired, children: P.node.isRequired }
