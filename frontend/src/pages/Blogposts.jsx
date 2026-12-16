
import { useEffect, useState } from 'react'
import { getBlogposts } from '../api/blogposts'
import { Link } from 'react-router-dom'
import { getCsrfToken } from '../api/csrf'

function Blogposts() {
    const [blogposts, setBlogposts] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [expandedPosts, setExpandedPosts] = useState([])

    const userRoles = JSON.parse(
        localStorage.getItem('userRoles') || '[]'
    )

    const hasManagementAccess =
        userRoles.includes('Editor') ||
        userRoles.includes('Admin')

    useEffect(() => {
        async function loadBlogposts() {
            try {
                const data = await getBlogposts()
                setBlogposts(data)
            } catch (error) {
                setError(error.message)
            } finally {
                setLoading(false)
            }
        }

        loadBlogposts()
    }, [])

    function toggleBlogPost(id) {
        setExpandedPosts((current) =>
            current.includes(id)
                ? current.filter((postId) => postId !== id)
                : [...current, id]
        )
    }

    async function handleDelete(postId) {
        const confirmed = window.confirm(
            'Weet je zeker dat je dit blogbericht wilt verwijderen?'
        )

        if (!confirmed) {
            return
        }

        try {
            const response = await fetch(`/api/blogposts/${postId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': await getCsrfToken(),
                },
            })

            if (!response.ok) {
                throw new Error('Blogbericht verwijderen is mislukt.')
            }

            setBlogposts((currentBlogposts) =>
                currentBlogposts.filter((post) => post.id !== postId)
            )
        } catch (error) {
            alert(error.message)
        }
    }

    if (loading) {
        return <p>Blogberichten laden...</p>
    }

    if (error) {
        return <p>{error}</p>
    }

    if (blogposts.length === 0) {
        return <p>Er zijn nog geen blogberichten beschikbaar.</p>
    }

    return (
        <section className="blog-page">
            <section className="blog-intro">
                <p className="intro-text">Mijn ontwikkeling</p>
                <h1>Blog</h1>
            </section>

            <section className="blog-posts" aria-label="Blogberichten">
                {blogposts.map((post) => {
                    const isExpanded = expandedPosts.includes(post.id)

                    const preview =
                        post.inhoud.length > 150
                            ? `${post.inhoud.substring(0, 150)}...`
                            : post.inhoud

                    return (
                        <article className="blog-card" key={post.id}>
                            <div className="blog-header">
                                <div>
                                    <p className="blog-date">
                                        {new Date(post.publicatiedatum + 'T00:00:00')
                                            .toLocaleDateString('nl-NL', {
                                                month: 'long',
                                                year: 'numeric',
                                            })}
                                    </p>

                                    <h2>
                                        <Link to={`/blogposts/${post.id}`}>{post.titel}</Link>
                                    </h2>

                                    {hasManagementAccess && (
                                        <>
                                            <Link
                                                className="project-link"
                                                to={`/blogposts/edit/${post.id}`}
                                            >
                                                Bewerken
                                            </Link>
                                            <br></br>
                                            <button
                                                className="project-link"
                                                type="button"
                                                onClick={() => handleDelete(post.id)}
                                            >
                                                Verwijderen
                                            </button>
                                        </>
                                    )}
                                </div>

                                <button
                                    className="blog-toggle"
                                    aria-expanded={isExpanded}
                                    onClick={() => toggleBlogPost(post.id)}
                                >
                                    {isExpanded ? 'Lees minder' : 'Lees meer'}
                                </button>
                            </div>

                            <p className="blog-preview">{preview}</p>

                            {isExpanded && (
                                <div className="blog-content">
                                    <p>{post.inhoud}</p>
                                </div>
                            )}
                        </article>
                    )
                })}
            </section>
        </section>
    )
}

export default Blogposts
