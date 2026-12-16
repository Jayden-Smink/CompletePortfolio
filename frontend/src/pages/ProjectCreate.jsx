
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCsrfToken } from '../api/csrf'

function ProjectCreate() {
  const [formData, setFormData] = useState({
    titel: '',
    beschrijving: '',
    categorie: '',
    githubUrl: '',
    datum: '',
  })

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    })
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')
    setLoading(true)

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
                headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': await getCsrfToken(),
        },
        body: JSON.stringify({
          Titel: formData.titel,
          Beschrijving: formData.beschrijving,
          Categorie: formData.categorie,
          GitHubUrl: formData.githubUrl,
          Datum: formData.datum,
        }),
      })

      if (!response.ok) {
        const responseText = await response.text()
        throw new Error(
          responseText || 'Het project kon niet worden toegevoegd.'
        )
      }

      setSuccess('Het project is succesvol toegevoegd!')

      setFormData({
        titel: '',
        beschrijving: '',
        categorie: '',
        githubUrl: '',
        datum: '',
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-page">
      <Link to="/projects" className="auth-back">
        <i className="bi bi-arrow-left" aria-hidden="true"></i>
        Terug naar projecten
      </Link>

      <div className="auth-card">
        <p className="auth-label">PORTFOLIO</p>

        <h1>Project toevoegen</h1>

        <p className="auth-description">
          Voeg een nieuw project toe aan je portfolio.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="titel">Projecttitel</label>
            <input
              id="titel"
              name="titel"
              type="text"
              placeholder="Naam van je project"
              value={formData.titel}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="beschrijving">Beschrijving</label>
            <textarea
              id="beschrijving"
              name="beschrijving"
              placeholder="Beschrijf je project..."
              value={formData.beschrijving}
              onChange={handleChange}
              required
              rows="5"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="categorie">Categorie</label>
            <input
              id="categorie"
              name="categorie"
              type="text"
              placeholder="Bijvoorbeeld Webdevelopment"
              value={formData.categorie}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="githubUrl">GitHub-link</label>
            <input
              id="githubUrl"
              name="githubUrl"
              type="url"
              placeholder="https://github.com/..."
              value={formData.githubUrl}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="datum">Datum</label>
            <input
              id="datum"
              name="datum"
              type="date"
              value={formData.datum}
              onChange={handleChange}
              required
            />
          </div>

          {error && (
            <p className="auth-error" role="alert">
              {error}
            </p>
          )}

          {success && (
            <p className="auth-success" role="status">
              {success}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Bezig met opslaan...' : 'Project toevoegen'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default ProjectCreate
