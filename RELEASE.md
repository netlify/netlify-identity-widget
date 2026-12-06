# Release Process

This repository uses [release-please](https://github.com/googleapis/release-please) for automated releases with [conventional commits](https://www.conventionalcommits.org/).

## How It Works

### Conventional Commits

All commits must follow the conventional commit format:

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

**Types:**
- `feat:` - New feature (bumps MINOR version)
- `fix:` - Bug fix (bumps PATCH version)
- `docs:` - Documentation only
- `style:` - Code style (formatting, semicolons, etc.)
- `refactor:` - Code refactoring
- `perf:` - Performance improvement
- `test:` - Adding/updating tests
- `chore:` - Maintenance tasks

**Breaking Changes:**
Add `!` after the type or include `BREAKING CHANGE:` in the footer to trigger a MAJOR version bump:
```
feat!: redesign authentication flow
```

### Release Flow

1. **Merge to main** - Push commits with conventional commit messages
2. **Release PR** - release-please automatically creates/updates a release PR with:
   - Version bump based on commit types
   - Auto-generated CHANGELOG
3. **Merge Release PR** - Creates a git tag (e.g., `v2.0.0`)
4. **GitHub Action** - On tag push, the release workflow:
   - Builds the project
   - Copies artifacts to `releases/v{major}/`
   - Commits changes back to main

### CDN Versioning

Built assets are deployed to Netlify and served from versioned folders:

| Folder | URL | Description |
|--------|-----|-------------|
| `releases/v1/` | `identity.netlify.com/v1/netlify-identity-widget.js` | Stable v1.x releases |
| `releases/v2/` | `identity.netlify.com/v2/netlify-identity-widget.js` | Future v2.x releases |

**Important:** The `releases/` folder is only updated via GitHub Actions on tagged releases, not on regular merges to main. This protects existing CDN users from breaking changes.

### Deploy Previews

Deploy previews copy build artifacts to `releases/` temporarily so the preview works. This doesn't affect production.

## Preview Releases

Prereleases are not published to npm. Every pull request, and every push to `main`, gets a preview build from [pkg.pr.new](https://pkg.pr.new) instead:

1. Open a pull request
2. The "Preview release" workflow builds the package and uploads it to pkg.pr.new
3. A comment on the pull request gives the install command, for example:

   ```bash
   npm install https://pkg.pr.new/netlify-identity-widget@<pr-number>
   ```

Preview builds have the version `0.0.0-preview-<sha>`. They never reach the npm registry and need no npm token.

A preview is installed from a URL, which npm 12 and newer block by default. Add `--allow-remote=root` to the install command there.

To try the built widget script from a pull request in a browser, use its Netlify deploy preview (see above).

## Local Development

### Commit Message Validation

Commitlint enforces conventional commits via a git hook. Invalid commits are rejected:

```bash
# ❌ Will fail
git commit -m "fixed the thing"

# ✅ Will pass
git commit -m "fix: resolve authentication timeout issue"
```

### Manual Local Release (if needed)

This will not publish to npm but can produce a release for you to use locally.

```bash
# Build and copy to a scratch folder, leaving the published releases/v{major}/ untouched
npm run build && mkdir -p releases/unreleased && cp -r build/* releases/unreleased/
```

`releases/unreleased/` is gitignored, so it never reaches the CDN.

This is typically only needed for debugging - normal releases go through release-please.
