// Newsletter business logic
import type { Newsletter } from '@/types';

export class NewsletterService {
  static validateTitle(title: string): boolean {
    return title.length >= 1 && title.length <= 200;
  }

  static validateContent(content: string): boolean {
    return content.length >= 1;
  }

  static canSchedule(newsletter: Newsletter): boolean {
    return newsletter.status === 'draft';
  }

  static canSend(newsletter: Newsletter): boolean {
    return newsletter.status === 'scheduled' || newsletter.status === 'draft';
  }

  static isScheduled(newsletter: Newsletter): boolean {
    return newsletter.status === 'scheduled' && newsletter.scheduledAt !== undefined;
  }

  static isSent(newsletter: Newsletter): boolean {
    return newsletter.status === 'sent' && newsletter.sentAt !== undefined;
  }
}
