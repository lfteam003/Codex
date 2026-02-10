import { Router } from 'express';
import { z } from 'zod';
import { env } from '../config/env';
import { processIncomingEmail } from '../services/emailProcessorService';
import { sendEmail } from '../services/mailService';
import { verifyWebhookSignature } from '../utils/webhookAuth';
import { logger } from '../config/logger';

const webhookSchema = z.object({
  source: z.enum(['gmail-webhook', 'manual']),
  sender: z.string().email().or(z.string().regex(/.+<[^>]+>/)),
  subject: z.string().default(''),
  text: z.string().min(1),
  threadId: z.string().optional()
});

const sendReplySchema = z.object({
  to: z.string().email(),
  subject: z.string().min(1),
  body: z.string().min(1)
});

export const emailRouter = Router();

emailRouter.post('/webhook/email', async (req, res, next) => {
  try {
    const rawBody = JSON.stringify(req.body ?? {});
    const signature = req.header('x-webhook-signature');

    const valid = verifyWebhookSignature(rawBody, signature, env.WEBHOOK_SHARED_SECRET);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid webhook signature' });
    }

    const payload = webhookSchema.parse(req.body);
    setImmediate(async () => {
      try {
        await processIncomingEmail(payload);
      } catch (error) {
        logger.error({ err: error }, 'Background email processing failed');
      }
    });

    return res.status(202).json({ status: 'queued' });
  } catch (error) {
    return next(error);
  }
});

emailRouter.post('/send-reply', async (req, res, next) => {
  try {
    const payload = sendReplySchema.parse(req.body);
    await sendEmail(payload.to, payload.subject, payload.body);
    return res.status(200).json({ status: 'sent' });
  } catch (error) {
    return next(error);
  }
});
