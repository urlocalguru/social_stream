# combine-sources test helper

`combine-sources.cjs` builds one local branch, `local/all-six`, from:

- the latest `beta` branch of Steve's repository (`steveseguin/social_stream`), and
- the `source/<platform>` branches on `origin` (your fork).

It combines conflicting `manifest.json` entries so all platforms load together.
It skips docs conflicts on the test branch. It does not push anything and does
not touch `main` or `beta`.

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
node combine-sources.cjs C:\social_stream_beta tango zylfr
```

After it finishes, reload the unpacked extension from the repo folder.
