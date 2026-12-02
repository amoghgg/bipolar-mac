# Bipolar for macOS

> **Installing it?** Give this folder (or the release zip) to Claude and say "set this up".
> The steps it follows are in [SETUP-WITH-CLAUDE.md](SETUP-WITH-CLAUDE.md). Ready-made builds are
> under [Releases](https://github.com/amoghgg/bipolar-mac/releases).

A terminal workstation for macOS (formerly Switchboard) with separate **Office** and **Personal**
sections, locked behind Touch ID (or your own face service).

- Projects per section; click to open a shell, ✳ to start Claude in it.
- Sessions live in a background service (`ptyd.js`): quitting the app (⌘Q) keeps every shell and
  Claude session running; reopening reconnects with full scrollback. ⌥⌘Q ends them all.
- After a reboot, Claude tabs resume their own conversation (`claude --resume <id>`).
- Waiting-on-you list, notifications and dock badge when Claude finishes or needs permission.
- Splits (⌘D / ⇧⌘D), find (⌘F), jump to anything (⌘P), ⌘1 / ⌘2 to switch sections, ⌘J next waiting session.
- Claude-friendly keys: Shift+↵ newline, ⌥ as Meta, drag files in to paste paths, ⌘-click links.

Config: `~/.config/switchboard/config.json`. Build + install on this Mac: `npm run package`.

## Precise Claude status (optional)

Without hooks, status is estimated from terminal activity. On first launch Bipolar offers to add
its helper (`~/.config/switchboard/bin/sb-hook`) to `~/.claude/settings.json`, after backing the
file up; it can also be turned on later in Settings. The helper exits immediately outside Bipolar,
so other terminals are unaffected.

## Releases

1. Bump `version` in `package.json` and commit.
2. `npm run release` → `dist/Bipolar-Mac-<version>.zip` (universal app, ad-hoc signed, plus
   SETUP-WITH-CLAUDE.md). Settings shows the version and commit it was built from.
3. `git tag v<version> && git push --tags`, then
   `gh release create v<version> dist/Bipolar-Mac-<version>.zip`.

The Windows version (no lock, PowerShell, tested on real Windows in CI) is `amoghgg/bipolar-win`.
