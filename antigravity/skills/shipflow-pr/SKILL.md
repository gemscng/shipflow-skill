---
name: shipflow-pr
description: "Open a PR for review via ShipFlow"
---

Run the ShipFlow CLI from this plugin. Its entry point is `../../cli/dist/renaiss-shipflow.mjs` relative to this skill directory. Run Node with that absolute path from the user's current project. Use the arguments from this invocation. For host-specific setup and loop behavior, see `../shipflow/references/antigravity.md`.

After committing, run `renaiss-shipflow pr create --json --lint=strict --issue <n>` (`--partial` for a slice). Extra args: $ARGUMENTS

Write the body to this template (`references/message-style.md` § PR body template). The command prints `💡 readability:` advisories; fix them.

<!-- GENERATED from skills/shipflow/references/message-style.md § PR body template. Edit it there, then run: node scripts/check-pr-body-template.mjs --write -->

### PR body template

Every PR body, in this order, a blank line between sections. A reviewer
triages on the first screen, so it opens with the outcome and the risk
(#1476). The PR command appends the footer: the project and `Closes #<n>`
(`Part of #<n>` with `--partial`). Never write a `## ShipFlow context`
block or the issue link yourself; write `Fixes #<m>` only for another issue.

| # | Section | Shape |
|---|---|---|
| 1 | `**Outcome:**` | One line: what changes for users |
| 2 | `**Risk:**` | `<tier>: <why>`, the tier and file `pr ready` prints |
| 3 | **Business flow** | `message-style.md` § Business flow: before → after in roles and screens |
| 4 | **Evidence** | Images or links; each shot outlined (`browser-testing.md` § Mark what changed) |
| 5 | **Changed** | Table, area → change |
| 6 | `<details>` | **Root cause** (≤3 bullets, mermaid for a flow), **Testing** (checklist with numbers), file lists |
| 7 | `**How to revert:**` | Usually `git revert <merge sha>`, plus any migration, config or deploy step it does not undo (#1391) |

Bullets ≤12 words, cells ≤15 words; write for about 25 visible lines.
`pr create --lint=strict` exits 2 and opens nothing when the body:

- has no **Business flow** section, or a "no change" line with no reason
- runs over 50 visible lines outside `<details>`
- fails the prose lint (parallel facts written as sentences)
- has a heading that nearly matches `## Deviations from brief`

It also exits 2 when the branch changes a visible surface and no issue is
linked. The `💡 readability:` lines (Outcome first, Risk within 8 lines,
word caps) never block.

Then attach the evidence: the create command prints a `💡 evidence:` line with the `issue evidence` command for this PR — submit **all possible states added, deleted, and updated in the current code changes** (one labeled before/after screenshot pair per added, updated, or deleted UI state, or the test summary covering all added/deleted/updated states when there is no UI surface). Run it (`/shipflow-evidence`); an Evidence section in the body with nothing attached is a claim, not evidence (#1487). If a UI surface is behind a login wall, render it locally in dev mode with fake/fixture data (revert any temporary stub before committing; never ask the user to sign in — `references/browser-testing.md` §3).

After attaching evidence on a non-draft PR (when `auto-fix` is on, or when `auto-pr` was requested for this issue unless `auto-fix` is explicitly `false`), monitor CI checks, merge conflicts, native/advisory reviews, and inline threads together with `renaiss-shipflow pr monitor <pr> --timeout-minutes 10 --max-polls 20 --full --json`. Never stop after fixing another reviewer's comments (e.g. Codex/Gemini) or seeing CI turn green — re-monitor after **every post-fix push** until `status` is `"clean"` or `"closed"`.
- **`status: "needs_fix"` (`needsFix: true`)** → fix merge conflicts (`renaiss-shipflow pr sync <pr> --keep-conflicts` + `renaiss-shipflow pr conflict-check --base origin/<base>`), failing CI (`failingChecks[]`), inline `threads[]`, and advisory `bodyOnlyFindings[]`, re-test, update evidence if outputs changed, commit via `shipflow:smart-commit`, push, resolve inline threads (`renaiss-shipflow pr resolve <pr> --thread <id> --reason "fixed in <sha>"`), post a consolidated `renaiss-shipflow pr note <pr> --body "…"`, and re-run `pr monitor <pr>` until clean (capped at `max-fix-attempts` rounds per session, default 3).
- **Exit `11` (`status: "pending"` — slow CI or ShipFlow `pr_review` still running)** → register a single-PR session cron (Claude Code: `CronCreate` every 5 min, max ~12 ticks; Antigravity: `schedule` every 3–5 min, `MaxIterations: 12`; never touch unrelated PRs/issues) that runs `renaiss-shipflow pr monitor <pr> --once --full --json`, fixes any `needsFix: true` result (and re-monitors the newly pushed head), and cancels its own schedule (`CronDelete` / `manage_task`) once `status` is `"clean"`, `"closed"`, or `max-fix-attempts` is reached. On harnesses without a session scheduler (Codex/Cursor), run bounded follow-up `pr monitor <pr>` checks or report the pending status.
- **`status: "clean"` or `"closed"`** → cancel any active single-PR monitor schedule and report the PR ready for human merge (never auto-merge without explicit human confirmation).
