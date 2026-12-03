<script setup lang="ts">
import { ref, watch } from 'vue';
// Later: import { useSinceLastVisit } from '@since-last-visit/vue';

type Ticket = { id: number; title: string; createdAt: string };

// Demo data only. The tickets live in localStorage so they survive a reload,
// which lets us simulate "visits" by reloading the page.
const STORAGE_KEY = 'playground:tickets';

const initialTickets: Ticket[] = [
  { id: 1, title: 'Login-Button reagiert nicht', createdAt: '2026-12-01T09:00:00Z' },
  { id: 2, title: 'Rechnung als PDF exportieren', createdAt: '2026-12-02T14:30:00Z' },
  { id: 3, title: 'Dark Mode für Einstellungen', createdAt: '2026-12-03T08:15:00Z' },
];

function loadTickets(): Ticket[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? (JSON.parse(saved) as Ticket[]) : initialTickets;
  } catch {
    return initialTickets;
  }
}

const tickets = ref<Ticket[]>(loadTickets());
watch(tickets, (value) => localStorage.setItem(STORAGE_KEY, JSON.stringify(value)), { deep: true });

let titleCounter = 1;
function addTicket() {
  const nextId = Math.max(0, ...tickets.value.map((t) => t.id)) + 1;
  tickets.value.unshift({
    id: nextId,
    title: `Neues Ticket ${titleCounter++}`,
    createdAt: new Date().toISOString(),
  });
}

function resetDemo() {
  localStorage.clear();
  location.reload();
}

// Later, step by step:
// const { isNew, newCount } = useSinceLastVisit('tickets', tickets, { getId: (t) => t.id });
</script>

<template>
  <main>
    <h1>Tickets</h1>

    <div class="toolbar">
      <button @click="addTicket">+ Neues Ticket</button>
      <button @click="resetDemo">Demo zurücksetzen</button>
    </div>

    <p class="hint">
      So testest du später: Seite laden, Tab schließen oder wechseln, neue Tickets anlegen,
      Seite neu laden. Neue Einträge sollen dann markiert sein.
    </p>

    <ul>
      <li v-for="ticket in tickets" :key="ticket.id">
        <span class="title">{{ ticket.title }}</span>
        <span class="date">{{ new Date(ticket.createdAt).toLocaleString('de-DE') }}</span>
      </li>
    </ul>
  </main>
</template>

<style>
body {
  font-family: system-ui, sans-serif;
  margin: 0;
  background: #f6f6f7;
  color: #1d1d1f;
}
main {
  max-width: 640px;
  margin: 3rem auto;
  padding: 0 1rem;
}
.toolbar {
  display: flex;
  gap: 0.5rem;
}
button {
  padding: 0.5rem 0.9rem;
  border: 1px solid #d0d0d5;
  border-radius: 8px;
  background: white;
  cursor: pointer;
}
.hint {
  color: #6e6e73;
  font-size: 0.9rem;
}
ul {
  list-style: none;
  padding: 0;
}
li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 1rem;
  margin-bottom: 0.5rem;
  background: white;
  border-radius: 8px;
}
.date {
  color: #6e6e73;
  font-size: 0.85rem;
}
/* Later: a style for new entries, e.g. li.is-new { border-left: 4px solid #0a84ff; } */
</style>
