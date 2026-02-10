import { generateSupportReply } from './openaiService';
import { forwardToMerchant, sendEmail } from './mailService';
import { getOrderById, getOrdersByEmail } from './shopifyService';
import { insertEmailLog } from './logService';
import { IncomingEmailPayload } from '../types/email';
import { decideEscalation } from '../utils/decision';
import { parseIncomingEmail } from '../utils/emailParser';
import { logger } from '../config/logger';

export async function processIncomingEmail(payload: IncomingEmailPayload): Promise<void> {
  const parsed = parseIncomingEmail(payload.sender, payload.subject, payload.text);

  let order = null;
  if (parsed.orderId) {
    order = await getOrderById(parsed.orderId);
  }

  if (!order && parsed.customerEmail) {
    const orders = await getOrdersByEmail(parsed.customerEmail);
    order = orders[0] ?? null;
  }

  const aiResponse = await generateSupportReply({
    customerName: parsed.customerEmail.split('@')[0],
    emailText: parsed.messageText,
    subject: parsed.subject,
    order
  });

  const replyDecision = decideEscalation(aiResponse);

  if (replyDecision.decision === 'escalation') {
    await forwardToMerchant(payload.sender, payload.subject, payload.text);
  } else {
    await sendEmail(parsed.customerEmail, `Re: ${parsed.subject}`, replyDecision.responseText);
  }

  insertEmailLog({
    senderEmail: parsed.customerEmail,
    subject: parsed.subject,
    emailText: parsed.messageText,
    orderId: parsed.orderId,
    orderDetailsJson: order ? JSON.stringify(order) : undefined,
    aiResponse,
    decision: replyDecision.decision
  });

  logger.info(
    {
      sender: parsed.customerEmail,
      decision: replyDecision.decision,
      orderId: parsed.orderId
    },
    'Processed incoming email'
  );
}
