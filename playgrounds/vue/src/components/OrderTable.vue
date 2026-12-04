<script setup lang="ts">
import type { Order } from '../demo-data';
import { formatMoney, formatWhen } from '../format';

defineProps<{
  orders: Order[];
  isNew: (order: Order) => boolean;
}>();

const statusLabel = { paid: 'Paid', shipped: 'Shipped', refunded: 'Refunded' } as const;
</script>

<template>
  <div class="table-wrap">
    <table class="orders">
      <thead>
        <tr>
          <th scope="col">Order</th>
          <th scope="col">Customer</th>
          <th scope="col" class="num">Items</th>
          <th scope="col" class="num">Total</th>
          <th scope="col">Status</th>
          <th scope="col">Placed</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="order in orders" :key="order.id" :class="{ 'is-new': isNew(order) }">
          <th scope="row">
            <span v-if="isNew(order)" class="sr-only">New: </span>
            <mark v-if="isNew(order)" class="highlight">#{{ order.id }}</mark>
            <template v-else>#{{ order.id }}</template>
          </th>
          <td>{{ order.customer }}</td>
          <td class="num">{{ order.items }}</td>
          <td class="num">{{ formatMoney(order.total) }}</td>
          <td><span class="order-status" :data-status="order.status">{{ statusLabel[order.status] }}</span></td>
          <td><time :datetime="order.createdAt">{{ formatWhen(order.createdAt) }}</time></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
