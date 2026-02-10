import { ReplyDecision } from '../types/email';

export function decideEscalation(aiText: string): ReplyDecision {
  const normalized = aiText.trim();
  if (normalized === 'ESCALATION') {
    return {
      decision: 'escalation',
      responseText: normalized
    };
  }

  return {
    decision: 'auto-response',
    responseText: aiText
  };
}
