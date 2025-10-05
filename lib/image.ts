// Force PNG to avoid SVG/content-type quirks with some blockers/CDNs
const PLACEHOLDER = (q: string) => `https://placehold.co/800x600/png?text=${encodeURIComponent(q)}`

export async function fetchImageUrl(query: string): Promise<string> {
  const provider = process.env.IMAGE_PROVIDER?.toLowerCase() || 'unsplash'
  const key = process.env.IMAGE_API_KEY
  if (!key) return PLACEHOLDER(query)

  try {
    if (provider === 'pexels') {
      const res = await fetch(
        `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1`,
        { headers: { Authorization: key } }
      )
      if (!res.ok) return PLACEHOLDER(query)
      const data = await res.json()
      const url = data?.photos?.[0]?.src?.medium || data?.photos?.[0]?.src?.original
      return url || PLACEHOLDER(query)
    }
    // default unsplash
    const res = await fetch(
      `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=1`,
      { headers: { Authorization: `Client-ID ${key}` } }
    )
    if (!res.ok) return PLACEHOLDER(query)
    const data = await res.json()
    const url = data?.results?.[0]?.urls?.small || data?.results?.[0]?.urls?.regular
    return url || PLACEHOLDER(query)
  } catch {
    return PLACEHOLDER(query)
  }
}


