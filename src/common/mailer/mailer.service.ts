import { Injectable, Logger } from '@nestjs/common';

/**
 * Stub transactional-email sender. Logs instead of sending until a real
 * provider (Resend, SES, Supabase's SMTP relay, etc) is wired in — swap the
 * body of `send()` when that's decided. Kept as an injectable service so
 * every caller (forgot-password here, reply/best-answer notifications later)
 * goes through one seam.
 */
@Injectable()
export class MailerService {
  private readonly logger = new Logger(MailerService.name);

  async send(to: string, subject: string, body: string): Promise<void> {
    this.logger.log(`[stub email] to=${to} subject="${subject}"\n${body}`);
    await Promise.resolve();
  }
}
