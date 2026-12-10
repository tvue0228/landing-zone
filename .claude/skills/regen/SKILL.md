---
name: regen
description: Regenerate the committed build output for projects in this repo that have a build step (currently games/survivor-poc -> games/survivor-poc/play/). Use after changing anything under games/survivor-poc/src, public, index.html or its build config, or when the user says "regen", "rebuild" or "update the play build".
---

# Regen

The site is served straight from the repo (no Pages build), so build output for Vite projects is committed. Source
changes are not live until the output is regenerated and committed.

## Projects

| Project | Source | Committed output | Linked from |
|---|---|---|---|
| Survivor PoC | `games/survivor-poc/` | `games/survivor-poc/play/` | `index.html` card -> `games/survivor-poc/play/` |

## Steps

1. `cd games/survivor-poc && npm ci` (use `npm install` only if `package-lock.json` must change).
2. `npm run build`. This runs `tsc --noEmit` first, so a type error stops the build: fix it, don't skip it.
   Output goes to `play/` and the folder is emptied first, so stale hashed assets are removed.
3. Smoke test the built output from the repo root, the way Pages serves it:
   - `python3 -m http.server <port>` from the repo root (note its PID so you stop only that process).
   - Load `http://localhost:<port>/games/survivor-poc/play/?debug` in headless Chromium (Playwright;
     `--use-gl=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist`), click Play, wait a few seconds.
   - Require: no `pageerror`, no failed requests, and `window.__game.debugSnapshot().state === 'play'`.
   - Optional balance/regression run: `?bot&timescale=6` plays a whole game in under a minute.
4. `git status`: expect changes in `play/` (new hashed filenames, deleted old ones) plus whatever source you edited.
   If `play/` changed but no source did, check the lockfile/toolchain drifted and say so.
5. Commit source and `play/` together so the repo never has output that doesn't match its source.

## Don't

- Don't commit `node_modules/` or `dist/` (both ignored).
- Don't regenerate `data/daily-watchlist.json`: the Daily Watchlist workflow owns it.
- Don't hand-edit files in `play/`.
