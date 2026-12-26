#!/usr/bin/env node
'use strict';

// Build a local test branch from Steve's current beta plus the active platform branches.
// Usage:
//   node combine-sources.cjs [repoPath] [platform ...]
// Default platform list: novakore woupi
// Only local branches are changed. Nothing is pushed.

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const DEFAULT_PLATFORMS = ['novakore', 'woupi'];
const SCRIPT_FILES = {
  novakore: 'novakore.js',
  woupi: 'woupi.js',
};
const UPSTREAM_URL = 'https://github.com/steveseguin/social_stream.git';
const BASE_BRANCH = 'beta';
const TEST_BRANCH = 'local/active';
const BASE_REF = 'refs/ssn-test/base';
const AUTHOR_NAME = 'UrLocalGuru';
const AUTHOR_EMAIL = 'GitHub@UrLocalGuru.com';

const args = process.argv.slice(2);
let repoDir = process.cwd();
if (args[0] && (/^[a-z0-9_-]+$/i.test(args[0]) === false ||
    (fs.existsSync(args[0]) && fs.statSync(args[0]).isDirectory()))) {
  repoDir = path.resolve(args.shift());
}
const platforms = args.length ? args : DEFAULT_PLATFORMS;
for (const p of platforms) {
  if (!/^[a-z0-9_-]+$/i.test(p)) {
    console.error('Bad platform name: ' + p);
    process.exit(1);
  }
}

const git = (a) => execFileSync('git', a, {
  cwd: repoDir,
  encoding: 'utf8',
  stdio: ['ignore', 'pipe', 'pipe'],
  env: {
    ...process.env,
    GIT_AUTHOR_NAME: AUTHOR_NAME,
    GIT_AUTHOR_EMAIL: AUTHOR_EMAIL,
    GIT_COMMITTER_NAME: AUTHOR_NAME,
    GIT_COMMITTER_EMAIL: AUTHOR_EMAIL,
  },
});
const info = (ref) => git(['log', '-1', '--format=%h %cs %s', ref]).trim();
const scriptFile = (p) => SCRIPT_FILES[p] || (p + '.js');
const hasBaseFile = (file) => {
  try {
    git(['cat-file', '-e', BASE_REF + ':' + file]);
    return true;
  } catch (e) {
    return false;
  }
};

function mergeManifest() {
  const ours = JSON.parse(git(['show', ':2:manifest.json']));
  const theirs = JSON.parse(git(['show', ':3:manifest.json']));
  const out = { ...ours };
  for (const k of new Set([...Object.keys(ours), ...Object.keys(theirs)])) {
    if (Array.isArray(ours[k]) && Array.isArray(theirs[k])) {
      const seen = new Set();
      out[k] = [];
      for (const v of [...ours[k], ...theirs[k]]) {
        const j = JSON.stringify(v);
        if (!seen.has(j)) {
          seen.add(j);
          out[k].push(v);
        }
      }
    } else if (out[k] === undefined) {
      out[k] = theirs[k];
    }
  }
  fs.writeFileSync(path.join(repoDir, 'manifest.json'), JSON.stringify(out, null, '\t') + '\n');
  git(['add', 'manifest.json']);
}

function mergeSites() {
  const ours = JSON.parse(git(['show', ':2:settings/sites.json']));
  const theirs = JSON.parse(git(['show', ':3:settings/sites.json']));
  const out = { ...ours };
  for (const k of Object.keys(theirs)) {
    if (!(k in out)) {
      out[k] = theirs[k];
    }
  }
  fs.writeFileSync(path.join(repoDir, 'settings/sites.json'), JSON.stringify(out, null, 2) + '\n');
  git(['add', 'settings/sites.json']);
}

function mergeSourceIcons() {
  const pattern = /const platforms = '([^']*)'/;
  const ours = git(['show', ':2:shared/config/source-icons.js']);
  const theirs = git(['show', ':3:shared/config/source-icons.js']);
  const a = pattern.exec(ours);
  const b = pattern.exec(theirs);
  if (!a || !b) {
    return false;
  }
  const tokens = Array.from(new Set((a[1] + ' ' + b[1]).split(/\s+/).filter(Boolean)));
  const merged = ours.replace(pattern, "const platforms = '" + tokens.join(' ') + "'");
  fs.writeFileSync(path.join(repoDir, 'shared/config/source-icons.js'), merged);
  git(['add', 'shared/config/source-icons.js']);
  return true;
}

function resolveConflict(file) {
  if (file === 'manifest.json') {
    mergeManifest();
    return true;
  }
  if (file === 'settings/sites.json') {
    mergeSites();
    return true;
  }
  if (file === 'shared/config/source-icons.js') {
    return mergeSourceIcons();
  }
  if (file.startsWith('docs/') || file === 'llms.txt') {
    git(['checkout', '--ours', '--', file]);
    git(['add', file]);
    return true;
  }
  return false;
}

function main() {
  try {
    git(['rev-parse', '--is-inside-work-tree']);
  } catch (e) {
    console.error('Not a git repository: ' + repoDir);
    process.exit(1);
  }

  const gitDir = git(['rev-parse', '--git-dir']).trim();
  const mergeHead = path.resolve(repoDir, gitDir, 'MERGE_HEAD');
  if (fs.existsSync(mergeHead)) {
    console.log('Aborting unfinished merge in ' + repoDir);
    git(['merge', '--abort']);
  }

  console.log('Fetching latest base from Steve\'s repo...');
  git(['fetch', '--no-tags', '--quiet', UPSTREAM_URL, '+' + BASE_BRANCH + ':' + BASE_REF]);

  console.log('Fetching active platform branches from origin...');
  const originUrl = git(['remote', 'get-url', 'origin']).trim();
  const active = [];
  for (const p of platforms) {
    try {
      git(['fetch', '--no-tags', '--quiet', originUrl,
        '+refs/heads/source/' + p + ':refs/remotes/origin/source/' + p]);
      active.push(p);
    } catch (e) {
      const file = 'sources/' + scriptFile(p);
      if (hasBaseFile(file)) {
        console.log('  source/' + p + ' is not on origin; ' + file + ' is already in base. Skipped.');
      } else {
        console.error('Missing branch source/' + p + ' on origin and ' + file + ' is not in base. Build stopped.');
        process.exit(1);
      }
    }
  }

  console.log('Resetting ' + TEST_BRANCH + ' to base ' + info(BASE_REF));
  git(['checkout', '-q', '-B', TEST_BRANCH, BASE_REF]);

  for (const p of active) {
    const ref = 'refs/remotes/origin/source/' + p;
    const msg = 'Merge source/' + p + ' into test build';
    let conflicted = false;
    try {
      git(['merge', '--no-ff', '--no-edit', '-m', msg, ref]);
    } catch (e) {
      conflicted = true;
    }
    if (conflicted) {
      const files = git(['diff', '--name-only', '--diff-filter=U']).trim().split(/\r?\n/).filter(Boolean);
      for (const f of files) {
        if (!resolveConflict(f)) {
          git(['merge', '--abort']);
          console.error('Unexpected conflict in ' + f + ' while merging source/' + p + '. Build stopped.');
          process.exit(1);
        }
      }
      git(['commit', '--no-edit', '-m', msg]);
    }
    console.log('  merged source/' + p + ' (' + info(ref) + ')');
  }

  const manifest = JSON.parse(fs.readFileSync(path.join(repoDir, 'manifest.json'), 'utf8'));
  const contentScripts = JSON.stringify(manifest.content_scripts || []);
  for (const p of active) {
    const file = scriptFile(p);
    const full = path.join(repoDir, 'sources', file);
    if (!fs.existsSync(full)) {
      throw new Error('Missing source file after merge: sources/' + file);
    }
    if (!contentScripts.includes('./sources/' + file)) {
      throw new Error('Missing manifest entry after merge: ./sources/' + file);
    }
    execFileSync(process.execPath, ['--check', full], { stdio: 'pipe' });
  }

  console.log('');
  console.log('Base:  ' + info(BASE_REF));
  console.log('Built: ' + TEST_BRANCH + (active.length ? ' with ' + active.join(', ') : ' (no active branches merged)'));
  console.log('Docs conflicts are skipped on this test branch, by design.');
  console.log('Load the unpacked extension or SSApp local source override from: ' + repoDir);
}

main();
