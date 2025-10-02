Tiny URL for WhatsApp – Serverless on Amazon Web Services with Node.js + React

What it does
- Create tiny URLs for big URLs
- Optional expiry date (link auto-expires)
- Optional identifier validation (require ?id=... to resolve)
- Redirect endpoint
- One-click WhatsApp share link
- High availability using Amazon API Gateway + AWS Lambda + Amazon DynamoDB

Stack
- AWS SAM for infrastructure as code
- AWS Lambda (Node.js 20) for create and redirect
- Amazon API Gateway (Regional)
- Amazon DynamoDB (on-demand, server side encryption)
- Next.js React client

Quick start
1) Install AWS SAM CLI and pnpm
2) In infra, copy .env.example to .env and fill parameters
3) Deploy: sam build && sam deploy --guided
4) Note Output ApiBaseUrl
5) In web/.env.local set NEXT_PUBLIC_API_BASE to ApiBaseUrl
6) pnpm i at repo root, then pnpm --filter @tiny/web dev
# Tiny-URL-for-WhatsApp
