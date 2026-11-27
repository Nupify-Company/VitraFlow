import { randomUUID } from 'node:crypto';
import { drizzle } from 'drizzle-orm/node-postgres';
import type { Pool, PoolClient } from 'pg';
import * as schema from '../src/database/schema/index.js';
import { migrateTestDatabase, openTestDatabase } from './test-database.js';

const storeId = randomUUID();
const otherStoreId = randomUUID();
const productId = randomUUID();
const otherProductId = randomUUID();
const categoryId = randomUUID();
const otherCategoryId = randomUUID();
const userId = randomUUID();
const otherUserId = randomUUID();
const variantId = randomUUID();
const product = {
  storeId,
  gender: 'UNISEX',
  name: 'Fixture',
  slug: productId,
  price: '100.00',
} as const;
const variant = { storeId, productId, sizeBr: '38.5', sku: productId };
const movement = {
  storeId,
  variantId,
  userId,
  type: 'IN',
  previousQuantity: 0,
  quantityDelta: 1,
  newQuantity: 1,
} as const;

let pool: Pool | undefined;
let client: PoolClient | undefined;
let db: ReturnType<typeof drizzle<typeof schema, PoolClient>>;

beforeAll(async () => {
  pool = await openTestDatabase();
  await migrateTestDatabase(pool);
  client = await pool.connect();
  await client.query('BEGIN');
  db = drizzle(client, { schema });

  await db.insert(schema.stores).values([
    { id: storeId, name: 'Fixture', slug: storeId },
    { id: otherStoreId, name: 'Fixture', slug: otherStoreId },
  ]);
  await db.insert(schema.users).values([
    {
      id: userId,
      name: 'Fixture',
      email: `${userId}@example.test`,
      passwordHash: 'fixture',
    },
    {
      id: otherUserId,
      name: 'Fixture',
      email: `${otherUserId}@example.test`,
      passwordHash: 'fixture',
    },
  ]);
  await db.insert(schema.storeMembers).values([
    { storeId, userId, role: 'OWNER' },
    { storeId: otherStoreId, userId: otherUserId, role: 'OWNER' },
  ]);
  await db.insert(schema.products).values([
    { ...product, id: productId },
    { ...product, id: otherProductId, storeId: otherStoreId },
  ]);
  await db.insert(schema.categories).values([
    { storeId, id: categoryId, name: 'Fixture', slug: categoryId },
    {
      storeId: otherStoreId,
      id: otherCategoryId,
      name: 'Fixture',
      slug: categoryId,
    },
  ]);
  await db
    .insert(schema.productCategories)
    .values({ storeId, productId, categoryId });
  await db.insert(schema.productVariants).values({ ...variant, id: variantId });
  await db.insert(schema.productImages).values({
    storeId,
    productId,
    storageKey: 'fixture',
    url: 'fixture',
    isPrimary: true,
  });
  await db.insert(schema.inventoryMovements).values(movement);
});

afterAll(async () => {
  try {
    await client?.query('ROLLBACK');
  } finally {
    client?.release();
    await pool?.end();
  }
});

async function rejectsConstraint(
  write: () => PromiseLike<unknown>,
  constraint: string,
  code: string,
) {
  if (!client) throw new Error('Test database not connected');
  await client.query('SAVEPOINT invalid_row');
  try {
    await expect(write()).rejects.toMatchObject({
      cause: { constraint, code },
    });
  } finally {
    await client.query('ROLLBACK TO SAVEPOINT invalid_row');
    await client.query('RELEASE SAVEPOINT invalid_row');
  }
}

it('migrates the isolated database and creates exactly the eleven application tables', async () => {
  const result = await client?.query<{ tablename: string }>(
    "SELECT tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename",
  );
  expect(result?.rows.map(({ tablename }) => tablename)).toEqual([
    'categories',
    'inventory_movements',
    'product_categories',
    'product_images',
    'product_variants',
    'products',
    'store_banners',
    'store_members',
    'store_settings',
    'stores',
    'users',
  ]);
});

it('rejects negative stock and unsupported sizes', async () => {
  await rejectsConstraint(
    () =>
      db
        .insert(schema.productVariants)
        .values({ ...variant, stockQuantity: -1, sku: null, sizeBr: '39' }),
    'variants_stock_check',
    '23514',
  );
  await rejectsConstraint(
    () =>
      db
        .insert(schema.productVariants)
        .values({ ...variant, sku: null, sizeBr: '39.2' }),
    'variants_size_check',
    '23514',
  );
});

it('rejects negative prices, invalid comparison prices and NaN', async () => {
  for (const price of ['-1', 'NaN']) {
    await rejectsConstraint(
      () =>
        db
          .insert(schema.products)
          .values({ ...product, slug: randomUUID(), price }),
      price === 'NaN' ? 'products_price_finite_check' : 'products_price_check',
      '23514',
    );
    await rejectsConstraint(
      () =>
        db.insert(schema.productVariants).values({
          ...variant,
          sizeBr: '39',
          sku: null,
          priceOverride: price,
        }),
      price === 'NaN' ? 'variants_price_finite_check' : 'variants_price_check',
      '23514',
    );
  }
  await rejectsConstraint(
    () =>
      db
        .insert(schema.products)
        .values({ ...product, slug: randomUUID(), compareAtPrice: '99' }),
    'products_price_check',
    '23514',
  );
  await rejectsConstraint(
    () =>
      db
        .insert(schema.products)
        .values({ ...product, slug: randomUUID(), compareAtPrice: 'NaN' }),
    'products_price_finite_check',
    '23514',
  );
});

it('rejects repeated sizes per product and SKUs per store', async () => {
  await rejectsConstraint(
    () => db.insert(schema.productVariants).values({ ...variant, sku: null }),
    'variants_product_size_uq',
    '23505',
  );
  await rejectsConstraint(
    () =>
      db.insert(schema.productVariants).values({ ...variant, sizeBr: '39' }),
    'variants_store_sku_uq',
    '23505',
  );
});

it('allows the same SKU in a different store', async () => {
  await expect(
    db.insert(schema.productVariants).values({
      ...variant,
      storeId: otherStoreId,
      productId: otherProductId,
    }),
  ).resolves.toBeDefined();
});

it('rejects associations, variants, images and movements crossing tenant boundaries', async () => {
  await rejectsConstraint(
    () =>
      db
        .insert(schema.productCategories)
        .values({ storeId, productId, categoryId: otherCategoryId }),
    'pc_category_fk',
    '23503',
  );
  await rejectsConstraint(
    () =>
      db.insert(schema.productCategories).values({
        storeId: otherStoreId,
        productId,
        categoryId: otherCategoryId,
      }),
    'pc_product_fk',
    '23503',
  );
  await rejectsConstraint(
    () =>
      db
        .insert(schema.productVariants)
        .values({ ...variant, storeId: otherStoreId, sku: null }),
    'variants_product_fk',
    '23503',
  );
  await rejectsConstraint(
    () =>
      db.insert(schema.productImages).values({
        storeId: otherStoreId,
        productId,
        storageKey: 'other',
        url: 'fixture',
      }),
    'images_product_fk',
    '23503',
  );
  await rejectsConstraint(
    () =>
      db
        .insert(schema.inventoryMovements)
        .values({ ...movement, userId: otherUserId }),
    'movements_member_fk',
    '23503',
  );
  await rejectsConstraint(
    () =>
      db
        .insert(schema.inventoryMovements)
        .values({ ...movement, storeId: otherStoreId, userId: otherUserId }),
    'movements_variant_fk',
    '23503',
  );
});

it('rejects inconsistent movement balances and directions', async () => {
  await rejectsConstraint(
    () =>
      db
        .insert(schema.inventoryMovements)
        .values({ ...movement, newQuantity: 5 }),
    'movements_balance_check',
    '23514',
  );
  await rejectsConstraint(
    () =>
      db.insert(schema.inventoryMovements).values({ ...movement, type: 'OUT' }),
    'movements_direction_check',
    '23514',
  );
});

it('enforces slug, membership, association, email and primary image uniqueness', async () => {
  await rejectsConstraint(
    () => db.insert(schema.stores).values({ name: 'Duplicate', slug: storeId }),
    'stores_slug_unique',
    '23505',
  );
  await rejectsConstraint(
    () => db.insert(schema.products).values(product),
    'products_store_slug_uq',
    '23505',
  );
  await rejectsConstraint(
    () =>
      db
        .insert(schema.categories)
        .values({ storeId, name: 'Duplicate', slug: categoryId }),
    'categories_store_slug_uq',
    '23505',
  );
  await rejectsConstraint(
    () =>
      db.insert(schema.storeMembers).values({ storeId, userId, role: 'STAFF' }),
    'store_members_store_user_uq',
    '23505',
  );
  await rejectsConstraint(
    () =>
      db
        .insert(schema.productCategories)
        .values({ storeId, productId, categoryId }),
    'product_categories_store_id_product_id_category_id_pk',
    '23505',
  );
  await rejectsConstraint(
    () =>
      db.insert(schema.users).values({
        name: 'Duplicate',
        email: `${userId}@example.test`.toUpperCase(),
        passwordHash: 'fixture',
      }),
    'users_email_ci_uq',
    '23505',
  );
  await rejectsConstraint(
    () =>
      db.insert(schema.productImages).values({
        storeId,
        productId,
        storageKey: 'duplicate',
        url: 'fixture',
        isPrimary: true,
      }),
    'images_primary_uq',
    '23505',
  );
});
