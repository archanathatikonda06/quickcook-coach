import { NextRequest, NextResponse } from 'next/server'
import { ses, SendEmailCommand } from '@/lib/aws'
import { z } from 'zod'

const reqSchema = z.object({
  to: z.string().email(),
  subject: z.string(),
  html: z.string(),
})

export async function POST(req: NextRequest) {
  const body = await req.json()
  const parsed = reqSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid' }, { status: 400 })
  const sender = process.env.AWS_SES_SENDER
  if (!sender) return NextResponse.json({ error: 'SES sender not configured' }, { status: 500 })

  await ses.send(
    new SendEmailCommand({
      Source: sender,
      Destination: { ToAddresses: [parsed.data.to] },
      Message: {
        Subject: { Data: parsed.data.subject },
        Body: { Html: { Data: parsed.data.html } },
      },
    })
  )
  return NextResponse.json({ ok: true })
}


