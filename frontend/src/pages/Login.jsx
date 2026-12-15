
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

function Login() {
    const [formData, setFormData] = useState({
        email: '',
        password: '',
    })

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')
    const [loading, setLoading] = useState(false)

    const navigate = useNavigate()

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
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    Email: formData.email,
                    Password: formData.password,
                }),
            })

            if (!response.ok) {
                const responseText = await response.text()
                let errorMessage = 'Inloggen is niet gelukt.'

                if (responseText) {
                    try {
                        const result = JSON.parse(responseText)
                        errorMessage =
                            result.message ||
                            result.title ||
                            (Array.isArray(result)
                                ? result.map(item => item.description).join(' ')
                                : errorMessage)
                    } catch {
                        errorMessage = responseText
                    }
                }

                throw new Error(errorMessage)
            }

            const result = await response.json()

            console.log('Login response:', result)
            console.log('Ontvangen rollen:', result.roles)

            if (!result.roles || result.roles.length === 0) {
                throw new Error('Er zijn geen rollen gevonden voor dit account.')
            }

            localStorage.setItem('userEmail', result.email)
            localStorage.setItem('userRoles', JSON.stringify(result.roles))

            window.dispatchEvent(new Event('storage'))

            navigate('/')
            setFormData({ email: '', password: '' })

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
                <p className="auth-label">WELKOM TERUG</p>
                <h1>Inloggen</h1>
                <p className="auth-description">
                    Log in op je account.
                </p>

                <form className="auth-form" onSubmit={handleSubmit}>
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
                            placeholder="Je wachtwoord"
                            value={formData.password}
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
                        {loading ? 'Bezig...' : 'Inloggen'}
                    </button>
                </form>

                <p className="auth-switch">
                    Nog geen account? <Link to="/register">Maak er een aan.</Link>
                </p>
            </div>
        </section>
    )
}

export default Login
