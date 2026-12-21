# VALI SMART MAP

**The Living Intelligence Layer of the World**
*Discover Businesses. Understand Cities. Connect Opportunities.*

Source-aware business and city intelligence: discovery, business identity, city insight, opportunity networking and a permission-based AI agent.

> **Status: working demo.** Home, Discover, Map (needs a tile provider), Business, CRM, Portal, Intelligence and Community work on **demo data and device-local storage**. No database is connected. Everything else is planned and labelled as such. See [docs/STATUS.md](docs/STATUS.md).

## Run locally

```bash
npm install
cp .env.example .env.local   # optional: blank = demo mode
npm run dev                  # http://localhost:3000
```

## Install as an app
The site is an installable PWA. See [docs/ANDROID.md](docs/ANDROID.md) for hosting and installing on a phone.

## Quality checks

```bash
npm run check   # typecheck + lint + tests + production build
```

## Docs

- [Architecture](docs/ARCHITECTURE.md)
- [Environment and Supabase setup](docs/ENVIRONMENT.md)
- [Status and roadmap](docs/STATUS.md)
- [Development log](docs/DEVELOPMENT_LOG.md)

Note: this project uses Next.js 16 (see `AGENTS.md`). Read the bundled docs in `node_modules/next/dist/docs/` before changing framework-level code.
