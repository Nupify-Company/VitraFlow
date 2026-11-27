import { migrateTestDatabase, openTestDatabase } from './test-database.js';

const pool = await openTestDatabase();
try {
  await migrateTestDatabase(pool);
  console.log('Test migrations applied');
} finally {
  await pool.end();
}
