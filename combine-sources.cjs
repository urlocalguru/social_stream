#!/usr/bin/env node
'use strict';

// Build a local test branch from Steve's current beta plus the platform branches.
// Usage:
//   node combine-sources.cjs [repoPath] [platform ...]
// Default platform list: tango zylfr xive woupi sver pogden
// Only local branches are changed. Nothing is pushed.

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const DEFAULT_PLATFORMS = ['tango', 'zylfr', 'xive', 'woupi', 'sver', 'pogden'];
const SCRIPT_FILES = {
  tango: 'tango.js',
  zylfr: 'zylfr.js',
  xive: 'thexive.js',
  woupi: 'woupi.js',
  sver: 'sver.js',
  pogden: 'pogden.js',
};
const UPSTREAM_URL = 'https://github.com/steveseguin/social_stream.git';
const BASE_BRANCH = 'beta';
const TEST_BRANCH = 'local/all-six';
const BASE_REF = 'refs/ssn-test/base';
const AUTHOR_NAME = 'UrLocalGuru';
const AUTHOR_EMAIL = 'GitHub@UrLocalGuru.com';

const args = process.argv.slice(2);
let repoDir = process.cwd();
if (args[0] && !DEFAULT_PLATFORMS.includes(args[0])) {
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

  console.log('Fetching platform branches from origin...');
  const originUrl = git(['remote', 'get-url', 'origin']).trim();
  const refspecs = platforms.map((p) => '+refs/heads/source/' + p + ':refs/remotes/origin/source/' + p);
  git(['fetch', '--no-tags', '--quiet', originUrl, ...refspecs]);

  console.log('Resetting ' + TEST_BRANCH + ' to base ' + info(BASE_REF));
  git(['checkout', '-q', '-B', TEST_BRANCH, BASE_REF]);

  for (const p of platforms) {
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
        if (f === 'manifest.json') {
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
        } else if (f.startsWith('docs/')) {
          git(['checkout', '--ours', '--', f]);
          git(['add', f]);
        } else {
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
  for (const p of platforms) {
    const file = SCRIPT_FILES[p] || (p + '.js');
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
  console.log('Built: ' + TEST_BRANCH + ' with ' + platforms.join(', '));
  console.log('Docs conflicts are skipped on this test branch, by design.');
  console.log('Load the unpacked extension from: ' + repoDir);
}

try {
  main();
} catch (e) {
  const detail = (e && e.stderr ? String(e.stderr).trim() : '') || (e && e.message) || String(e);
  console.error('ERROR: ' + detail);
  process.exit(1);
}
