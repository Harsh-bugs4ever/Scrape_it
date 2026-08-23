import OpenAI from 'openai';
import { config } from '../config';
import { createLogger } from '@scrapeit/shared-utils';

const logger = createLogger('llm-provider');

/**
 * Groq serves an OpenAI-compatible chat completions API, so the OpenAI SDK
 * is reused as a transport with the base URL pointed at Groq.
 */
const groq = new OpenAI({
  apiKey: config.llm.apiKey,
  baseURL: config.llm.baseUrl,
});

export interface LLMResponse {
  content: string;
  usage?: { promptTokens: number; completionTokens: number };
}

/**
 * Abstracted LLM provider. Swap this to use a different LLM backend.
 */
export async function callLLM(
  systemPrompt: string,
  userMessage: string,
  jsonMode: boolean = false,
): Promise<LLMResponse> {
  try {
    const response = await groq.chat.completions.create({
      model: config.llm.model,
      temperature: 0,
      ...(jsonMode ? { response_format: { type: 'json_object' as const } } : {}),
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
    });

    const content = response.choices[0]?.message?.content || '';
    const usage = response.usage
      ? {
          promptTokens: response.usage.prompt_tokens,
          completionTokens: response.usage.completion_tokens,
        }
      : undefined;

    return { content, usage };
  } catch (error) {
    logger.error('LLM call failed', { error, provider: 'groq', model: config.llm.model });
    throw error;
  }
}
