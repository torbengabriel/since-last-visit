# since-last-visit

Show people what's new since they were last here. Highlight new tickets, orders, comments or messages in any list or table, with a tiny, headless library for Vue 3.

![A ticket list where the two newest tickets are highlighted, followed by a divider labelled "Seen on your last visit"](docs/screenshots/list.png)

**[Try the live demo](https://torbengabriel.github.io/since-last-visit/)**

> Work in progress: not published on npm yet.

## Why

When people come back to an app, the first question is usually "what changed?". Forums, chat apps and inboxes answer it with unread markers. Most other apps don't, because building it means deciding when a visit ends, where to store what was seen, and how to handle pagination, reloads and more than one tab. This library does that part. You decide what "new" looks like.

## Install

```bash
npm install @since-last-visit/vue
```

## Usage

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { useSinceLastVisit } from '@since-last-visit/vue';

const tickets = ref<Ticket[]>([]); // your list, from an API, a store, anywhere

const { isNew, newCount, isFirstVisit, markAllSeen } = useSinceLastVisit('tickets', tickets, {
  getId: (ticket) => ticket.id,
});
</script>

<template>
  <p v-if="newCount">{{ newCount }} new since your last visit</p>
  <button v-if="newCount" @click="markAllSeen">Mark all as seen</button>

  <ul>
    <li v-for="ticket in tickets" :key="ticket.id" :class="{ 'is-new': isNew(ticket) }">
      {{ ticket.subject }}
    </li>
  </ul>
</template>
```

It's headless: the library only answers "is this new?". Badges, bold rows, highlights, filters, sorting and counters are up to you.

![An orders table where the newest order is shown in bold with its number highlighted](docs/screenshots/table.png)

### Options

| Option | Default | |
| --- | --- | --- |
| `getId` | required | Returns a stable, unique ID per item |
| `storage` | `localStorage` | Where seen IDs are kept. Bring your own to sync across devices |
| `maxIds` | `1000` | How many older, off-screen IDs to remember. IDs on screen are always kept |

### What you get back

| | |
| --- | --- |
| `isNew(item)` | `true` if the item wasn't there when the visit started |
| `newCount` | Computed number of new items |
| `isFirstVisit` | `true` the very first time, when nothing can be new yet |
| `markAllSeen()` | Stores everything as seen and clears the markers right away |

## How it works

- **A visit** starts when the list is set up and ends when the page is hidden (tab switched, closed, app backgrounded) or the component is unmounted.
- **On start**, the IDs seen last time are read once and kept for the whole visit. Markers don't disappear just because you switched tabs for a moment.
- **On end**, the IDs that were on screen are stored as seen. Entries that exist on the server but never reached your screen stay new.
- **The first visit** marks nothing: there's nothing to compare against yet.
- **Only IDs are stored**, never the entries themselves.

## Packages

| Package | |
| --- | --- |
| `@since-last-visit/core` | Framework-agnostic logic in plain TypeScript |
| `@since-last-visit/vue` | `useSinceLastVisit()` for Vue 3 |

## Development

```bash
pnpm install
pnpm dev:vue     # demo app with hot reload
pnpm test
pnpm typecheck
pnpm build
```

The demo in `playgrounds/vue` is published to GitHub Pages on every push to `main`.

## License

MIT
