import { NextRequest, NextResponse } from 'next/server'

function ensurePng(url: URL): URL {
  if (url.hostname === 'placehold.co') {
    // Force PNG output to avoid SVG blocking
    if (!url.pathname.includes('/png')) {
      url.pathname = url.pathname.replace(/\/$/, '') + '/png'
    }
  }
  return url
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const raw = searchParams.get('url')
  if (!raw) return new NextResponse('Missing url', { status: 400 })
  try {
    let target = new URL(raw)
    target = ensurePng(target)

    let upstream = await fetch(target.toString(), { redirect: 'follow', next: { revalidate: 60 } })
    if (!upstream.ok) return new NextResponse('Upstream image error', { status: 502 })
    let contentType = upstream.headers.get('content-type') || 'image/jpeg'

    // If SVG slipped through, fall back to a local PNG placeholder
    if (contentType.includes('image/svg')) {
      const text = target.searchParams.get('text') || 'QuickCook'
      const fallback = `https://placehold.co/800x600/png?text=${encodeURIComponent(text)}`
      upstream = await fetch(fallback, { next: { revalidate: 60 } })
      contentType = upstream.headers.get('content-type') || 'image/png'
    }

    const buf = await upstream.arrayBuffer()
    return new NextResponse(Buffer.from(buf), {
      status: 200,
      headers: {
        'content-type': contentType,
        'cache-control': 'public, max-age=300',
        'cross-origin-resource-policy': 'cross-origin',
      },
    })
  } catch {
    return new NextResponse('Fetch error', { status: 500 })
  }
}


