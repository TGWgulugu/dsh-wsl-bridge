# Changelog

## 0.4.11 — 2026-12-27

- Restore the WSL preset on DSH 0.4.0-rc.1. Subagent tools load independently
  of the retired workflow engine. Older hosts that provide both workflow
  packages keep the workflow tool.
- Restore command output and exit codes in Bash result cards when the host
  replays a session.
- Test the packaged bridge with DSH 0.4.0-rc.1, 0.3.0-rc.5 and 0.2.2-rc.5.

## 0.4.10 — 2026-11-28

- Offer the WSL folder picker only in blank conversations. Closing the picker
  or leaving the session while DSH registers a folder cancels the pending
  navigation, so a late reply cannot switch the active conversation.
- Verify preset loading and tool registration on DSH 0.2.2-rc.5. Verify WSL
  shell and file operations on DSH 0.2.2-rc.3.

## 0.4.9 — 2026-11-17

- Verify WSL preset activation and execution with DSH 0.2.2-rc.3.
- Match the standard preset's `interrupt: false` subagent-control default.
  Discovery, messaging and waiting use the host's current tools.
- Wait for npm to expose an accepted publication before verifying its version.
  Retry registry reads with a bounded delay and publish the tarball once.
- Cover delayed publication visibility and exhausted retries in release checks.

## 0.4.8 — 2026-11-09

- Restore WSL preset activation on DSH 0.2.2-rc.1 by removing the retired
  `@deepseek-ai/dsh-tool-subagent-control/list-agents` entry. The main
  subagent-control plugin supplies the current control tools.
- Use the standard preset's `modelSelection` and `modelDiscovery` options
  for spawned subagents.
- Require DSH `>=0.2.2-rc.1` and add regression checks for the preset
  declaration and matching compatibility metadata.

## 0.4.7 — 2026-10-19

- A new conversation that selects WSL lists the current distribution's
  folders, starting at `$HOME`, and asks which folder should become the
  workspace. The folder control opens that directory instead of DSH's
  `default-workspace`. The Windows path is whatever `wslpath -w` prints on
  that computer. Esc closes the visit; choosing WSL again after leaving the
  mode asks once more. Host-wide `wsl_*` tools still use the Windows session
  directory.
- The picker keeps an opaque surface when a skin makes the app background
  translucent.
- The WSL preset description is Chinese.

## 0.4.6 — 2026-10-19

- A `WSL` session now uses the current distribution's `$HOME` as its default
  workspace. The first bash command, relative paths, and grep/glob without a
  path all start there instead of the Windows session directory. The home path
  is read once; an explicit absolute path does not trigger the lookup. Host-wide
  `wsl_*` tools still default to the session directory.

## 0.4.5 — 2026-10-19 (unreleased)

- Fail reads when `head` fails; reject incomplete transport and invalid UTF-8
  edits instead of silently changing file data. Base edit guards on the exact
  bytes read and check just before rename, including deletion detection.
- Keep replacement dollar sequences literal, preserve existing file modes,
  and refuse directory targets without leaving a temporary file inside them.
- Stop every command line when the requested working directory cannot be used.
  Background jobs use the session directory even after a persistent shell exists.
- Search prunes hidden entries and dependency trees before scanning, preserves
  single-file grep paths, anchors its status marker, reports failures, and marks
  the glob scan ceiling as truncated.
- Make release dry-runs independent of login, check official-registry auth and
  a clean working tree for publication, publish the packed tarball, and fail if
  version verification fails. Include installation/release scripts in the pack.
- Add regression coverage and opt-in real WSL tests; fix the CI mount test's
  hard-coded local path.

## 0.4.4 — 2026-10-19

- **Fix the `WSL` preset failing to load**: the `plan-mode` row was copied
  without its required `config.section`, so
  `@deepseek-ai/dsh-plan-mode` refused activation and the preset showed
  "load failed" in the mode picker while the rest of the plugin worked. The
  shipped standard preset's section text is now carried verbatim; the roster
  probe reports `wsl: broken=null`.
- Add the preset-roster diagnostic recipe used to find it (see docs/TROUBLESHOOTING.md).

## 0.4.3 — 2026-10-19

- Self-check wording: a probe has no live agent, so the job registry's refusal
  now reads as "registry reachable" instead of an error line.

## 0.4.2 — 2026-10-19

- **Fix persistent `cd`**: the bash tools passed the session directory as the
  working directory on every call, which reset the persistent shell's cwd. The
  default workdir is now only the shell's initial directory; an explicit
  `workdir` still changes it for this and later calls. Verified in a real
  desktop session (env vars persisted, cwd now does too) and pinned by the
  integration self-check (`tool cd persistence=OK`).

## 0.4.1 — 2026-10-19

- Opt-in real background-job self-check (registers a job with the host registry
  and verifies the command actually wrote its file inside the distribution).

## 0.4.0 — 2026-10-19

- Add `runInBackground` to `wsl_bash` and the WSL preset's `bash`: the command is
  registered with the host job registry (`job_output` / `job_kill`) and owns its
  own `wsl.exe` process, so the persistent shell's lifecycle cannot kill it.
  Controlled by `backgroundJobs` (default on); refuses clearly when the
  deployment composes no job registry.
- The destructive guard runs before a background registration.
- Tests: 87 cases total.

## 0.3.0 — 2026-10-19

- Add a deterministic destructive-command guard (`dangerGuard`, default on):
  recursive deletes, block-device writes, power control, `find -delete` and
  `git clean -f/-d/-x` are refused unless the call passes `allowDangerous: true`.
  Applied to both `wsl_bash` and the WSL preset's `bash`.
- Add `docs/ARCHITECTURE.md`, `docs/SECURITY.md`, `docs/TROUBLESHOOTING.md`.
- Add `npm test` (78 cases), a CI workflow (Windows, Node 22/24), and
  `scripts/install-desktop.ps1`.
- Desktop-composition smoke test: an isolated profile replicating the desktop
  bundle set (web-all / market / better-sidebar) boots with both bridge layers
  active.

## 0.2.3 — 2026-10-19

- Packaging for publish: MIT LICENSE, bilingual `locale/*.json` display metadata,
  SVG icon, CHANGELOG, and a publish-shaped `files` list; `npm pack` yields 20
  files / ~37 KB with no build step.
- Fix the integration-test hooks: environment variables (`DSH_WSL_BRIDGE_SELFCHECK`,
  `DSH_WSL_BRIDGE_MARKER`, `DSH_WSL_BRIDGE_WORLD_*`) now override the shipped row
  config instead of being overridden by it.
- Dispose the shells the self-checks open, so a probe run leaves no `wsl.exe`
  processes behind.
- Verified a **packed** install (tarball into a fresh isolated profile, not a
  link): host tools mount, the `WSL` preset mounts, and bash/grep/glob execute in
  the distribution.

## 0.2.0 — 2026-10-19

- Add the declarative `WSL` agent preset: a session created in this mode mounts
  `dsh-wsl-bridge/wsl-world`, so `bash`, `read`, `write`, `edit`, `grep` and
  `glob` all operate on Linux paths inside the distribution.
- Add in-distribution `grep` (GNU grep -E) and `glob` (find + glob matching),
  pruning hidden entries and `node_modules`/VCS metadata.
- Capture the `subprocess` service during `apply()`: a preset mount context is
  inactive after activation, so a late `ctx.subprocess` lookup now never throws.
- Persona sentence tells the model its working directory is inside WSL and that
  Windows files live under `/mnt/<drive>`.

## 0.1.0 — 2026-10-19

- First host-only build: persistent `wsl_bash` (one shell per session, `cd`
  survives between calls), binary-safe `wsl_read`/`wsl_write`, sha256-fenced
  `wsl_edit`, `wsl_path`, `wsl_env`, and a default-on routing prompt section.
- Zero dependencies, no build step; opt-in self-check for integration testing.
