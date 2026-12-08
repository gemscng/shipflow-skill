# ShipFlow in Antigravity CLI

Install the published plugin with `agy plugin install https://github.com/gemscng/shipflow-skill/tree/main/antigravity`.
Run `agy plugin list --json` to find the installed path and skills. Start a new
`agy` session, then use `/shipflow:shipflow-status`, `/shipflow:shipflow-work 42`, `/shipflow:smart-commit`,
or ask for ShipFlow in natural language.

From a ShipFlow source checkout with its Bun dependencies installed, run
`node scripts/shipflow-plugin/antigravity/package.mjs`. Use
`agy plugin install ./dist/antigravity` to install the local build.

## Use the installed bundle

Resolve the plugin root from the containing references directory (three directories up).
Resolve `skills/` and `bin/` against that root. For each shell
invocation, run the bundled `node "$PLUGIN_DIR/cli/dist/renaiss-shipflow.mjs"`
in the user's project directory wherever a command says `renaiss-shipflow`.
Sign in with its `login` command after `gh auth login`. Node 20+ and GitHub CLI
are required. Keep the project's current working directory for repo detection.

## Command adaptations

- **Version and update.** Read `plugin.json` for the installed plugin version and run the bundled CLI's `--version`. To update, use `agy plugin install https://github.com/gemscng/shipflow-skill/tree/main/antigravity` and start a new session.
- **Loops.** Read the shared loop contracts and run the bundled `bin/shipflow-usage` (auto-detected inside Antigravity via `ANTIGRAVITY_AGENT` / `ANTIGRAVITY_CONVERSATION_ID`, or explicit `SHIPFLOW_USAGE_SOURCE=antigravity`). Its live reading comes from `agy -p /usage` and scopes to the active model's quota group from `${ANTIGRAVITY_APP_DATA_DIR:-~/.gemini/antigravity-cli}/settings.json` (override with `--model`/`SHIPFLOW_ANTIGRAVITY_MODEL` or `--group`/`SHIPFLOW_ANTIGRAVITY_GROUP`, or `--group all`; unknown models fail closed across all groups). When over the configured threshold, wait for the reported reset. Use Antigravity's available subagents for the loop roles or run the roles sequentially. In print mode set `SHIPFLOW_HEADLESS=1`. Keep any continuous loop attached to the session.
- **Engine.** Use `agent status --json` for status. Start `agent serve` as a session-tracked process and stop that same process on request. The `agent serve` command uses the local relay's configured Claude executable. For a server workflow powered by this installation of `agy`, configure the server's `antigravity-cli` backend. Run long-lived commands only through the host session's tracked tasks.
- **Commits & auto-PR.** Invoke `/shipflow:smart-commit` or load this plugin's `skills/smart-commit/SKILL.md`. Under `auto-pr` (default on when `issue-track=auto`), if on the default branch, create a feature branch first; skip the commit-plan confirmation pause while keeping `Assisted-by`, push, open/update the linked PR, and **always attach proof** via `issue evidence <N> --pr <P>` (read `shipflow-evidence` first: `--before`/`--after` screenshots for UI diffs or `--file` for non-UI diffs; never pass `--caption` alone and never skip or finish if `issue evidence` exits non-zero); under `auto-fix`, watch CI/reviews with bounded session checks and fix up to `max-fix-attempts`. Never auto-merge (`pr merge`) or `release` without explicit human confirmation.
- **Ambient rules and gates.** The packaged plugin includes `<plugin>/rules/AGENTS.md` (`feature-map-first.md`, `issue-track-first.md`, `smart-commit-first.md`) and a root `hooks.json` registering `PreToolUse` gates on `run_command` for bare `git commit` and bare `gh pr create` (opt out via `SHIPFLOW_SMART_COMMIT_HOOK=false` / `SHIPFLOW_ISSUE_TRACK_HOOK=false`).
