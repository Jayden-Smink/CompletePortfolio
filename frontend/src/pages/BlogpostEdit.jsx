
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getCsrfToken } from '../api/csrf'

function BlogpostEdit() {
    const { id } = useParams()
    const navigate = useNavigate()

    const [formData, setFormData] = useState({
        titel: '',
        inhoud: '',
        publicatiedatum: ''
    })

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        async function loadBlogpost() {
            try {
                const response = await fetch(`/api/blogposts/${id}`)

                if (!response.ok) {
                    throw new Error('Blogbericht ophalen is mislukt.')
                }

                const data = await response.json()

                setFormData({
                    titel: data.titel,
                    inhoud: data.inhoud,
                    publicatiedatum: data.publicatiedatum
                })
            } catch (error) {
                setError(error.message)
            } finally {
                setLoading(false)
            }
        }

        loadBlogpost()
    }, [id])

    function handleChange(event) {
        setFormData({
            ...formData,
            [event.target.name]: event.target.value
        })
    }

    async function handleSubmit(event) {
        event.preventDefault()
        setError('')

        try {
            const response = await fetch(`/api/blogposts/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': await getCsrfToken(),
                },
                body: JSON.stringify({
                    Titel: formData.titel,
                    Inhoud: formData.inhoud,
                    Publicatiedatum: formData.publicatiedatum
                })
            })

            if (!response.ok) {
                throw new Error('Blogbericht aanpassen is mislukt.')
            }

            navigate('/blogposts')
        } catch (error) {
            setError(error.message)
        }
    }

    if (loading) {
        return <p>Blogbericht laden...</p>
    }

    return (
        <main className="auth-page">
            <section className="auth-card">
                <h1>Blogbericht bewerken</h1>

                {error && <p className="error-message">{error}</p>}

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="titel">Titel</label>
                        <input
                            id="titel"
                            name="titel"
                            type="text"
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
                            value={formData.inhoud}
                            onChange={handleChange}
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

                    <button className="auth-submit" type="submit">
                        Wijzigingen opslaan
                    </button>
                </form>
            </section>
        </main>
    )
}

export default BlogpostEdit
