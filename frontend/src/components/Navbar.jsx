
import { NavLink } from 'react-router-dom'

function Navbar() {
  return (
    <header className="site-header">
      <nav className="main-nav" aria-label="Hoofdnavigatie">
        <ul>
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                isActive ? 'active nav-item' : 'nav-item'
              }
            >
              Whoami
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/projects"
              className={({ isActive }) =>
                isActive ? 'active nav-item' : 'nav-item'
              }
            >
              Projecten
            </NavLink>
          </li>

          <li>
            <NavLink
              to="/blogposts"
              className={({ isActive }) =>
                isActive ? 'active nav-item' : 'nav-item'
              }
            >
              Blog
            </NavLink>
          </li>
        </ul>

        <NavLink to="/contact" className="contact-button">
          Contact
        </NavLink>
      </nav>
    </header>
  )
}

export default Navbar
