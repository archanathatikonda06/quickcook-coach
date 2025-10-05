# QuickCook Coach

A lightweight, production-ready web app that helps beginners find time-efficient recipes using minimal ingredients.

[![GitHub](https://img.shields.io/badge/GitHub-Repository-blue?style=flat-square&logo=github)](https://github.com/YOUR_USERNAME/quickcook-coach)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-3-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![AWS](https://img.shields.io/badge/AWS-Serverless-orange?style=flat-square&logo=amazon-aws)](https://aws.amazon.com/)

## Features

- 🤖 **AI-Powered Recipe Suggestions**: Uses OpenAI GPT-4o-mini to suggest recipes based on available ingredients
- 🖼️ **Recipe Images**: Fetches beautiful images from Unsplash/Pexels with fallback placeholders
- 📊 **Nutrition Information**: Built-in macro estimation for each recipe
- ⚡ **Quick Selection**: Interactive chips for common ingredients, cooking times, and skill levels
- 💬 **Feedback System**: Collect user satisfaction and feedback for continuous improvement
- 🚀 **Serverless Ready**: Deploy to AWS with Serverless Framework
- 📱 **Responsive Design**: Works perfectly on desktop and mobile devices

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- OpenAI API key (optional for testing)

### Local Development

1. **Clone the repository**
```bash
git clone https://github.com/YOUR_USERNAME/quickcook-coach.git
cd quickcook-coach
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env.local
```
Edit `.env.local` with your API keys (see API Keys section below).

4. **Run the development server**
```bash
npm run dev
```

5. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000) to see the app.

### GitHub Setup

If you want to contribute or fork this project:

1. **Fork the repository** on GitHub
2. **Clone your fork**
```bash
git clone https://github.com/YOUR_USERNAME/quickcook-coach.git
cd quickcook-coach
```

3. **Add upstream remote**
```bash
git remote add upstream https://github.com/ORIGINAL_OWNER/quickcook-coach.git
```

4. **Create a new branch for your changes**
```bash
git checkout -b feature/your-feature-name
```

5. **Make your changes and commit**
```bash
git add .
git commit -m "Add your feature description"
```

6. **Push to your fork**
```bash
git push origin feature/your-feature-name
```

7. **Create a Pull Request** on GitHub

## API Keys

Create a `.env.local` file with the following variables:

```bash
# Required for AI functionality
OPENAI_API_KEY=sk-your-openai-api-key

# Optional: Image provider (choose one)
IMAGE_PROVIDER=pexels  # or 'unsplash'
IMAGE_API_KEY=your-image-api-key

# AWS Configuration (for deployment)
AWS_REGION=us-east-1
EMAIL_FROM=no-reply@yourdomain.com

# DynamoDB Tables (auto-created on deploy)
DDB_SESSIONS_TABLE=quickcook-sessions
DDB_FEEDBACK_TABLE=quickcook-feedback
```

### Getting API Keys

1. **OpenAI API Key**: 
   - Visit [OpenAI Platform](https://platform.openai.com/api-keys)
   - Create a new secret key
   - Copy and paste into `.env.local`

2. **Image Provider Keys** (optional):
   - **Pexels**: Visit [Pexels API](https://www.pexels.com/api/) and get your API key
   - **Unsplash**: Visit [Unsplash Developers](https://unsplash.com/developers) and create an app

## Deployment

### AWS Serverless Deployment

1. **Install Serverless Framework**
```bash
npm install -g serverless
```

2. **Configure AWS credentials**
```bash
aws configure
# or
serverless config credentials --provider aws --key YOUR_KEY --secret YOUR_SECRET
```

3. **Deploy to AWS**
```bash
npm run build
serverless deploy --stage prod
```

This will create:
- API Gateway endpoints
- Lambda functions
- DynamoDB tables
- SES permissions

### Alternative: Vercel Deployment

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Deploy**
```bash
vercel
```

3. **Set environment variables** in Vercel dashboard

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run test` - Run tests
- `npm run test:ui` - Run Playwright tests
- `serverless deploy` - Deploy to AWS

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).


