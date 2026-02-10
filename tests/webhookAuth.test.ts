import crypto from 'crypto';
import { verifyWebhookSignature } from '../src/utils/webhookAuth';

describe('verifyWebhookSignature', () => {
  const payload = JSON.stringify({ hello: 'world' });
  const secret = 'super-secret-key';

  it('returns true for valid signature', () => {
    const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');
    expect(verifyWebhookSignature(payload, sig, secret)).toBe(true);
  });

  it('returns false for invalid signature', () => {
    expect(verifyWebhookSignature(payload, 'bad-signature', secret)).toBe(false);
  });
});
