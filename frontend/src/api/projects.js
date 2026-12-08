export async function getProjects() {
  const response = await fetch('/api/projects')

  if (!response.ok) {
    throw new Error('Projecten konden niet worden opgehaald.')
  }

  return await response.json()
}

export async function getProject(id) {
  const response = await fetch(`/api/projects/${id}`)

  if (!response.ok) {
    throw new Error('Project kon niet worden opgehaald.')
  }

  return await response.json()
}