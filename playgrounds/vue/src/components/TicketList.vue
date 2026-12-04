<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Ticket } from '../demo-data';
import { formatWhen } from '../format';

const props = defineProps<{
  tickets: Ticket[];
  isNew: (ticket: Ticket) => boolean;
}>();

const onlyNew = ref(false);

const shown = computed(() =>
  onlyNew.value ? props.tickets.filter(props.isNew) : props.tickets,
);

// The divider goes right after the last new ticket, so everything above it
// is new and everything below was there on your last visit.
const dividerBefore = computed(() => {
  const list = shown.value;
  return list.findIndex((t, i) => i > 0 && !props.isNew(t) && props.isNew(list[i - 1]!));
});

const priorityLabel = { low: 'Low', normal: 'Normal', high: 'High' } as const;
</script>

<template>
  <div class="ticket-list">
    <label class="toggle">
      <input v-model="onlyNew" type="checkbox" />
      Only new
    </label>

    <ol v-if="shown.length" class="tickets">
      <template v-for="(ticket, index) in shown" :key="ticket.id">
        <li v-if="index === dividerBefore" class="divider" aria-hidden="true">
          <span>Seen on your last visit</span>
        </li>
        <li class="ticket" :class="{ 'is-new': isNew(ticket) }">
          <span class="ticket-id">#{{ ticket.id }}</span>
          <span class="ticket-subject">
            <span v-if="isNew(ticket)" class="sr-only">New: </span>
            <mark v-if="isNew(ticket)" class="highlight">{{ ticket.subject }}</mark>
            <template v-else>{{ ticket.subject }}</template>
          </span>
          <span class="ticket-meta">
            {{ ticket.customer }}
            <span class="priority" :data-priority="ticket.priority">{{ priorityLabel[ticket.priority] }}</span>
          </span>
          <time class="ticket-when" :datetime="ticket.createdAt">{{ formatWhen(ticket.createdAt) }}</time>
        </li>
      </template>
    </ol>

    <p v-else class="empty">
      No new tickets. Turn off “Only new” to see all of them.
    </p>
  </div>
</template>
