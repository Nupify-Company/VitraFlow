import { pgTable, uuid, varchar, numeric, integer, boolean, timestamp, unique, foreignKey, check } from 'drizzle-orm/pg-core';
import { stores } from './stores.js';
import { products } from './products.js';
import { sql } from 'drizzle-orm';

export const productVariants = pgTable('product_variants', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull().references(() => stores.id),
  productId: uuid('product_id').notNull(),
  sku: varchar('sku', { length: 100 }),
  sizeBr: numeric('size_br', { precision: 4, scale: 1 }).notNull(),
  stockQuantity: integer('stock_quantity').default(0).notNull(),
  priceOverride: numeric('price_override', { precision: 12, scale: 2 }),
  isActive: boolean('is_active').default(true).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  foreignKey({ name: 'variants_product_fk', columns: [t.storeId, t.productId], foreignColumns: [products.storeId, products.id] }),
  unique('variants_store_id_uq').on(t.storeId, t.id),
  unique('variants_product_size_uq').on(t.storeId, t.productId, t.sizeBr),
  unique('variants_store_sku_uq').on(t.storeId, t.sku),
  check('variants_stock_check', sql`${t.stockQuantity} >= 0`),
  check('variants_size_check', sql`${t.sizeBr} > 0 AND ${t.sizeBr} <= 60 AND mod(${t.sizeBr} * 2, 1) = 0`),
  check('variants_price_finite_check', sql`${t.priceOverride} IS NULL OR ${t.priceOverride} <> 'NaN'::numeric`),
  check('variants_price_check', sql`${t.priceOverride} IS NULL OR ${t.priceOverride} >= 0`),
]);
