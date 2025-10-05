import { z } from 'zod'
import { ddb, PutItemCommand } from './aws'
import { sessionRecordSchema, feedbackRecordSchema } from './schemas'

const SESSIONS_TABLE = process.env.DDB_SESSIONS_TABLE || 'quickcook_sessions'
const FEEDBACK_TABLE = process.env.DDB_FEEDBACK_TABLE || 'quickcook_feedback'

function toAttr(v: unknown): any {
  if (typeof v === 'string') return { S: v }
  return { S: JSON.stringify(v) }
}

export async function saveSession(record: z.infer<typeof sessionRecordSchema>) {
  await ddb.send(
    new PutItemCommand({
      TableName: SESSIONS_TABLE,
      Item: {
        sessionId: toAttr(record.sessionId),
        userContext: toAttr(record.userContext),
        createdAt: toAttr(record.createdAt),
        lastActionAt: toAttr(record.lastActionAt),
      },
    })
  )
}

export async function saveFeedback(record: z.infer<typeof feedbackRecordSchema>) {
  await ddb.send(
    new PutItemCommand({
      TableName: FEEDBACK_TABLE,
      Item: {
        feedbackId: toAttr(record.feedbackId),
        sessionId: toAttr(record.sessionId),
        rating: toAttr(String(record.rating)),
        text: toAttr(record.text),
        email: record.email ? toAttr(record.email) : toAttr(''),
        createdAt: toAttr(record.createdAt),
      },
    })
  )
}


