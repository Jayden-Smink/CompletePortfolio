// Haalt een vers CSRF-token op bij de API (zie Program.cs: /api/security/csrf).
// De API zet tegelijk de bijbehorende antiforgery-cookie.
export async function getCsrfToken() {
  const response = await fetch('/api/security/csrf', {
    credentials: 'include',
    cache: 'no-store',
  })

  if (!response.ok) {
    throw new Error('CSRF-token kon niet worden opgehaald.')
  }

  const data = await response.json()
  return data.token
}