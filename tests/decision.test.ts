import { decideEscalation } from '../src/utils/decision';

describe('decideEscalation', () => {
  it('returns escalation only when response is exactly ESCALATION', () => {
    expect(decideEscalation('ESCALATION').decision).toBe('escalation');
    expect(decideEscalation('ESCALATION\n').decision).toBe('escalation');
  });

  it('returns auto-response for any normal text', () => {
    const result = decideEscalation('Gentile cliente, il tuo ordine è in transito.');
    expect(result.decision).toBe('auto-response');
  });
});
