import { parseIncomingEmail } from '../src/utils/emailParser';

describe('parseIncomingEmail', () => {
  it('extracts customer email and order ID from sender and email text', () => {
    const parsed = parseIncomingEmail(
      'Mario Rossi <mario@example.com>',
      'Richiesta sul mio ordine',
      'Ciao, aggiornamenti ordine #123456?'
    );

    expect(parsed.customerEmail).toBe('mario@example.com');
    expect(parsed.orderId).toBe('123456');
    expect(parsed.subject).toBe('Richiesta sul mio ordine');
  });

  it('handles plain sender email without order ID', () => {
    const parsed = parseIncomingEmail('customer@example.com', 'Info', 'Nessun ordine indicato');

    expect(parsed.customerEmail).toBe('customer@example.com');
    expect(parsed.orderId).toBeUndefined();
  });
});
