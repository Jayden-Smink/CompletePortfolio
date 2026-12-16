
import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getCsrfToken } from '../api/csrf'

function ProjectEdit() {
    const { id } = useParams()

    const [formData, setFormData] = useState({
        titel: '',
        beschrijving: '',
        categorie: '',
        githubUrl: '',
        datum: '',
    })

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    useEffect(() => {
        async function loadProject() {
            try {
                const response = await fetch(`/api/projects/${id}`)

                if (!response.ok) {
                    throw new Error('Project kon niet worden opgehaald.')
                }

                const project = await response.json()

                setFormData({
                    titel: project.titel,
                    beschrijving: project.beschrijving,
                    categorie: project.categorie,
                    githubUrl: project.gitHubUrl,
                    datum: project.datum,
                })
            } catch (err) {
                setError(err.message)
            } finally {
                setLoading(false)
            }
        }

        loadProject()
    }, [id])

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

        try {
            const response = await fetch(`/api/projects/${id}`, {
                method: 'PUT',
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
                    responseText || 'Project kon niet worden aangepast.'
                )
            }

            setSuccess('Project succesvol aangepast!')
        } catch (err) {
            setError(err.message)
        }
    }

    if (loading) {
        return <p>Project laden...</p>
    }

    return (
        <section className="auth-page">
            <Link to="/projects" className="auth-back">
                <i className="bi bi-arrow-left" aria-hidden="true"></i>
                Terug naar projecten
            </Link>

            <div className="auth-card">
                <p className="auth-label">PORTFOLIO</p>

                <h1>Project aanpassen</h1>

                <p className="auth-description">
                    Pas de gegevens van je project aan.
                </p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="titel">Titel</label>
                        <input
                            id="titel"
                            name="titel"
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
                            value={formData.beschrijving}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="categorie">Categorie</label>
                        <input
                            id="categorie"
                            name="categorie"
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

                    <button type="submit" className="auth-submit">
                        Wijzigingen opslaan
                    </button>
                </form>
            </div>
        </section>
    )
}

export default ProjectEdit
