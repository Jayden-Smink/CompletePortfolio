
export async function getBlogposts() {
  const response = await fetch('/api/blogposts')

  if (!response.ok) {
    throw new Error('Blogberichten konden niet worden opgehaald.')
  }

  return await response.json()
}

export async function getBlogpost(id) {
  const response = await fetch(`/api/blogposts/${id}`)

  if (!response.ok) {
    throw new Error('Blogbericht kon niet worden opgehaald.')
  }

  return await response.json()
}