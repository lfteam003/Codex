export interface IncomingEmailPayload {
  source: 'gmail-webhook' | 'manual';
  sender: string;
  subject: string;
  text: string;
  threadId?: string;
}

export interface ParsedEmail {
  customerEmail: string;
  messageText: string;
  subject: string;
  orderId?: string;
}

export interface ReplyDecision {
  decision: 'auto-response' | 'escalation';
  responseText: string;
}
