import { pgTable, uuid, integer, text, timestamp, foreignKey, index, check } from 'drizzle-orm/pg-core';
import { stores } from './stores.js';
import { sql } from 'drizzle-orm';
import { productVariants } from './product-variants.js';
import { storeMembers } from './store-members.js';
import { movementType } from './enums.js';

export const inventoryMovements = pgTable('inventory_movements', {
  id: uuid('id').defaultRandom().primaryKey(),
  storeId: uuid('store_id').notNull().references(() => stores.id),
  variantId: uuid('variant_id').notNull(),
  userId: uuid('user_id').notNull(),
  type: movementType('type').notNull(),
  quantityDelta: integer('quantity_delta').notNull(),
  previousQuantity: integer('previous_quantity').notNull(),
  newQuantity: integer('new_quantity').notNull(),
  reason: text('reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  foreignKey({ name: 'movements_variant_fk', columns: [t.storeId, t.variantId], foreignColumns: [productVariants.storeId, productVariants.id] }),
  foreignKey({ name: 'movements_member_fk', columns: [t.storeId, t.userId], foreignColumns: [storeMembers.storeId, storeMembers.userId] }),
  index('movements_variant_date_idx').on(t.storeId, t.variantId, t.createdAt),
  index('movements_member_idx').on(t.storeId, t.userId),
  check('movements_balance_check', sql`${t.previousQuantity} >= 0 AND ${t.newQuantity} >= 0 AND ${t.newQuantity} = ${t.previousQuantity} + ${t.quantityDelta} AND ${t.quantityDelta} <> 0`),
  check('movements_direction_check', sql`(${t.type} = 'OUT' AND ${t.quantityDelta} < 0) OR (${t.type} IN ('IN', 'RETURN') AND ${t.quantityDelta} > 0) OR ${t.type} = 'ADJUSTMENT'`),
]);
