// Everything in this file belongs to the demo, not to the library.
// The demo app keeps its "database" in localStorage, so reloading the page
// works like coming back to the app later.
import { createLocalStorage } from '@since-last-visit/vue';

export type Ticket = {
  id: number;
  subject: string;
  customer: string;
  priority: 'low' | 'normal' | 'high';
  createdAt: string;
};

export type Order = {
  id: number;
  customer: string;
  items: number;
  total: number;
  status: 'paid' | 'shipped' | 'refunded';
  createdAt: string;
};

const DB_KEY = 'demo:db';
const INITIALIZED_KEY = 'demo:initialized';

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

function seedTickets(): Ticket[] {
  return [
    { id: 1048, subject: 'Invoice PDF shows the wrong VAT rate', customer: 'Kaltenbach GmbH', priority: 'high', createdAt: hoursAgo(1) },
    { id: 1047, subject: 'Can we add a second admin to our account?', customer: 'Studio Nørd', priority: 'normal', createdAt: hoursAgo(3) },
    { id: 1046, subject: 'Password reset email never arrives', customer: 'Feldmann & Co.', priority: 'high', createdAt: hoursAgo(26) },
    { id: 1045, subject: 'Export to CSV cuts off long notes', customer: 'Lindqvist AB', priority: 'normal', createdAt: hoursAgo(30) },
    { id: 1044, subject: 'Request: dark mode for the dashboard', customer: 'Brauer Werkstatt', priority: 'low', createdAt: hoursAgo(52) },
    { id: 1043, subject: 'Wrong time zone in weekly report', customer: 'Kaltenbach GmbH', priority: 'normal', createdAt: hoursAgo(75) },
  ];
}

function seedOrders(): Order[] {
  return [
    { id: 30512, customer: 'Mira Hoffmann', items: 3, total: 128.4, status: 'paid', createdAt: hoursAgo(2) },
    { id: 30511, customer: 'Jonas Albrecht', items: 1, total: 49.0, status: 'shipped', createdAt: hoursAgo(27) },
    { id: 30510, customer: 'Selin Kaya', items: 2, total: 86.5, status: 'shipped', createdAt: hoursAgo(29) },
    { id: 30509, customer: 'Tom Weber', items: 5, total: 214.9, status: 'refunded', createdAt: hoursAgo(49) },
    { id: 30508, customer: 'Ana Ribeiro', items: 1, total: 19.9, status: 'shipped', createdAt: hoursAgo(73) },
  ];
}

type Db = { tickets: Ticket[]; orders: Order[] };

export function loadDb(): Db {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) return JSON.parse(raw) as Db;
  } catch {
    // fall through to fresh data
  }
  return { tickets: seedTickets(), orders: seedOrders() };
}

export function saveDb(db: Db) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}

/**
 * On the very first load we pretend you were here yesterday: everything except
 * the newest entries is stored as "seen". Otherwise the demo would open on a
 * first visit with nothing highlighted. Must run before useSinceLastVisit().
 */
export function prepareFirstDemoVisit() {
  if (localStorage.getItem(INITIALIZED_KEY)) return;

  const db = { tickets: seedTickets(), orders: seedOrders() };
  saveDb(db);

  const seen = createLocalStorage();
  seen.save('tickets', db.tickets.slice(2).map((t) => String(t.id)));
  seen.save('orders', db.orders.slice(1).map((o) => String(o.id)));

  localStorage.setItem(INITIALIZED_KEY, 'yes');
}

const incomingSubjects = [
  ['Two-factor codes rejected on Android', 'Feldmann & Co.', 'high'],
  ['How do I change the billing address?', 'Lindqvist AB', 'normal'],
  ['Team invites expire too quickly', 'Studio Nørd', 'normal'],
  ['Search ignores umlauts', 'Brauer Werkstatt', 'low'],
  ['Webhook retries flood our server', 'Kaltenbach GmbH', 'high'],
] as const;

const incomingCustomers = ['Lea Brandt', 'Omar Haddad', 'Pia Schulte', 'Nils Berg', 'Chloé Martin'];

let counter = 0;

export function makeTicket(nextId: number): Ticket {
  const [subject, customer, priority] = incomingSubjects[counter++ % incomingSubjects.length]!;
  return { id: nextId, subject, customer, priority, createdAt: new Date().toISOString() };
}

export function makeOrder(nextId: number): Order {
  const customer = incomingCustomers[counter++ % incomingCustomers.length]!;
  const items = 1 + (nextId % 4);
  return {
    id: nextId,
    customer,
    items,
    total: Math.round((items * 37.9 + (nextId % 7) * 4.5) * 100) / 100,
    status: 'paid',
    createdAt: new Date().toISOString(),
  };
}

/**
 * Simulates your team working while you're away: new entries go straight into
 * the "database" without showing up on your screen, then the page reloads.
 * Your visit ends without having seen them, so they come back as new.
 */
export function simulateActivityWhileAway(current: Db) {
  const nextTicket = Math.max(...current.tickets.map((t) => t.id)) + 1;
  const nextOrder = Math.max(...current.orders.map((o) => o.id)) + 1;

  saveDb({
    tickets: [makeTicket(nextTicket + 1), makeTicket(nextTicket), ...current.tickets],
    orders: [makeOrder(nextOrder), ...current.orders],
  });
  location.reload();
}

export function resetDemo() {
  localStorage.clear();
  location.reload();
}

/** What the library has stored, for the "In your browser" panel. */
export function readStoredSeenIds(key: string): string[] | null {
  return createLocalStorage().load(key);
}
