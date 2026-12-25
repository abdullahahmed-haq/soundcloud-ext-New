# GitHub workflow

How agents and contributors must work with the GitHub repository for this project.

## Repository facts

| Item | Value |
| --- | --- |
| Remote | `origin` → `https://github.com/abdullahahmed-haq/soundcloud-ext-New.git` |
| Default branch | `main` (tracks `origin/main`) |
| Auth | `gh` CLI logged in as `abdullahahmed-haq` (scopes: `repo`, `read:org`, `gist`); git uses HTTPS credentials |
| Latest release | `v1.1.0` — asset `soundcloud-player-new-v1.1.0.zip` |
| Release zip | Extension files only, `manifest.json` at the zip root |

Do not push to or modify the old repository (`soundcloud-player-new`). All work goes to
`soundcloud-ext-New`.

## Core rules

1. **Every code change is committed and pushed to `main` right away**, as its own commit,
   with a note (commit message) that states exactly what changed and why. This is how any
   change can be traced, inspected, or reverted later.
2. **One logical change per commit.** Do not mix unrelated edits, formatting sweeps, or docs
   with behavior changes unless they are part of the same change.
3. **Never create a release, tag, or version bump on your own.** A new release happens only
   after:
   - the feature is fully complete and all its commits are on `main`,
   - the working tree is clean and the code is verified,
   - **the user has explicitly confirmed** the feature works and approved the release.
4. **Never rewrite published history** (`git push --force`, `git rebase` on pushed commits,
   amending pushed commits). Fix mistakes with a new commit or `git revert`.
5. **Never commit secrets, tokens, `.DS_Store`, or build artifacts.** `.gitignore` covers
   `.DS_Store`; keep it that way.

## Per-change workflow

```sh
# 1. Make the edit, then verify
node --check background/bg.js sites.js contents/*.js ui/app.js
python3 -m json.tool manifest.json > /dev/null

# 2. Review exactly what will be committed
git status --short
git diff

# 3. Stage only the intended files (prefer explicit paths over `git add -A`)
git add <files...>

# 4. Commit with a precise note
git commit -m "<Imperative summary of the change>" -m "<What changed and why, user-visible effect>"

# 5. Push immediately
git push
```

After pushing, report to the user: the commit hash, the files changed, and a one-line
summary of the behavior change.

### Commit message format

- Subject: imperative mood, no trailing period, ≤ 72 characters, e.g.
  `Fix Spotify volume slider on mobile layout`, `Add Arabic strings for share panel`.
- Body (when the change is not trivial): bullet points naming the concrete changes, affected
  files/areas, and the reason. Mention the user-visible effect and any manual test done.
- Examples from this repo:
  - `Add Spotify Web Player support and multi-site playback`
  - `Add agent and developer documentation`
  - `Release v1.1.0`

### Finding and reverting a change

```sh
git log --oneline                 # list commits
git show <sha>                    # inspect a commit
git revert <sha>                  # undo it with a new commit, then: git push
```

## Branches

Work directly on `main` for normal changes. Use a short-lived branch only when the user asks
for one or the change is large/experimental:

```sh
git switch -c feat/<short-name>
# commit as usual, push with: git push -u origin feat/<short-name>
# after user approval: merge into main, push, delete the branch
```

## Releasing (only after explicit user approval)

A release is a version bump + annotated tag + GitHub Release with a zip asset.

1. **Confirm prerequisites**
   - User has confirmed the feature works and approved the release.
   - `git status` is clean and `main` is in sync with `origin/main` (`git pull --ff-only`).
   - Static checks pass (see above).
2. **Choose the version** (semver, `MAJOR.MINOR.PATCH`): new feature → minor, fix only →
   patch, breaking change → major. The tag is `vX.Y.Z`; `manifest.json` `"version"` is
   `X.Y.Z` (no `v`).
3. **Bump, commit, tag, push**

   ```sh
   # edit manifest.json "version" to X.Y.Z
   python3 -m json.tool manifest.json > /dev/null
   git add manifest.json
   git commit -m "Release vX.Y.Z"
   git tag -a vX.Y.Z -m "SoundCloud Player New vX.Y.Z"
   git push origin main vX.Y.Z
   ```

4. **Build the release zip from the tagged commit** (extension files only, no `.git`,
   `.DS_Store`, `docs/`, `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`):

   ```sh
   TMP="/private/var/folders/rd/mjvcd7057t747b8lc34v0hjh0000gn/T/opencode/sc-release"
   rm -rf "$TMP" && mkdir -p "$TMP"
   zip -r -q "$TMP/soundcloud-player-new-vX.Y.Z.zip" \
     manifest.json sites.js background contents ui assets icon.png README.md LICENSE.md \
     -x "*.DS_Store"
   unzip -l "$TMP/soundcloud-player-new-vX.Y.Z.zip" | tail -3   # sanity check
   ```

   Verify the zipped `manifest.json` has version `X.Y.Z` and that `background/`, `contents/`,
   `ui/`, `assets/` are present.

5. **Publish the GitHub Release**

   ```sh
   gh release create vX.Y.Z "$TMP/soundcloud-player-new-vX.Y.Z.zip" \
     --repo abdullahahmed-haq/soundcloud-ext-New \
     --title "SoundCloud Player New vX.Y.Z" \
     --notes "<release notes>"
   ```

   Release notes: short intro, `### Highlights` bullets (user-visible changes since the
   previous release), `### Install` steps (download zip → extract → `chrome://extensions` →
   Developer mode → Load unpacked → select folder with `manifest.json`).

6. **Verify**

   ```sh
   gh release view vX.Y.Z --repo abdullahahmed-haq/soundcloud-ext-New \
     --json tagName,name,url,assets --jq '{tag:.tagName,name:.name,url:.url,assets:[.assets[]|{name,size}]}'
   ```

   Confirm the tag, release URL, and zip asset name/size, then report them to the user.

### Release rollback

```sh
gh release delete vX.Y.Z --repo abdullahahmed-haq/soundcloud-ext-New --yes
git push origin :refs/tags/vX.Y.Z
git tag -d vX.Y.Z
# then revert the release commit if needed:
git revert <release-commit-sha> && git push
```

## Quick reference

| Task | Command |
| --- | --- |
| Status / diff | `git status --short`, `git diff` |
| Commit + push | `git add <files> && git commit -m "..." -m "..." && git push` |
| History | `git log --oneline` |
| Revert a change | `git revert <sha> && git push` |
| List releases | `gh release list --repo abdullahahmed-haq/soundcloud-ext-New` |
| View a release | `gh release view vX.Y.Z --repo abdullahahmed-haq/soundcloud-ext-New` |
| Download an asset | `gh release download vX.Y.Z --repo abdullahahmed-haq/soundcloud-ext-New` |
| Re-check auth | `gh auth status` |

## Do / Don't

**Do**
- Commit and push each change promptly with a clear, specific message.
- Keep `main` always loadable as an unpacked extension.
- Bump `manifest.json` version and tag together, only at release time.
- Ask the user for approval before tagging or publishing a release.
- Report commit hashes and release URLs after acting.

**Don't**
- Don't create tags/releases or bump the version without the user's explicit go-ahead.
- Don't force-push `main` or rewrite pushed history.
- Don't include docs, `.git`, or `.DS_Store` in the release zip.
- Don't push to the old `soundcloud-player-new` repository.
- Don't leave uncommitted work behind when finishing a task.
