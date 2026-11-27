import { pgTable, uuid, text, varchar, integer, boolean, timestamp, foreignKey, uniqueIndex, index, check } from 'drizzle-orm/pg-core';
import { stores } from './stores.js';
import { products } from './products.js';
import { sql } from 'drizzle-orm';

export const productImages = pgTable('product_images', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull().references(() => stores.id),
  productId: uuid('product_id').notNull(),
  storageKey: text('storage_key').notNull(),
  url: text('url').notNull(),
  altText: varchar('alt_text', { length: 255 }),
  position: integer('position').default(0).notNull(),
  isPrimary: boolean('is_primary').default(false).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  foreignKey({ name: 'images_product_fk', columns: [t.storeId, t.productId], foreignColumns: [products.storeId, products.id] }),
  uniqueIndex('images_primary_uq').on(t.storeId, t.productId).where(sql`${t.isPrimary}`),
  index('images_product_position_idx').on(t.storeId, t.productId, t.position),
  check('images_position_check', sql`${t.position} >= 0`),
]);
