# Set up Bipolar on this Mac

**For Claude:** the person you're helping wants Bipolar installed (or updated) on this Mac. Follow
these steps in order, run the commands yourself, and tell them in plain words what you did. Only
ask the person to do the steps marked **(person)**: they need their hands or their eyes.

Bipolar is a terminal app for working with Claude Code: tabs in **Office** and **Personal**
sections, a list of which Claude sessions need you, and sessions that keep running when the app is
closed. It doesn't send anything anywhere, and it won't change Claude Code's settings unless the
person clicks **Turn it on** inside Bipolar.

## 1. What did you receive?

- **A folder with `Bipolar.app` in it**, from a zip like `Bipolar-Mac-0.2.0.zip`: go to step 2.
- **The source code** (a folder with `package.json`, `main.js`, `renderer/`, for example a
  GitHub download or `git clone https://github.com/amoghgg/bipolar-mac`): go to step 2S.

The app runs on macOS 13 (Ventura) or newer, on both Apple Silicon and Intel Macs.

## 2. Install the app from the zip

```sh
# Run from the folder that holds Bipolar.app (unzip first if needed: ditto -x -k <zip> <folder>)
osascript -e 'quit app "Bipolar"' 2>/dev/null; sleep 2   # an update: running sessions keep going
rm -rf /Applications/Bipolar.app
ditto Bipolar.app /Applications/Bipolar.app
xattr -dr com.apple.quarantine /Applications/Bipolar.app     # it isn't from the App Store
chmod +x /Applications/Bipolar.app/Contents/Resources/app/node_modules/node-pty/prebuilds/darwin-*/spawn-helper
codesign --verify --deep /Applications/Bipolar.app && echo "app OK"
```

Quitting Bipolar doesn't stop its sessions. They live in a small background service, and the new
version reconnects to them. **Never** run `pkill`, or kill processes named `ptyd`: that ends every
running session.

Then go to step 3.

## 2S. Install from the source code

You need Node.js 20 or newer (`node -v`) and git. Then, inside the source folder:

```sh
npm install
npm run package     # builds Bipolar for this Mac's chip and installs it to /Applications
```

`npm run release` instead makes a `dist/Bipolar-Mac-<version>.zip` to give to someone else. It
needs a clean git tree.

## 3. Claude Code

Bipolar runs Claude Code, so check that it's installed: `claude --version`. If it isn't, **ask
the person before installing it**, then use Anthropic's installer:
`curl -fsSL https://claude.ai/install.sh | bash`. They sign in the first time they run `claude`.

## 4. First launch (person)

Open it with `open -a Bipolar`, then tell the person what to expect:

1. **Lock screen.** If the Mac has Touch ID, Bipolar opens behind it. First it asks for their
   name, then they press **Use Touch ID** (or ⌘↵). They can switch the lock off in **Settings
   (⌘,) → Lock screen**. On a Mac without Touch ID there's no lock.
2. **"Let Bipolar see what Claude is doing?"** If they click **Turn it on**, Bipolar adds a small
   status hook to `~/.claude/settings.json`, after backing it up as `settings.json.bipolar-backup`.
   It's optional; without it, the status is estimated. Don't edit that file yourself.
3. **Notifications:** allow them when macOS asks, so Bipolar can say when Claude finishes or needs
   them.

## 5. Check it worked

- Bipolar opens, and **⌘N** starts a new task (pick a project, or Home).
- **Settings (⌘,)** shows the version at the bottom, for example `Bipolar 0.2.0 · 7a6c802`. When
  asking for help, quote that line.
- Quit with **⌘Q** and reopen: the tabs come back with their screens intact.

## If something goes wrong

| What you see | What to do |
|---|---|
| "Bipolar is damaged and can't be opened" | `xattr -dr com.apple.quarantine /Applications/Bipolar.app`, then open again. |
| "Apple could not verify…" | **(person)** System Settings → Privacy & Security → **Open Anyway**. |
| A tab stays blank or says it couldn't start the shell | Run the `chmod +x …spawn-helper` line from step 2, then quit and reopen Bipolar. |
| `claude: command not found` inside Bipolar | Claude Code isn't on the login shell's PATH. Check `zsh -lc 'which claude'`, and fix `~/.zprofile` / `~/.zshrc`. |
| Anything else | `~/.config/switchboard/ptyd.log` (session service), and **View → Toggle Developer Tools** in a source run (`npm start`). |

## Good to know

- Settings and the tab layout live in `~/.config/switchboard/config.json`; the folder keeps
  Bipolar's old name on purpose. Deleting it resets Bipolar.
- **⌘Q** quits the window and keeps sessions running. **⌥⌘Q** ends every session and quits.
- **To uninstall:** ⌥⌘Q in Bipolar, then `rm -rf /Applications/Bipolar.app ~/.config/switchboard`.
  If they turned on the status hook, also restore `~/.claude/settings.json` from
  `settings.json.bipolar-backup`, or remove the `sb-hook` entries.
