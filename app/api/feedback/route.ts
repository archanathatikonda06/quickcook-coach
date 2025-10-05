import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { feedbackRecordSchema } from '@/lib/schemas'
import { saveFeedback } from '@/lib/dal'

const reqSchema = z.object({
  rating: z.number().int().min(1).max(5),
  text: z.string(),
  email: z.string().email().optional(),
  sessionId: z.string(),
})

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = reqSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  const now = new Date().toISOString()
  const record = feedbackRecordSchema.parse({
    feedbackId: `fb_${Date.now()}`,
    sessionId: parsed.data.sessionId,
    rating: parsed.data.rating as 1 | 2 | 3 | 4 | 5,
    text: parsed.data.text,
    email: parsed.data.email,
    createdAt: now,
  })
  await saveFeedback(record)
  return NextResponse.json({ ok: true })
}


