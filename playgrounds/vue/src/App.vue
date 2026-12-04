<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue';
import { useSinceLastVisit } from '@since-last-visit/vue';
import TicketList from './components/TicketList.vue';
import OrderTable from './components/OrderTable.vue';
import DemoPanel from './components/DemoPanel.vue';
import {
  loadDb,
  makeTicket,
  prepareFirstDemoVisit,
  resetDemo,
  saveDb,
  simulateActivityWhileAway,
} from './demo-data';

// Demo setup: pretend you were here yesterday (only on the very first load).
prepareFirstDemoVisit();

const db = loadDb();
const tickets = ref(db.tickets);
const orders = ref(db.orders);
watch([tickets, orders], () => saveDb({ tickets: tickets.value, orders: orders.value }), { deep: true });

// ── The library ────────────────────────────────────────────────────────────
// One call per list. Called here in App, so the sidebar counts and the pages
// share the same state.
const ticketVisit = useSinceLastVisit('tickets', tickets, { getId: (t) => t.id });
const orderVisit = useSinceLastVisit('orders', orders, { getId: (o) => o.id });
// ───────────────────────────────────────────────────────────────────────────

const view = ref<'tickets' | 'orders'>('tickets');
const current = computed(() => (view.value === 'tickets' ? ticketVisit : orderVisit));
const currentNewCount = computed(() => current.value.newCount.value);
const pageTitle = computed(() => (view.value === 'tickets' ? 'Tickets' : 'Orders'));

const panel = useTemplateRef<InstanceType<typeof DemoPanel>>('panel');

function markAllSeen() {
  current.value.markAllSeen();
  panel.value?.refresh();
}

function receiveTicketNow() {
  const nextId = Math.max(...tickets.value.map((t) => t.id)) + 1;
  tickets.value.unshift(makeTicket(nextId));
  view.value = 'tickets';
}

// Reloading ends the visit: the library saves everything you saw.
function leaveAndComeBack() {
  location.reload();
}

function workWhileAway() {
  simulateActivityWhileAway({ tickets: tickets.value, orders: orders.value });
}

const copied = ref(false);
async function copyInstall() {
  try {
    await navigator.clipboard.writeText('npm install @since-last-visit/vue');
    copied.value = true;
    setTimeout(() => (copied.value = false), 1800);
  } catch {
    // Clipboard blocked: the command is still selectable on screen.
  }
}
</script>

<template>
  <header class="site-header">
    <div class="intro">
      <h1 class="wordmark">since-last-visit</h1>
      <p class="tagline">
        Show people what’s new since they were last here. A tiny, headless library for Vue&nbsp;3.
      </p>
    </div>
    <div class="install">
      <code>npm install @since-last-visit/vue</code>
      <button type="button" class="copy" @click="copyInstall">{{ copied ? 'Copied' : 'Copy' }}</button>
    </div>
  </header>

  <main class="stage">
    <section class="app-frame" aria-label="Demo app">
      <nav class="app-nav" aria-label="Demo app navigation">
        <p class="app-name">Helpline</p>
        <ul>
          <li>
            <button type="button" :aria-current="view === 'tickets' ? 'page' : undefined" @click="view = 'tickets'">
              Tickets
              <span v-if="ticketVisit.newCount.value" class="count">{{ ticketVisit.newCount.value }}<span class="sr-only"> new</span></span>
            </button>
          </li>
          <li>
            <button type="button" :aria-current="view === 'orders' ? 'page' : undefined" @click="view = 'orders'">
              Orders
              <span v-if="orderVisit.newCount.value" class="count">{{ orderVisit.newCount.value }}<span class="sr-only"> new</span></span>
            </button>
          </li>
        </ul>
      </nav>

      <div class="app-main">
        <div class="app-heading">
          <h2>{{ pageTitle }}</h2>
          <p class="status" aria-live="polite">
            <template v-if="current.isFirstVisit">First visit. From now on, new entries get highlighted.</template>
            <template v-else-if="currentNewCount > 0">
              {{ currentNewCount }} new since your last visit
              <button type="button" class="text-button" @click="markAllSeen">Mark all as seen</button>
            </template>
            <template v-else>Nothing new since your last visit.</template>
          </p>
        </div>

        <TicketList v-if="view === 'tickets'" :tickets="tickets" :is-new="ticketVisit.isNew" />
        <OrderTable v-else :orders="orders" :is-new="orderVisit.isNew" />
      </div>
    </section>

    <DemoPanel
      ref="panel"
      @work-while-away="workWhileAway"
      @receive-now="receiveTicketNow"
      @leave="leaveAndComeBack"
      @reset="resetDemo"
    />
  </main>
</template>
