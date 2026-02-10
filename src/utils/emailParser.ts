import { ParsedEmail } from '../types/email';

const ORDER_ID_REGEX = /(?:order\s*(?:id|number|#)?\s*[:#-]?\s*)(\d{4,})/i;

export function parseIncomingEmail(sender: string, subject: string, text: string): ParsedEmail {
  const senderMatch = sender.match(/<([^>]+)>/);
  const customerEmail = senderMatch?.[1] ?? sender.trim().toLowerCase();

  const combinedText = `${subject}\n${text}`;
  const orderMatch = combinedText.match(ORDER_ID_REGEX);

  return {
    customerEmail,
    subject,
    messageText: text,
    orderId: orderMatch?.[1]
  };
}
