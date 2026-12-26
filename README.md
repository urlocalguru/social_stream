# combine-sources test helper

`combine-sources.cjs` builds one local branch, `local/active`, from:

- the latest `beta` branch of Steve's repository (`steveseguin/social_stream`), and
- the active `source/<platform>` branches on `origin` (your fork): `novakore` and `woupi` by default.

The earlier sources (Tango, Zylfr, Xive, S.V.E.R and Pogden) are already in Steve's `beta`, so the script gets them from the base. If a platform branch is gone from `origin` and its script is already in `beta`, the script skips it with a message.

It combines conflicting `manifest.json` entries, `settings/sites.json` keys and `shared/config/source-icons.js` platform names so all active platforms load together. It keeps the base version of conflicting docs files on the test branch. It does not push anything and does not touch `main` or `beta`.

## Run

Copy the script anywhere (for example `C:\ssn-tools\combine-sources.cjs`) and run:

```
node combine-sources.cjs C:\social_stream_beta
```

Or run from inside the repo checkout with no path:

```
node combine-sources.cjs
```

You can choose platforms after the path:

```
node combine-sources.cjs C:\social_stream_beta novakore
```

After it finishes, point the SSApp local source override, or the unpacked extension, at the repo folder.
