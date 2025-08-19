// Subscription business logic
import type { Subscription } from '@/types';

export class SubscriptionService {
  static isActive(subscription: Subscription): boolean {
    return subscription.status === 'active';
  }

  static isUnsubscribed(subscription: Subscription): boolean {
    return subscription.status === 'unsubscribed';
  }

  static canUnsubscribe(subscription: Subscription): boolean {
    return subscription.status === 'active';
  }

  static canResubscribe(subscription: Subscription): boolean {
    return subscription.status === 'unsubscribed';
  }

  static validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}
