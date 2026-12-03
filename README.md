# since-last-visit

Show users what is new since their last visit: badges, counts and "new since your last visit" markers for lists and tables.

> Work in progress. Nothing is implemented yet.

## Packages

| Package | What it is |
| --- | --- |
| `@since-last-visit/core` | Framework-agnostic logic in plain TypeScript |
| `@since-last-visit/vue` | `useSinceLastVisit()` composable for Vue 3 |

## Development

```bash
pnpm install
pnpm dev:vue     # playground
pnpm test        # tests
pnpm typecheck
pnpm build
```

## Roadmap

- **v0.1** New entries by "seen IDs", stored in localStorage
- **v0.2** Optional timestamp strategy (`createdAt`) for large lists
- **v0.3** "Changed" in addition to "new" (`updatedAt` or a content hash)
- **v0.4** Mark entries as seen only once they were actually visible
- **v0.5** Ready-made divider and tab-title count
- **v0.6** Pluggable storage (own backend), cross-device
- **v0.7** Sync across open tabs
- **later** React and Angular packages on the same core
