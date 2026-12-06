# Tranzio

Homepage for the Tranzio product studio.

```bash
npm install
npm run dev
```

## Deploy on Vercel

Import [github.com/ezrabraham/tranzio](https://github.com/ezrabraham/tranzio). Vercel detects Next.js. Leave the output directory empty so it does not publish a static folder.

- Framework preset: Next.js
- Build command: `npm run build`
- Install command: `npm install`
- Node.js: 22.x

No environment variables are required. After the first deploy, add `tranzio.co` in the project’s domains and point its DNS at Vercel. Until that change, the domain still serves the Netlify deploy.
