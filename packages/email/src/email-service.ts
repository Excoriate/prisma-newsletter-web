import type { Newsletter, User } from '@/types';
// Email service abstraction
import { Resend } from 'resend';

export interface EmailProvider {
  sendNewsletter(newsletter: Newsletter, recipients: User[]): Promise<void>;
  sendWelcomeEmail(user: User): Promise<void>;
  sendUnsubscribeConfirmation(user: User): Promise<void>;
}

export class ResendEmailService implements EmailProvider {
  private resend: Resend;

  constructor(apiKey: string) {
    this.resend = new Resend(apiKey);
  }

  async sendNewsletter(newsletter: Newsletter, recipients: User[]): Promise<void> {
    const emails = recipients.map(user => ({
      from: 'newsletter@example.com',
      to: user.email,
      subject: newsletter.title,
      html: newsletter.content,
    }));

    // Send emails in batches to avoid rate limits
    const batchSize = 100;
    for (let i = 0; i < emails.length; i += batchSize) {
      const batch = emails.slice(i, i + batchSize);
      await Promise.all(batch.map(email => this.resend.emails.send(email)));
    }
  }

  async sendWelcomeEmail(user: User): Promise<void> {
    await this.resend.emails.send({
      from: 'newsletter@example.com',
      to: user.email,
      subject: 'Welcome to our Newsletter!',
      html: `<h1>Welcome ${user.name || user.email}!</h1><p>Thanks for subscribing to our newsletter.</p>`,
    });
  }

  async sendUnsubscribeConfirmation(user: User): Promise<void> {
    await this.resend.emails.send({
      from: 'newsletter@example.com',
      to: user.email,
      subject: 'You have been unsubscribed',
      html: `<h1>Goodbye ${user.name || user.email}</h1><p>You have been successfully unsubscribed from our newsletter.</p>`,
    });
  }
}
