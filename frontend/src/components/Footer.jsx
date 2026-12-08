
function Footer() {
  return (
    <footer className="site-footer">
      <p>
        © 2026 Jayden Smink. Alle rechten voorbehouden.
      </p>

      <nav className="footer-links" aria-label="Sociale links">
        <a
          href="https://github.com/jayden-smink/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <i className="bi bi-github" aria-hidden="true"></i>
          GitHub
        </a>

        <a
          href="https://www.linkedin.com/in/jayden-smink-52a112410/"
          target="_blank"
          rel="noopener noreferrer"
        >
          <i className="bi bi-linkedin" aria-hidden="true"></i>
          LinkedIn
        </a>

        <a href="mailto:25162780@student.hhs.nl">
          <i className="bi bi-envelope" aria-hidden="true"></i>
          E-mail
        </a>
      </nav>
    </footer>
  )
}

export default Footer
