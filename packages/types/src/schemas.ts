import { z } from 'zod';

// User schemas
export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createUserSchema = z.object({
  email: z.string().email(),
  name: z.string().optional(),
});

// Newsletter schemas
export const newsletterSchema = z.object({
  id: z.string().uuid(),
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  status: z.enum(['draft', 'scheduled', 'sent']),
  scheduledAt: z.date().optional(),
  sentAt: z.date().optional(),
  createdAt: z.date(),
  updatedAt: z.date(),
});

export const createNewsletterSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().min(1),
  scheduledAt: z.date().optional(),
});

// Subscription schemas
export const subscriptionSchema = z.object({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  email: z.string().email(),
  status: z.enum(['active', 'unsubscribed']),
  subscribedAt: z.date(),
  unsubscribedAt: z.date().optional(),
});

export const createSubscriptionSchema = z.object({
  email: z.string().email(),
});

// Export types inferred from schemas
export type UserSchema = z.infer<typeof userSchema>;
export type CreateUserSchema = z.infer<typeof createUserSchema>;
export type NewsletterSchema = z.infer<typeof newsletterSchema>;
export type CreateNewsletterSchema = z.infer<typeof createNewsletterSchema>;
export type SubscriptionSchema = z.infer<typeof subscriptionSchema>;
export type CreateSubscriptionSchema = z.infer<typeof createSubscriptionSchema>;
