<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Repository Instructions

Jun Kai's public portfolio at `yipjunkai.com` uses the Next.js App Router.

## Product and copy

- Write for founders and engineering leads who already have a referral. Help them verify the work quickly and reach out via the resume, email, or LinkedIn. Make GitHub evidence easy to inspect.
- Use plain, evidence-first copy. Link claims to public artifacts, prefer dated results over changing counts, and frame engineering quality in terms of what holds up in production. Avoid unsupported claims and “rigour” as a headline.
- Keep `en-SG` and `zh-SG` at parity in `messages/`. Use Singapore English (generally British spelling) in prose, including technical terms; keep code identifiers and package names as written. Blog bodies and the single resume PDF are English-only.
- Keep Tetrix current and Kipo AI in the past unless Jun Kai directs otherwise. Keep Oceanfront Hardware current, leave `projects.oceanfrontHardware.bullet3` unchanged, and omit its SKU count. Keep farwatch off the site and resume until Jun Kai confirms the write-up has landed.

## Visual design

- Keep light and dark themes at parity: a cool neutral canvas and reading surface, with hairlines and spacing between entries. Reserve the coral-to-violet gradient for branded buttons, the default badge, and code highlights. Tech badge colours are for classification; preserve text contrast.
- Use Geist for prose and Geist Mono for labels and code. Keep font setup in `src/app/[locale]/layout.tsx` and `src/app/globals.css`. The hero name is intentionally larger on mobile.
- Keep the shell capped at 1280px and the reading column at 900px. The desktop rail stays visible while `<main>` scrolls; mobile uses a top bar.
- Use 8px radii for controls and 10px for containers. Keep resting surfaces flat, reserve shadows for dialogs and interaction feedback, and preserve visible focus and reduced-motion support.

## Repository

- Pages and layouts are in `src/app/[locale]/`; `src/proxy.ts` handles locale routing. Public links and the resume URL live in `src/config.ts`.
- Read `content/blog/README.md` before editing posts or the blog implementation.
- `cv.typ` is intentionally untracked; a complete resume audit requires reviewing it explicitly.
- Use Node 26 and the pinned pnpm in `package.json`. Run the relevant CI checks before shipping: `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, `pnpm build`, and `pnpm test:e2e` after the production build.
- OpenCode MCP settings can live in the gitignored `opencode.json`. Supply `GSC_OAUTH_CLIENT_SECRETS_FILE` through the OpenCode service environment. Keep credentials and private configuration local; do not read or commit `.env`, `.env.local`, OAuth files, or tokens.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
