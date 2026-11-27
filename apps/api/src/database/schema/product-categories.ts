import { pgTable, uuid, primaryKey, foreignKey, index } from 'drizzle-orm/pg-core';
import { stores } from './stores.js';
import { products } from './products.js';
import { categories } from './categories.js';

export const productCategories = pgTable('product_categories', {
  storeId: uuid('store_id').notNull().references(() => stores.id),
  productId: uuid('product_id').notNull(),
  categoryId: uuid('category_id').notNull(),
}, (t) => [
  primaryKey({ columns: [t.storeId, t.productId, t.categoryId] }),
  foreignKey({ name: 'pc_product_fk', columns: [t.storeId, t.productId], foreignColumns: [products.storeId, products.id] }),
  foreignKey({ name: 'pc_category_fk', columns: [t.storeId, t.categoryId], foreignColumns: [categories.storeId, categories.id] }),
  index('pc_category_idx').on(t.storeId, t.categoryId),
]);
