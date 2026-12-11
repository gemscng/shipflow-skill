---
name: shipflow-work
description: "Claim and pick up a specific ShipFlow issue"
---

Run the ShipFlow CLI from this plugin. Its entry point is `../../cli/dist/renaiss-shipflow.mjs` relative to this skill directory. Run Node with that absolute path from the user's current project. Use the arguments from this invocation. For host-specific setup and loop behavior, see `../shipflow/references/antigravity.md`.

Claim issue #$1 with `renaiss-shipflow issue work $1 --json`. Do NOT auto-branch or auto-write files — show the context and ask how to proceed.

Present the claim graphical-first (keep the triage substance verbatim — reshape, don't reword):

1. One verdict line: `Claimed #$1 — <title>`.
2. Facts table: `| Priority | Severity | Labels | Features |`.
3. Triage `relatedFiles` as a `- [ ]` checklist; `relatedCommits` as short lines.
4. The issue body as-is below.

When the fix is done, open the PR (`/shipflow-pr`), then attach evidence of the fix (`/shipflow-evidence`): before/after screenshots for a visible change, the test summary otherwise. `/shipflow-pr` prints the exact `issue evidence` command (#1487).

When `auto-pr` is active (either `renaiss-shipflow config get auto-pr --json` is `true`, or the user asked to work on this issue using `auto-pr`), do not stop after verified edits or after opening the PR: create a feature branch if on the default branch, commit via `shipflow:smart-commit` without confirm pause, push, open/update the linked PR (`renaiss-shipflow pr create --json --lint=strict --issue $1`), attach evidence, and automatically monitor and fix CI, conflicts, and reviews via `renaiss-shipflow pr monitor <pr> --timeout-minutes 10 --max-polls 20 --full --json` (plus a single-PR session cron via `CronCreate` / `schedule` running `renaiss-shipflow pr monitor <pr> --once --full --json` on exit `11` pending, auto-cancelled on `clean` / `closed` / `max-fix-attempts`) up to `max-fix-attempts` rounds. Never auto-merge — report ready for human merge once clean.
