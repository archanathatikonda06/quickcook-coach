## QuickCook Coach

Lightweight cooking chatbot for beginners: minimal ingredients to recipes with images and macros.

### Setup

1. Install dependencies:
```bash
npm install
```
2. Copy env and fill values:
```bash
cp .env.example .env.local
```
3. Run dev:
```bash
npm run dev
```

### API Keys
- OPENAI_API_KEY
- IMAGE_PROVIDER (unsplash|pexels)
- IMAGE_API_KEY (Unsplash client id or Pexels key)
- AWS_REGION, AWS_SES_SENDER
- DDB_SESSIONS_TABLE, DDB_FEEDBACK_TABLE

### Deploy (Serverless on AWS)
```bash
npm run build
npm run deploy
```
Ensure AWS credentials are configured. Deploys HTTP API routes, DynamoDB tables, and SES permissions.

### Scripts
dev, build, start, lint, test, test:ui, deploy


