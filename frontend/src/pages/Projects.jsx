
import { useEffect, useState } from 'react'
import { getProjects } from '../api/projects'
import { Link } from 'react-router-dom'
import { getCsrfToken } from '../api/csrf'

function Projects() {
    const [projects, setProjects] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [activeFilter, setActiveFilter] = useState('Alle')
    const userRoles = JSON.parse(
        localStorage.getItem('userRoles') || '[]'
    )

    const hasManagementAccess =
        userRoles.includes('Editor') ||
        userRoles.includes('Admin')

    async function handleDelete(projectId) {
        const confirmed = window.confirm(
            'Weet je zeker dat je dit project wilt verwijderen?'
        )

        if (!confirmed) {
            return
        }

        try {
            const response = await fetch(`/api/projects/${projectId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': await getCsrfToken(),
                },
            })

            if (!response.ok) {
                throw new Error('Project verwijderen is mislukt.')
            }

            setProjects((currentProjects) =>
                currentProjects.filter((project) => project.id !== projectId)
            )
        } catch (error) {
            alert(error.message)
        }
    }

    useEffect(() => {
        async function loadProjects() {
            try {
                const data = await getProjects()
                setProjects(data)
            } catch (error) {
                setError(error.message)
            } finally {
                setLoading(false)
            }
        }

        loadProjects()
    }, [])

    const filteredProjects =
        activeFilter === 'Alle'
            ? projects
            : projects.filter((project) =>
                project.categorie
                    .toLowerCase()
                    .includes(activeFilter.toLowerCase())
            )

    if (loading) {
        return <p>Projecten laden...</p>
    }

    if (error) {
        return <p>{error}</p>
    }

    if (projects.length === 0) {
        return <p>Er zijn nog geen projecten beschikbaar.</p>
    }

    return (
        <section className="projects-page">
            <section className="project-intro">
                <p className="intro-text">Mijn werk</p>
                <h1>Projecten</h1>
            </section>

            <section className="project-filters" aria-label="Projecten filteren">
                {['Alle', 'HTML', 'CSS', 'JavaScript', 'SQL'].map((filter) => (
                    <button
                        key={filter}
                        className={
                            activeFilter === filter
                                ? 'filter-button active-filter'
                                : 'filter-button'
                        }
                        onClick={() => setActiveFilter(filter)}
                    >
                        {filter}
                    </button>
                ))}
            </section>

            <section className="projects" aria-label="Mijn projecten">
                {filteredProjects.map((project) => (
                    <article className="project-card" key={project.id}>
                        <div className="project-content">
                            <h2 className="project-title">{project.titel}</h2>
                            <p className="project-description">{project.beschrijving}</p>
                            <p className="project-technologies">{project.categorie}</p>
                            <a
                                className="project-link"
                                href={project.gitHubUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                Bekijk project
                            </a><br></br>

                            {hasManagementAccess && (
                                <>
                                    <Link className="project-link" to={`/projects/edit/${project.id}`}>
                                        Bewerken
                                    </Link>
                                    <br></br>
                                    <button className="project-link" type="button" onClick={() => handleDelete(project.id)}>
                                        Verwijderen
                                    </button>
                                </>
                            )}
                        </div>
                    </article>
                ))}
            </section>
        </section>
    )
}

export default Projects
