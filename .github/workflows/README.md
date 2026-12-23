# Workflows

## Actions lockfile

`actions.lock` locks the action dependencies of these workflows.
The `Verify actions lock` workflow rejects stale or missing lock data.

After you change a `uses:` line, refresh the lockfile and then verify it.
These commands need the [`gh actions-lock`](https://github.com/github/gh-actions-lock) extension.

```bash
gh actions-lock
gh actions-lock --verify
```
