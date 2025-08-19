// Drizzle ORM schema definitions aligned with canonical data model
import {
  index,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

// Enums per canonical data model
export const postStatusEnum = pgEnum('post_status', [
  'draft',
  'scheduled',
  'published',
  'archived',
]);
export const subscriberStatusEnum = pgEnum('subscriber_status', ['active', 'unsubscribed']);
export const emailDeliveryStatusEnum = pgEnum('email_delivery_status', [
  'pending',
  'sent',
  'delivered',
  'failed',
  'bounced',
]);

// Users table - for post authorship
export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    name: varchar('name', { length: 255 }),
    email: varchar('email', { length: 255 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  t => ({
    emailIdx: uniqueIndex('users_email_idx').on(t.email),
  }),
);

// Posts table - core content entities
export const posts = pgTable(
  'posts',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    authorId: uuid('author_id')
      .notNull()
      .references(() => users.id),
    title: varchar('title', { length: 255 }).notNull(),
    content: text('content').notNull(),
    status: postStatusEnum('status').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    scheduledFor: timestamp('scheduled_for', { withTimezone: true }),
  },
  t => ({
    authorIdx: index('posts_author_id_idx').on(t.authorId),
    statusPublishedIdx: index('posts_status_published_at_idx').on(t.status, t.publishedAt),
    statusScheduledIdx: index('posts_status_scheduled_for_idx').on(t.status, t.scheduledFor),
  }),
);

// Subscribers table - newsletter subscription management
export const subscribers = pgTable(
  'subscribers',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: varchar('email', { length: 255 }).notNull(),
    status: subscriberStatusEnum('status').notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  t => ({
    emailIdx: uniqueIndex('subscribers_email_idx').on(t.email),
    statusIdx: index('subscribers_status_idx').on(t.status),
  }),
);

// Email deliveries table - tracking email notifications
export const emailDeliveries = pgTable(
  'email_deliveries',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    postId: uuid('post_id')
      .notNull()
      .references(() => posts.id, { onDelete: 'cascade' }),
    subscriberId: uuid('subscriber_id')
      .notNull()
      .references(() => subscribers.id, { onDelete: 'cascade' }),
    emailServiceId: varchar('email_service_id', { length: 255 }),
    status: emailDeliveryStatusEnum('status').notNull().default('pending'),
    sentAt: timestamp('sent_at', { withTimezone: true }),
    deliveredAt: timestamp('delivered_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  t => ({
    postStatusIdx: index('email_deliveries_post_id_status_idx').on(t.postId, t.status),
    subscriberCreatedIdx: index('email_deliveries_subscriber_id_created_at_idx').on(
      t.subscriberId,
      t.createdAt,
    ),
    statusCreatedIdx: index('email_deliveries_status_created_at_idx').on(t.status, t.createdAt),
  }),
);

// Export types for the canonical data model
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;
export type Post = typeof posts.$inferSelect;
export type InsertPost = typeof posts.$inferInsert;
export type Subscriber = typeof subscribers.$inferSelect;
export type InsertSubscriber = typeof subscribers.$inferInsert;
export type EmailDelivery = typeof emailDeliveries.$inferSelect;
export type InsertEmailDelivery = typeof emailDeliveries.$inferInsert;
