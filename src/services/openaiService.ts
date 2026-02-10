import OpenAI from 'openai';
import { env } from '../config/env';
import { ShopifyOrder } from '../types/shopify';

const client = new OpenAI({ apiKey: env.OPENAI_API_KEY });

const systemPrompt =
  'You are an AI assistant for Shopify store support. Given the email content and available order info like order status, tracking and shipping company, generate a concise, friendly, and correct email reply. If unable to handle, output only the word ESCALATION. Respond in Italian.';

export async function generateSupportReply(input: {
  customerName?: string;
  emailText: string;
  subject: string;
  order?: ShopifyOrder | null;
}): Promise<string> {
  const userPrompt = [
    `Oggetto email: ${input.subject}`,
    `Testo email cliente: ${input.emailText}`,
    `Nome cliente: ${input.customerName ?? 'Non disponibile'}`,
    `Dettagli ordine: ${
      input.order
        ? JSON.stringify(
            {
              id: input.order.id,
              name: input.order.name,
              fulfillment_status: input.order.fulfillment_status,
              financial_status: input.order.financial_status,
              tracking_numbers: input.order.tracking_numbers,
              tracking_company: input.order.tracking_company
            },
            null,
            2
          )
        : 'Nessun ordine trovato'
    }`
  ].join('\n');

  const completion = await client.chat.completions.create({
    model: env.OPENAI_MODEL,
    temperature: 0.2,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt }
    ]
  });

  return completion.choices[0]?.message?.content?.trim() ?? 'ESCALATION';
}
