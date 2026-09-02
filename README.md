# Writing Platform

Krishna Upadhyay's personal writing & publishing platform: a digital home for
stories, poems, thoughts, essays, and quotes — with multi-chapter series, a
media library, drafts, scheduled publishing, and a full admin dashboard.
Nothing here is a mockup: create a post in the admin, publish it, and it
appears on the live site immediately.

Two apps, one repo:

```
writing-platform/
  api/    NestJS + TypeScript + TypeORM — the CMS backend (auth, content, media)
  web/    Next.js + TypeScript — the public site + admin dashboard UI
```

## Quick start

```bash
npm run install:all        # installs both api/ and web/
cp api/.env.example api/.env      # then edit JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
cp web/.env.example web/.env.local  # points the frontend at the API (defaults are fine)

npm run seed                # creates your admin login + a few sample pieces
npm run dev                 # runs both apps together
```

Then open:
- **http://localhost:3002** — the public site
- **http://localhost:3002/admin/login** — the admin dashboard (log in with the
  `ADMIN_EMAIL` / `ADMIN_PASSWORD` you set in `api/.env`)
- **http://localhost:3000/api** — the raw API, if you want to hit it directly

(Run `npm run dev:api` / `npm run dev:web` separately instead of `npm run dev`
if you'd rather see each app's logs in its own terminal.)

## What's in each app

**`api/`** — the content model (stories/poems/thoughts/essays/quotes, series
& chapters, categories, tags, media), JWT auth for the single admin account,
scheduled publishing, view tracking, and search. See `api/README.md` for the
full endpoint list and a copy-pasteable `curl` walkthrough of the publish
workflow.

**`web/`** — the reading site (homepage, writing library with filters/search/
sort, individual reading pages with progress bar and prev/next nav, series
pages) and the admin dashboard (post editor with a lightweight HTML toolbar,
drafts, media upload, series/category/tag management, view stats). See
`web/README.md` for the page list and design notes.

## Production

```bash
npm run build
npm run start:api    # serves the API
npm run start:web    # serves the built Next.js app
```

Point `web`'s `NEXT_PUBLIC_API_URL` at wherever you deploy `api` (they don't
need to live on the same host — `web` only talks to `api` over HTTP).

## Adding a new content type later

The spec calls for the platform to grow — interviews, letters, journals,
audio stories. `Post.type` in the API is a plain enum column
(`api/src/common/enums/content-type.enum.ts`), not a separate table per type,
so adding one is a one-line change plus a label in `web/lib/types.ts` — no
migration, no rebuild.
