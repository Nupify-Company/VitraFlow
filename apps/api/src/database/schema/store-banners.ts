import { pgTable, uuid, varchar, text, integer, boolean, timestamp, index, check } from 'drizzle-orm/pg-core';
import { stores } from './stores.js';
import { sql } from 'drizzle-orm';

export const storeBanners = pgTable('store_banners', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull().references(() => stores.id),
  title: varchar('title', { length: 150 }),
  imageUrl: text('image_url').notNull(),
  targetUrl: text('target_url'),
  position: integer('position').default(0).notNull(),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index('banners_store_position_idx').on(t.storeId, t.position),
  check('banners_position_check', sql`${t.position} >= 0`),
]);
