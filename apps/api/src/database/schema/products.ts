import { pgTable, uuid, varchar, text, numeric, boolean, timestamp, unique, index, check } from 'drizzle-orm/pg-core';
import { stores } from './stores.js';
import { sql } from 'drizzle-orm';
import { productStatus, shoeGender } from './enums.js';

export const products = pgTable('products', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull().references(() => stores.id),
  name: varchar('name', { length: 200 }).notNull(),
  slug: varchar('slug', { length: 200 }).notNull(),
  description: text('description'),
  brand: varchar('brand', { length: 100 }),
  gender: shoeGender('gender').notNull(),
  price: numeric('price', { precision: 12, scale: 2 }).notNull(),
  compareAtPrice: numeric('compare_at_price', { precision: 12, scale: 2 }),
  status: productStatus('status').default('DRAFT').notNull(),
  isFeatured: boolean('is_featured').default(false).notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  unique('products_store_id_uq').on(t.storeId, t.id),
  unique('products_store_slug_uq').on(t.storeId, t.slug),
  index('products_store_status_idx').on(t.storeId, t.status),
  check('products_price_finite_check', sql`${t.price} <> 'NaN'::numeric AND (${t.compareAtPrice} IS NULL OR ${t.compareAtPrice} <> 'NaN'::numeric)`),
  check('products_price_check', sql`${t.price} >= 0 AND (${t.compareAtPrice} IS NULL OR ${t.compareAtPrice} >= ${t.price})`),
]);
