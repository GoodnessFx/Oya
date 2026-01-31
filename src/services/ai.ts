import { env } from '../config/env';
import { claudeService } from './claude';
import axios from 'axios';

export const ai = {
  async generateResponse(messages: { role: 'user' | 'assistant'; content: string }[], systemPrompt?: string) {
    switch (env.AI_PROVIDER) {
      case 'claude':
        return claudeService.generateResponse(messages, systemPrompt);
      case 'ollama': {
        const prompt = `${systemPrompt ? systemPrompt + '\n\n' : ''}${messages.map(m => (m.role === 'user' ? 'User' : 'Assistant') + ': ' + m.content).join('\n')}\nAssistant:`;
        const model = process.env.OLLAMA_MODEL || 'llama3';
        const { data } = await axios.post('http://localhost:11434/api/generate', { model, prompt, stream: false });
        const content = data.response || '';
        return { content, inputTokens: content.length, outputTokens: content.length };
      }
      default:
        throw new Error(`AI provider ${env.AI_PROVIDER} not supported yet`);
    }
  },
  async generateVisionResponse(prompt: string, image: { mime_type: string; data: Buffer }, systemPrompt?: string) {
    switch (env.AI_PROVIDER) {
      case 'claude':
        return claudeService.generateVisionResponse(prompt, image, systemPrompt);
      case 'ollama':
        throw new Error('Vision not supported for Ollama in this build');
      default:
        throw new Error(`AI provider ${env.AI_PROVIDER} not supported yet`);
    }
  },
};
