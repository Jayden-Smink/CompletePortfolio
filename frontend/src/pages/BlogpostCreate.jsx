
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getCsrfToken } from '../api/csrf'

function BlogpostCreate() {
  const [formData, setFormData] = useState({
    titel: '',
    inhoud: '',
    publicatiedatum: '',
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
      const response = await fetch('/api/blogposts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': await getCsrfToken(),
        },
        body: JSON.stringify({
          Titel: formData.titel,
          Inhoud: formData.inhoud,
          Publicatiedatum: formData.publicatiedatum,
        }),
      })

      if (!response.ok) {
        const responseText = await response.text()
        throw new Error(
          responseText || 'De blogpost kon niet worden toegevoegd.'
        )
      }

      setSuccess('De blogpost is succesvol toegevoegd!')

      setFormData({
        titel: '',
        inhoud: '',
        publicatiedatum: '',
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="auth-page">
      <Link to="/blogposts" className="auth-back">
        <i className="bi bi-arrow-left" aria-hidden="true"></i>
        Terug naar blog
      </Link>

      <div className="auth-card">
        <p className="auth-label">BLOG</p>

        <h1>Blogpost toevoegen</h1>

        <p className="auth-description">
          Voeg een nieuw blogbericht toe aan je portfolio.
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="titel">Titel</label>
            <input
              id="titel"
              name="titel"
              type="text"
              placeholder="Titel van je blogpost"
              value={formData.titel}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="inhoud">Inhoud</label>
            <textarea
              id="inhoud"
              name="inhoud"
              placeholder="Schrijf hier je blogpost..."
              value={formData.inhoud}
              onChange={handleChange}
              rows="8"
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="publicatiedatum">Publicatiedatum</label>
            <input
              id="publicatiedatum"
              name="publicatiedatum"
              type="date"
              value={formData.publicatiedatum}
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
            {loading ? 'Bezig...' : 'Blogpost toevoegen'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default BlogpostCreate
