import { google } from 'googleapis';
import { env } from '../config/env';
import { logger } from '../config/logger';

function getGmailClient() {
  if (!env.GMAIL_CLIENT_ID || !env.GMAIL_CLIENT_SECRET || !env.GMAIL_REFRESH_TOKEN) {
    throw new Error('Gmail API credentials are missing.');
  }

  const oauth2Client = new google.auth.OAuth2(
    env.GMAIL_CLIENT_ID,
    env.GMAIL_CLIENT_SECRET
  );

  oauth2Client.setCredentials({
    refresh_token: env.GMAIL_REFRESH_TOKEN
  });

  return google.gmail({ version: 'v1', auth: oauth2Client });
}

function toBase64Url(input: string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

export async function sendEmail(to: string, subject: string, bodyText: string): Promise<void> {
  if (!env.GMAIL_SENDER_EMAIL) {
    throw new Error('GMAIL_SENDER_EMAIL is required for sending emails.');
  }

  const gmail = getGmailClient();
  const raw = [
    `From: ${env.GMAIL_SENDER_EMAIL}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    bodyText
  ].join('\n');

  await gmail.users.messages.send({
    userId: 'me',
    requestBody: {
      raw: toBase64Url(raw)
    }
  });

  logger.info({ to, subject }, 'Email sent');
}

export async function forwardToMerchant(sender: string, subject: string, text: string): Promise<void> {
  const forwardSubject = `[ESCALATION] ${subject}`;
  const body = `Messaggio cliente da ${sender}\n\n${text}`;
  await sendEmail(env.MERCHANT_FORWARD_EMAIL, forwardSubject, body);
}
