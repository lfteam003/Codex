import crypto from 'crypto';

export function verifyWebhookSignature(
  payload: string,
  signature: string | undefined,
  secret: string
): boolean {
  if (!signature) {
    return false;
  }

  const digest = crypto.createHmac('sha256', secret).update(payload).digest('hex');

  const received = Buffer.from(signature);
  const expected = Buffer.from(digest);

  if (received.length !== expected.length) {
    return false;
  }

  return crypto.timingSafeEqual(expected, received);
}
