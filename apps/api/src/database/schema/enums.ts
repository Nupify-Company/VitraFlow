import { pgEnum } from 'drizzle-orm/pg-core';
export const storeStatus = pgEnum('store_status', ['ACTIVE', 'INACTIVE', 'SUSPENDED']);
export const memberRole = pgEnum('member_role', ['OWNER', 'ADMIN', 'STAFF']);
export const productStatus = pgEnum('product_status', ['DRAFT', 'ACTIVE', 'HIDDEN']);
export const movementType = pgEnum('movement_type', ['IN', 'OUT', 'ADJUSTMENT', 'RETURN']);
export const shoeGender = pgEnum('shoe_gender', ['MEN', 'WOMEN', 'UNISEX']);
