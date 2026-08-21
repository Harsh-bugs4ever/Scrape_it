import OpenAI from 'openai';
import { config } from '../config';
import { createLogger } from '@deallens/shared-utils';

const logger = createLogger('llm-provider');

const openai = new OpenAI({ apiKey: config.openai.apiKey });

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
    const response = await openai.chat.completions.create({
      model: config.openai.model,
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
    logger.error('LLM call failed', { error });
    throw error;
  }
}
