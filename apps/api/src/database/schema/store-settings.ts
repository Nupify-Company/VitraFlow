import { pgTable, uuid, varchar, text, jsonb, timestamp } from 'drizzle-orm/pg-core';
import { stores } from './stores.js';

export const storeSettings = pgTable('store_settings', {
  storeId: uuid('store_id').primaryKey().references(() => stores.id),
  logoUrl: text('logo_url'),
  faviconUrl: text('favicon_url'),
  primaryColor: varchar('primary_color', { length: 7 }),
  secondaryColor: varchar('secondary_color', { length: 7 }),
  accentColor: varchar('accent_color', { length: 7 }),
  backgroundColor: varchar('background_color', { length: 7 }),
  textColor: varchar('text_color', { length: 7 }),
  whatsappNumber: varchar('whatsapp_number', { length: 20 }),
  instagramUrl: text('instagram_url'),
  description: text('description'),
  themeConfig: jsonb('theme_config').$type<Record<string, unknown>>().default({}).notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});
