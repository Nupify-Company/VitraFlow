import { pgTable, uuid, timestamp, unique, index } from 'drizzle-orm/pg-core';
import { stores } from './stores.js';
import { users } from './users.js';
import { memberRole } from './enums.js';

export const storeMembers = pgTable('store_members', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull().references(() => stores.id),
  userId: uuid('user_id').notNull().references(() => users.id),
  role: memberRole('role').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  unique('store_members_store_user_uq').on(t.storeId, t.userId),
  index('store_members_user_idx').on(t.userId),
]);
