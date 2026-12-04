<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { readStoredSeenIds } from '../demo-data';

const emit = defineEmits<{
  leave: [];
  workWhileAway: [];
  receiveNow: [];
  reset: [];
}>();

const stored = ref({ tickets: readStoredSeenIds('tickets'), orders: readStoredSeenIds('orders') });

function refresh() {
  stored.value = { tickets: readStoredSeenIds('tickets'), orders: readStoredSeenIds('orders') };
}

// The library writes when you leave the page, so re-read when you come back.
const onVisible = () => document.visibilityState === 'visible' && refresh();
onMounted(() => document.addEventListener('visibilitychange', onVisible));
onUnmounted(() => document.removeEventListener('visibilitychange', onVisible));

defineExpose({ refresh });
</script>

<template>
  <aside class="panel" aria-labelledby="panel-title">
    <h2 id="panel-title">Try it</h2>
    <p class="panel-intro">
      A visit lasts until you leave the page. Whatever was on screen then counts as seen next time.
    </p>

    <ul class="actions">
      <li>
        <button type="button" class="action primary" @click="emit('workWhileAway')">
          Let your team work while you’re away
        </button>
        <p>Adds two tickets and an order behind your back, then brings you back to the app.</p>
      </li>
      <li>
        <button type="button" class="action" @click="emit('receiveNow')">Receive a ticket right now</button>
        <p>It arrives while you’re looking, so it stays new until your visit ends.</p>
      </li>
      <li>
        <button type="button" class="action" @click="emit('leave')">Leave and come back</button>
        <p>Reloads the page. Everything you saw is no longer new.</p>
      </li>
    </ul>

    <section class="storage" aria-labelledby="storage-title">
      <h3 id="storage-title">In your browser</h3>
      <p>The library keeps only IDs in localStorage, never the entries themselves.</p>
      <dl>
        <template v-for="(ids, key) in stored" :key="key">
          <dt>
            <code>since-last-visit:{{ key }}</code>
            <span>{{ ids ? `${ids.length} seen` : 'nothing yet' }}</span>
          </dt>
          <dd><code>{{ ids ? ids.join(', ') : '—' }}</code></dd>
        </template>
      </dl>
      <button type="button" class="text-button" @click="emit('reset')">Reset demo</button>
    </section>
  </aside>
</template>
