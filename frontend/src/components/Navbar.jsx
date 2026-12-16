
import { NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { getCsrfToken } from '../api/csrf'

function Navbar() {
  const [userEmail, setUserEmail] = useState(
    localStorage.getItem('userEmail')
  )

  const [userRoles, setUserRoles] = useState(
    JSON.parse(localStorage.getItem('userRoles') || '[]')
  )

  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    function updateUser() {
      setUserEmail(localStorage.getItem('userEmail'))
      setUserRoles(
        JSON.parse(localStorage.getItem('userRoles') || '[]')
      )
      setMenuOpen(false)
    }

    window.addEventListener('storage', updateUser)

    return () => {
      window.removeEventListener('storage', updateUser)
    }
  }, [])

  async function handleLogout() {
    try {
            await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'X-CSRF-TOKEN': await getCsrfToken(),
        },
      })
    } catch (error) {
      console.error('Uitloggen bij de server is mislukt.', error)
    }

    localStorage.removeItem('userEmail')
    localStorage.removeItem('userRoles')

    setUserEmail(null)
    setUserRoles([])
    setMenuOpen(false)
  }

  const hasManagementAccess =
    userRoles.includes('Editor') ||
    userRoles.includes('Admin')

  return (
    <header className="site-header">
      <nav className="main-nav" aria-label="Hoofdnavigatie">
        <ul>
          <li>
            <NavLink to="/" end className={({ isActive }) =>
              isActive ? 'active nav-item' : 'nav-item'
            }>
              Whoami
            </NavLink>
          </li>

          <li>
            <NavLink to="/projects" className={({ isActive }) =>
              isActive ? 'active nav-item' : 'nav-item'
            }>
              Projecten
            </NavLink>
          </li>

          <li>
            <NavLink to="/blogposts" className={({ isActive }) =>
              isActive ? 'active nav-item' : 'nav-item'
            }>
              Blog
            </NavLink>
          </li>
        </ul>

        {userEmail ? (
          <div className="account-menu">
            <button
              type="button"
              className="contact-button account-toggle"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
            >
              {userEmail}
              <i className="bi bi-chevron-down" aria-hidden="true"></i>
            </button>

            {menuOpen && (
              <div className="account-dropdown">
                {hasManagementAccess && (
                  <>
                    <NavLink
                      to="/projects/create"
                      onClick={() => setMenuOpen(false)}
                    >
                      Project toevoegen
                    </NavLink>

                    <NavLink
                      to="/blogposts/create"
                      onClick={() => setMenuOpen(false)}
                    >
                      Blog toevoegen
                    </NavLink>
                  </>
                )}

                <button
                  type="button"
                  onClick={handleLogout}
                  className="logout-button"
                >
                  <i className="bi bi-box-arrow-right"></i>
                  Uitloggen
                </button>
              </div>
            )}
          </div>
        ) : (
          <NavLink to="/register" className="contact-button">
            Register
          </NavLink>
        )}
      </nav>
    </header>
  )
}

export default Navbar
