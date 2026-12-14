# Codex Agents

These project operating notes are standing rules for working in this repository unless the user explicitly overrides them.

## Sync Before Starting

This repo is worked on from two computers with both Claude and Codex, so local `main` is often behind `origin/main`.

1. At the start of every session, before reading or editing code, run `sh .claude/hooks/git-sync.sh` (Claude Code runs it automatically at startup; run it again if its output is not in context). It fast-forwards clean `main` with `git pull --ff-only` and reports when it skipped.
2. If the sync reports a skip or failure (local changes, another branch, diverged history, offline), stop and explain it to the user before editing. Never resolve divergence by merging, rebasing, resetting, stashing, or force-pushing without explicit approval.
3. If the sync reports that `package.json` or `package-lock.json` changed, run `npm ci` before building or testing. If schema or migration files changed, mention it; do not push the schema or run migrations unless asked.
4. Immediately before pushing, run `git pull --rebase` so work pushed from the other computer is included. If the rebase conflicts, run `git rebase --abort` and stop to ask the user; do not resolve conflicts on your own.

## Project Operating Notes

1. No unpublished work should sit in the worktree.
   If changes are real, approved, and part of completed work, they should be committed and pushed. Do not leave finished work hanging locally.

2. Always inspect the worktree before claiming a task is done.
   Run `git status` and review staged/unstaged changes. Understand what changed before summarizing.

3. Push to `main` for direct production-bound maintenance unless the user explicitly asks for a branch or PR.
   If you are unsure whether a branch/PR is required, ask before doing Git operations.

4. Do not leave dirty work uncommitted after a completed task.
   If something is intentionally not committed, say so clearly and explain why.

5. Before committing/pushing, verify when practical.
   Use the project's available checks, usually:
   - typecheck
   - tests
   - build
   - lint

   If a check cannot be run, explain why.

6. Do not casually revert user or prior work.
   Inspect existing changes, work with them, and only revert/remove them if they are clearly part of the current task or the user explicitly approves it.

7. For Railway/local database issues:
   `DATABASE_URL` may be a local blocker because Railway can inject a private internal Postgres hostname that does not resolve outside Railway. If local route curl verification fails because of this, report it clearly and do not pretend the route was locally verified.

8. For old/legacy URLs:
   Handle redirects, 404s, and 410s server-side before the React/app-shell fallback. Do not let retired URLs return a soft `200` app shell or client-side NotFound page.

9. For inherited starter modules:
   Prefer deleting active retired code over hiding, gating, disabling, or leaving it as future functionality. Do not drop database tables or rewrite historical migrations without explicit approval.

10. Final reports should include:
    - what changed
    - exact files/areas touched when useful
    - verification commands and results
    - remaining risks
    - anything that could not be locally verified
    - Git status/commit/push status when relevant

11. Trust/process rule:
    There should be no mystery unpublished work sitting in the tree. Inspect, commit, push, and report clearly.

## Public page schema (JSON-LD)

Use this as the target for future schema work. As of December 14, 2026, the shared renderers still output the full business record on interior pages. This note does not change that behavior.

Caleb Ulku recommends `Organization` and `WebSite` on every public page. Reserve full `LocalBusiness` markup for the Google Business Profile (GBP) landing page. Miles Hayat also recommends keeping business-wide location and reputation details there. Confirm which URL the GBP website button points to before changing placement. The plan below assumes it points to the homepage.

### Glass & Door Pro page plan

In addition to the site-wide types, use the following markup where the page content supports it.

| Page | Additional schema |
| --- | --- |
| Homepage (assumed GBP landing page) | Full `HomeAndConstructionBusiness` (a `LocalBusiness` subtype) and `Service` for the primary offering |
| Services hub | `Service` with the nine-service `OfferCatalog`, plus `BreadcrumbList` |
| Individual service and city pages | Page-specific `Service`, `BreadcrumbList`, and `FAQPage` when the questions and answers are visible |
| Service areas hub | `ItemList` and `BreadcrumbList` |
| Gallery, reviews, and legal pages | `BreadcrumbList` |

Keep one business identity. Use `https://glassanddoorpro.com/#business` for the organization and as the `provider.@id` on services. On the GBP landing page, use the more specific business type for that same entity. Keep the full address, coordinates, hours, service area list, and business profiles there. A city service can still specify its own `areaServed`. Breadcrumbs describe page hierarchy and do not replace the provider relationship.

When implementing, check both the initial HTML and the rendered JSON-LD. Review [shared schema helpers](shared/glass-seo.ts), [server prerendering](server/services/public-prerender.service.ts), and [client rendering](client/src/features/public/cms-hybrid-page.tsx).

### AI SEO Mastery Pro sources (member access)

- Caleb Ulku — [Master schema list](https://www.skool.com/ai-seo-mastery-pro/master-schema-list), [Schema or not to Schema?](https://www.skool.com/ai-seo-mastery-pro/schema-or-not-to-schema), and [Schema Question](https://www.skool.com/ai-seo-mastery-pro/schema-question-2)
- Miles Hayat — [AI Schema](https://www.skool.com/ai-seo-mastery-pro/ai-schema)

## Post-push deployment boundary

Once the requested changes have been pushed successfully, do not poll Railway, inspect Railway deployment status or logs, wait for a Railway deployment, fetch or curl the production website or API, or run `git pull` to determine whether Railway has deployed the changes.

Only perform post-push deployment monitoring or live-production verification when I explicitly request it in the current task. Otherwise, treat the successful push as the completion boundary and report that the push succeeded and that the Railway deployment was not verified.
