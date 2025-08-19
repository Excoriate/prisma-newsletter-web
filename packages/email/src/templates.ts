// Email templates
export interface EmailTemplate {
  subject: string;
  html: string;
}

export class EmailTemplates {
  static welcome(userName?: string): EmailTemplate {
    return {
      subject: 'Welcome to our Newsletter!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333;">Welcome ${userName || 'there'}!</h1>
          <p>Thanks for subscribing to our newsletter. We're excited to have you on board!</p>
          <p>You'll receive regular updates with our latest content and insights.</p>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 12px;">
            If you no longer wish to receive these emails, you can
            <a href="{{unsubscribe_url}}">unsubscribe here</a>.
          </p>
        </div>
      `,
    };
  }

  static newsletter(title: string, content: string): EmailTemplate {
    return {
      subject: title,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333;">${title}</h1>
          <div style="line-height: 1.6;">
            ${content}
          </div>
          <hr style="margin: 20px 0; border: none; border-top: 1px solid #eee;">
          <p style="color: #666; font-size: 12px;">
            If you no longer wish to receive these emails, you can
            <a href="{{unsubscribe_url}}">unsubscribe here</a>.
          </p>
        </div>
      `,
    };
  }

  static unsubscribeConfirmation(userName?: string): EmailTemplate {
    return {
      subject: 'You have been unsubscribed',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #333;">Goodbye ${userName || 'there'}</h1>
          <p>You have been successfully unsubscribed from our newsletter.</p>
          <p>We're sorry to see you go. If you change your mind, you can always subscribe again.</p>
        </div>
      `,
    };
  }
}
