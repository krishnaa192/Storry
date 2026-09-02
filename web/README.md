# Writing Platform — Web

The public site and admin dashboard, built with Next.js (App Router) +
TypeScript. Talks to the `api/` app over HTTP — set `NEXT_PUBLIC_API_URL` in
`.env.local` if it's not running on the default `http://localhost:3000/api`.

## Running

```bash
npm install
cp .env.example .env.local
npm run dev     # http://localhost:3002
```

(From the repo root, `npm run dev` starts this alongside the API in one
command — see the top-level README.)

## Pages

**Public**
- `/` — homepage: hero (with a data-driven "bookshelf" visualization built
  from real reading times), featured writing, latest writing, explore-by-type,
  series, about
- `/writing` — the full library: type filters, search, sort, pagination
- `/writing/[slug]` — reading page: reading-progress bar, share, tags,
  previous/next navigation, related writing, poetry line-break preservation,
  quote styling, OG/Twitter metadata, JSON-LD
- `/series`, `/series/[slug]` — series listing and chapter navigation
- `/about`

**Admin** (all under `/admin`, guarded client-side by a JWT check against the
API — see `AdminShell.tsx`)
- `/admin/login`
- `/admin` — dashboard: totals, most-viewed, recent activity
- `/admin/posts` (+ `?status=draft|scheduled|published`) — list, publish/
  unpublish, delete
- `/admin/posts/new`, `/admin/posts/[id]/edit` — the editor: title, type,
  category, tags, series/chapter, cover image, a lightweight HTML toolbar
  (headings/bold/italic/quote/list/link/image/video/audio/divider) with an
  inline preview toggle, draft/scheduled/published status, featured flag
- `/admin/series` — create series, mark ongoing/completed, delete
- `/admin/categories`, `/admin/tags` — simple CRUD
- `/admin/media` — upload images/audio/video, copy a URL to paste into a
  post's content or cover image, delete

## Design notes

Deliberately avoids the generic "warm cream + terracotta" AI-default palette
in favor of an ink/paper base with a book-cloth moss green and a sparing
gilt-gold accent — see the tokens at the top of `app/globals.css`. Fonts are
system stacks (a literary serif for reading, a plain sans for UI chrome) so
the build doesn't depend on fetching web fonts. Content lists use rule
dividers rather than shadowed cards throughout, in keeping with the "digital
bookshelf, not a SaaS app" brief.

## Notes on the editor

Post content is stored and rendered as HTML. Rather than pull in a full
WYSIWYG dependency, the editor is a plain `<textarea>` with a toolbar that
wraps your selection in the same tags the reading page already knows how to
style (`.prose` rules in `globals.css`) — what you write is exactly what
publishes. Toggle "Preview" to see it rendered before saving.
