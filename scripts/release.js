// npm run release → dist/Bipolar-Mac-<version>.zip, ready to hand to anyone (or to their Claude).
//
// The zip holds Bipolar.app (universal: Apple Silicon and Intel) and SETUP-WITH-CLAUDE.md, the
// step-by-step install a Claude on the other Mac follows. It does not touch /Applications here;
// `npm run package` is still the way to install on this Mac.
const { packager } = require('@electron/packager');
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const pkg = require('../package.json');
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { stdio: 'inherit', ...opts });
const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8' }).trim();

(async () => {
  if (git('status', '--porcelain', '--untracked-files=no')) {
    console.error('Commit your changes first: a release is built from a commit, so its build number means something.');
    process.exit(1);
  }
  const info = { version: pkg.version, commit: git('rev-parse', '--short', 'HEAD'), date: new Date().toISOString().slice(0, 10) };
  fs.writeFileSync(path.join(ROOT, 'build-info.json'), JSON.stringify(info, null, 2) + '\n');
  try {
    const [out] = await packager({
      dir: ROOT, name: 'Bipolar', platform: 'darwin', arch: 'universal', out: path.join(ROOT, 'dist', 'release'), overwrite: true,
      icon: path.join(ROOT, 'build', 'icon.icns'), appBundleId: 'com.amoghbajpai.switchboard', appVersion: pkg.version,
      buildVersion: info.commit, extendInfo: path.join(ROOT, 'build', 'Info.extra.plist'), asar: false, prune: true,
      // node-pty already ships both Mac builds side by side (prebuilds/darwin-arm64 and -x64), and
      // each copy is the same in both halves, so the universal stitcher keeps one as is.
      osxUniversal: { x64ArchFiles: '**/node_modules/node-pty/**/{*.node,spawn-helper}' },
      ignore: [/^\/dist/, /^\/\.git/, /^\/scripts/, /prebuilds\/win32-/, /\.pdb$/],
    });
    const app = path.join(out, 'Bipolar.app');
    const helpers = path.join(app, 'Contents', 'Resources', 'app', 'node_modules', 'node-pty', 'prebuilds');
    for (const d of fs.readdirSync(helpers)) try { fs.chmodSync(path.join(helpers, d, 'spawn-helper'), 0o755); } catch {}
    // Not notarised (no Apple developer account), so sign it ad hoc: an Apple Silicon Mac refuses
    // to run a bundle whose signature no longer matches, and packaging changes the Electron binary.
    run('codesign', ['--force', '--deep', '--sign', '-', app]);
    run('codesign', ['--verify', '--deep', app]);

    const stage = path.join(ROOT, 'dist', 'release', `Bipolar-Mac-${pkg.version}`);
    fs.rmSync(stage, { recursive: true, force: true });
    fs.mkdirSync(stage, { recursive: true });
    run('ditto', [app, path.join(stage, 'Bipolar.app')]);
    fs.copyFileSync(path.join(ROOT, 'SETUP-WITH-CLAUDE.md'), path.join(stage, 'SETUP-WITH-CLAUDE.md'));
    const zip = path.join(ROOT, 'dist', `Bipolar-Mac-${pkg.version}.zip`);
    fs.rmSync(zip, { force: true });
    run('ditto', ['-c', '-k', '--keepParent', stage, zip]);
    console.log(`\n${path.relative(ROOT, zip)}  (Bipolar ${info.version} · ${info.commit})`);
  } finally {
    fs.rmSync(path.join(ROOT, 'build-info.json'), { force: true });
  }
})().catch((e) => { console.error(e); process.exit(1); });
