/**
 * Número de seguidores, para o contador do site (função da Vercel, em /api/instagram).
 * Precisa da variável INSTAGRAM_TOKEN no projeto da Vercel: o token da API do Instagram,
 * que só existe para contas profissionais e vale 60 dias.
 * Sem token, ou se o Instagram falhar, o site mostra o número de `instagram.followers`.
 */
export default async function handler(_request, response) {
  let followers = null
  const token = process.env.INSTAGRAM_TOKEN
  if (token) {
    try {
      const url = new URL('https://graph.instagram.com/me')
      url.search = new URLSearchParams({ fields: 'followers_count', access_token: token }).toString()
      const answer = await fetch(url, { signal: AbortSignal.timeout(5000) })
      const { followers_count: count } = await answer.json()
      if (Number.isInteger(count)) followers = count
      else console.error('Instagram respondeu sem followers_count, status', answer.status)
    } catch (error) {
      console.error('Instagram não respondeu:', error.name)
    }
  }
  // Uma consulta ao Instagram por hora, e não uma por visita.
  response.setHeader('Cache-Control', followers === null ? 'public, s-maxage=300' : 'public, s-maxage=3600, stale-while-revalidate=86400')
  response.status(200).json({ followers })
}
