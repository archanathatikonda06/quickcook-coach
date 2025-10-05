import { DynamoDBClient, PutItemCommand, GetItemCommand } from '@aws-sdk/client-dynamodb'
import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses'

export const awsRegion = process.env.AWS_REGION || 'us-east-1'

export const ddb = new DynamoDBClient({ region: awsRegion })
export const ses = new SESClient({ region: awsRegion })

export { PutItemCommand, GetItemCommand, SendEmailCommand }


