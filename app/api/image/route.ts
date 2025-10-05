import { NextRequest, NextResponse } from 'next/server'
import { fetchImageUrl } from '@/lib/image'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const q = searchParams.get('q') || 'recipe'
  let url = await fetchImageUrl(q)
  // If placeholder domain, coerce PNG
  if (url.includes('placehold.co') && !url.includes('/png')) {
    const u = new URL(url)
    u.pathname = u.pathname.replace(/\/$/, '') + '/png'
    url = u.toString()
  }

  let dataUrl: string | undefined
  try {
    const res = await fetch(url, { redirect: 'follow', cache: 'no-store' })
    const ct = res.headers.get('content-type') || 'image/png'
    const buf = await res.arrayBuffer()
    const base64 = Buffer.from(buf).toString('base64')
    dataUrl = `data:${ct};base64,${base64}`
  } catch {}

  return NextResponse.json({ url, dataUrl })
}


