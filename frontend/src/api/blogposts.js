
export async function getBlogposts() {
  const response = await fetch('/api/blogposts')

  if (!response.ok) {
    throw new Error('Blogberichten konden niet worden opgehaald.')
  }

  return await response.json()
}
