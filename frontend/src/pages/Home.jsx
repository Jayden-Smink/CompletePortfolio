
import { Link } from 'react-router-dom'

function Home() {
  return (
    <>
      <section className="intro">
        <p className="intro-text">Hi, mijn naam is</p>

        <h1>Jayden Smink</h1>
        <h2>Software Developer</h2>

        <p className="description">
          Ik bouw moderne, toegankelijke en responsive websites
          <br />
          en webapps met oog voor detail en gebruikerservaring.
        </p>

        <Link to="/projects" className="project-button">
          Bekijk mijn projecten
        </Link>

        <Link to="/blogposts" className="blog-button">
          Meer over mij
        </Link>

        <div className="weather-card">
          <p className="weather-label">ACTUEEL WEER</p>
          <h3>Den Haag</h3>

          <p id="weather-status" aria-live="polite">
            Weergegevens laden...
          </p>

          <div id="weather-data"></div>
        </div>
      </section>

      <section className="about-me">
        <article className="about-intro">
          <div className="about-title">
            <i className="bi bi-person"></i>
            <div>
              <h2>Wie ben ik?</h2>
              <p>
                HBO-ICT student met een passie voor webontwikkeling.
                Ik houd van het oplossen van problemen en het creëren van mooie,
                gebruiksvriendelijke interfaces.
              </p>
              <Link to="/blogposts">Lees meer over mij →</Link>
            </div>
          </div>
        </article>

        <div className="about-me-items">
          <article className="about-item">
            <div className="about-title">
              <i className="bi bi-mortarboard"></i>
              <div>
                <h2>Opleiding</h2>
                <p>HBO-ICT - De Haagse Hogeschool</p>
              </div>
            </div>
          </article>

          <article className="about-item">
            <div className="about-title">
              <i className="bi bi-calendar2"></i>
              <div>
                <h2>Leeftijd</h2>
                <p>21 jaar</p>
              </div>
            </div>
          </article>

          <article className="about-item no-border">
            <div className="about-title">
              <i className="bi bi-laptop"></i>
              <div>
                <h2>Beschikbaar voor</h2>
                <p>Stage & Parttime</p>
              </div>
            </div>
          </article>

          <article className="about-item">
            <div className="about-title">
              <i className="bi bi-geo-alt"></i>
              <div>
                <h2>Locatie</h2>
                <p>Den Haag, Nederland</p>
              </div>
            </div>
          </article>

          <article className="about-item">
            <div className="about-title">
              <i className="bi bi-heart"></i>
              <div>
                <h2>Interesses</h2>
                <p>Webontwikkeling, GameDevelopment, Fitness</p>
              </div>
            </div>
          </article>

          <article className="about-item no-border">
            <div className="about-title">
              <i className="bi bi-envelope"></i>
              <div>
                <h2>E-mail</h2>
                <a href="mailto:25162780@student.hhs.nl">
                  25162780@student.hhs.nl
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className="skills-section">
        <p className="section-label">SKILLS</p>
        <h2>Waar ik mee werk</h2>

        <div className="skills-grid">
          <article className="skill-card">
            <img src="/img/html.png" alt="HTML logo" />
            <h3>HTML</h3>
          </article>

          <article className="skill-card">
            <img src="/img/css.png" alt="CSS logo" />
            <h3>CSS</h3>
          </article>

          <article className="skill-card">
            <img src="/img/js.png" alt="JavaScript logo" />
            <h3>JavaScript</h3>
          </article>

          <article className="skill-card">
            <img src="/img/java.png" alt="Java logo" />
            <h3>Java</h3>
          </article>

          <article className="skill-card">
            <img src="/img/symfony.png" alt="Symfony logo" />
            <h3>Symfony</h3>
          </article>

          <article className="skill-card">
            <img src="/img/blender.png" alt="Blender logo" />
            <h3>Blender</h3>
          </article>
        </div>
      </section>
    </>
  )
}

export default Home
