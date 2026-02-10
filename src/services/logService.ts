import { db } from '../db/database';

export interface LogRecordInput {
  senderEmail: string;
  subject: string;
  emailText: string;
  orderId?: string;
  orderDetailsJson?: string;
  aiResponse: string;
  decision: 'auto-response' | 'escalation';
}

export function insertEmailLog(input: LogRecordInput): void {
  const statement = db.prepare(`
    INSERT INTO email_logs (
      sender_email,
      subject,
      email_text,
      order_id,
      order_details_json,
      ai_response,
      decision,
      created_at
    ) VALUES (
      @senderEmail,
      @subject,
      @emailText,
      @orderId,
      @orderDetailsJson,
      @aiResponse,
      @decision,
      @createdAt
    )
  `);

  statement.run({
    ...input,
    createdAt: new Date().toISOString()
  });
}
