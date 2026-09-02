# Writing Platform API

A personal writing & publishing CMS backend — built with **NestJS + TypeScript + TypeORM**.
This is the engine behind the workflow: *write something → open admin → create post → publish
→ it automatically appears on the public site.*

## What's here

A real, working REST API (not a mockup) covering:

- **Public reading endpoints** — `/api/writing`, `/api/writing/:slug`, `/api/series`,
  `/api/series/:slug`, `/api/categories`, `/api/tags`, `/api/search`
- **Admin CMS endpoints** (JWT-protected) — full CRUD for posts, series/chapters,
  categories, tags, and a media library, plus a dashboard/analytics endpoint
- **Content model** that supports stories, poetry, thoughts, essays, and quotes today,
  and can grow to new types (interviews, letters, journals...) without a schema rebuild
- **Series & chapters**, auto-ordered, with per-series progress
- **Drafts, scheduled publishing (cron-based), unpublishing, editing, deleting**
- **Media library** for images/audio/video, reusable across posts
- **Auto-generated slugs, excerpts, reading time**, and view tracking (deduped per visitor/day)
- **Single admin account** via JWT auth — visitors never need an account to read

This is the API layer. Pair it with any frontend (Next.js, React, etc.) — every field the
spec calls for (excerpt, reading time, cover image, OG-ready metadata, clean slugs) is
already on the `Post`/`Series` models so the frontend doesn't have to compute any of it.

## Getting started

```bash
npm install
cp .env.example .env    # then edit JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run seed             # creates the admin user + a few clearly-labeled sample posts
npm run start:dev        # http://localhost:3000/api
```

By default it runs on local SQLite (zero setup). To use Postgres instead, set
`DB_TYPE=postgres` and the `DB_*` variables in `.env`.

## Demonstrating the full publishing workflow

```bash
# 1. Log in
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"change-me-please"}'
# -> { "accessToken": "...", "user": {...} }

# 2. Create a draft
curl -X POST http://localhost:3000/api/admin/posts \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{
        "title": "A Quiet Morning",
        "type": "thought",
        "content": "<p>Some mornings ask nothing of you.</p>",
        "status": "draft",
        "tags": ["mornings", "stillness"]
      }'
# -> post created with a generated slug, excerpt, and reading time

# 3. Publish it
curl -X POST http://localhost:3000/api/admin/posts/<id>/publish \
  -H "Authorization: Bearer <accessToken>"

# 4. It's now live on the public site
curl http://localhost:3000/api/writing/a-quiet-morning

# 5. Edit it
curl -X PATCH http://localhost:3000/api/admin/posts/<id> \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{"content": "<p>Updated content.</p>"}'

# 6. Unpublish or delete
curl -X POST http://localhost:3000/api/admin/posts/<id>/unpublish -H "Authorization: Bearer <accessToken>"
curl -X DELETE http://localhost:3000/api/admin/posts/<id> -H "Authorization: Bearer <accessToken>"
```

## Project layout

```
src/
  auth/         JWT login for the single admin account
  users/        Admin user entity/service
  posts/        The core content model — stories, poems, thoughts, essays, quotes
  series/       Series + chapter ordering/navigation
  categories/   Category CRUD
  tags/         Tag CRUD, auto-created when used on a post
  media/        Upload + reuse images/audio/video (served from /media-files)
  search/       Global search across titles/content/categories/tags/series
  dashboard/    Stats: totals, most-viewed, recent activity, views over time
  views/        View-tracking entity, deduped per visitor per day
  common/       Enums, slug/reading-time utils, auth guard/decorators
  seed/         Bootstraps the admin account + a few sample pieces
```

## Adding a new content type later

`Post.type` is a plain enum column (`src/common/enums/content-type.enum.ts`) rather than a
separate table per type. To add e.g. "letter": add `LETTER = 'letter'` to the enum and a
label in your frontend — no migration of existing data, no new table, no rebuild.

## URLs

Clean, ID-free public URLs as specified:
- `/writing/:slug` for any published piece
- `/series/:slug` for a series and its chapters
- Category/tag/series filtering on `/writing` via query params (`?type=`, `?category=`,
  `?tag=`, `?series=`, `?q=`, `?sort=`)

## Notes on scope

This delivers the CMS/API layer end-to-end, matching the spec's data model, auth,
workflow, and future-proofing requirements. The public site and admin dashboard *UI*
(the visual, typography-forward frontend described in the spec) is a separate frontend
project that consumes this API — happy to scaffold that next (e.g. in Next.js) if useful.
