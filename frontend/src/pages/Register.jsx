
import { useState } from 'react'
import { Link } from 'react-router-dom'

function Register() {
    const [formData, setFormData] = useState({
        firstname: '',
        email: '',
        password: '',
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
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    Firstname: formData.firstname,
                    Email: formData.email,
                    Password: formData.password,
                }),
            })

            if (!response.ok) {
                const responseText = await response.text()

                let errorMessage = 'Registreren is niet gelukt.'

                if (responseText) {
                    try {
                        const errors = JSON.parse(responseText)

                        if (Array.isArray(errors)) {
                            errorMessage = errors
                                .map(item => item.description)
                                .join(' ')
                        } else {
                            errorMessage =
                                errors.message ||
                                errors.title ||
                                errorMessage
                        }
                    } catch {
                        errorMessage = responseText
                    }
                }

                throw new Error(errorMessage)
            }

            setSuccess('Je account is succesvol aangemaakt!')
            setFormData({
                firstname: '',
                email: '',
                password: '',
            })
        } catch (err) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <section className="auth-page">
            <Link to="/" className="auth-back">
                <i className="bi bi-arrow-left" aria-hidden="true"></i>
                Terug naar home
            </Link>

            <div className="auth-card">
                <p className="auth-label">WELKOM</p>
                <h1>Account aanmaken</h1>
                <p className="auth-description">
                    Maak een account aan om in te loggen.
                </p>

                <form className="auth-form" onSubmit={handleSubmit}>
                    <div className="auth-field">
                        <label htmlFor="firstname">Voornaam</label>
                        <input
                            id="firstname"
                            name="firstname"
                            type="text"
                            placeholder="Je voornaam"
                            value={formData.firstname}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="email">E-mailadres</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            placeholder="naam@voorbeeld.nl"
                            value={formData.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="auth-field">
                        <label htmlFor="password">Wachtwoord</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="Kies een wachtwoord"
                            value={formData.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {error && (
                        <p className="auth-error" role="alert">{error}</p>
                    )}

                    {success && (
                        <p className="auth-success" role="status">{success}</p>
                    )}

                    <button
                        type="submit"
                        className="auth-submit"
                        disabled={loading}
                    >
                        {loading ? 'Bezig...' : 'Account aanmaken'}
                    </button>
                </form>

                <p className="auth-switch">
                    Heb je al een account? <Link to="/login">Log dan in.</Link>
                </p>
            </div>
        </section>
    )
}

export default Register
