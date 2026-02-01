import Anthropic from '@anthropic-ai/sdk';
import { env } from '../config/env';
import { CLAUDE_CONFIG } from '../config/constants';
import { logger } from '../utils/logger';
import { AppError } from '../utils/AppError';
import { metrics } from '../utils/metrics';

export class ClaudeService {
  private client: Anthropic;

  constructor() {
    this.client = new Anthropic({
      apiKey: env.ANTHROPIC_API_KEY,
    });
  }

  async generateResponse(
    messages: { role: 'user' | 'assistant'; content: string }[],
    systemPrompt: string = CLAUDE_CONFIG.systemPrompt
  ): Promise<{ content: string; inputTokens: number; outputTokens: number }> {
    if (env.SIMULATION) {
      logger.info('[SIMULATION] Generating mock Claude response');
      return {
        content: "This is a simulated AI response from Oya. I received your message: " + (messages[messages.length - 1]?.content || 'unknown'),
        inputTokens: 10,
        outputTokens: 20
      };
    }

    const startTime = Date.now();
    try {
      const response = await this.client.messages.create({
        model: CLAUDE_CONFIG.promptModel,
        max_tokens: CLAUDE_CONFIG.maxTokens,
        temperature: CLAUDE_CONFIG.temperature,
        system: systemPrompt,
        messages: messages,
      });

      const content = response.content[0].type === 'text' ? response.content[0].text : '';
      const inputTokens = response.usage.input_tokens;
      const outputTokens = response.usage.output_tokens;

      // Metrics
      metrics.claudeApiLatency.observe(Date.now() - startTime);
      metrics.claudeTokensUsed.inc({ type: 'input' }, inputTokens);
      metrics.claudeTokensUsed.inc({ type: 'output' }, outputTokens);

      return {
        content,
        inputTokens,
        outputTokens,
      };
    } catch (error: any) {
      logger.error('Claude API Error', { error: error.message });
      throw new AppError('Failed to generate AI response', 502);
    }
  }

  async generateVisionResponse(
    prompt: string,
    image: { mime_type: string; data: Buffer },
    systemPrompt: string = CLAUDE_CONFIG.systemPrompt
  ): Promise<{ content: string; inputTokens: number; outputTokens: number }> {
    const startTime = Date.now();
    try {
      const response = await this.client.messages.create({
        model: CLAUDE_CONFIG.promptModel,
        max_tokens: CLAUDE_CONFIG.maxTokens,
        temperature: CLAUDE_CONFIG.temperature,
        system: systemPrompt,
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image', source: { type: 'base64', media_type: image.mime_type as any, data: image.data.toString('base64') } },
            ],
          },
        ],
      });
      const content = response.content[0].type === 'text' ? response.content[0].text : '';
      const inputTokens = response.usage.input_tokens;
      const outputTokens = response.usage.output_tokens;
      metrics.claudeApiLatency.observe(Date.now() - startTime);
      metrics.claudeTokensUsed.inc({ type: 'input' }, inputTokens);
      metrics.claudeTokensUsed.inc({ type: 'output' }, outputTokens);
      return { content, inputTokens, outputTokens };
    } catch (error: any) {
      logger.error('Claude Vision API Error', { error: error.message });
      throw new AppError('Failed to analyze image', 502);
    }
  }
}

export const claudeService = new ClaudeService();
