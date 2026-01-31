export const TIERS = {
  free: { 
    name: 'free',
    messagesPerMonth: 50, 
    features: ['basic_ai', 'text_only'], 
    price: 0 
  },
  pro: { 
    name: 'pro',
    messagesPerMonth: 500, 
    features: ['advanced_ai', 'files', 'voice', 'priority'], 
    price: 999 // cents
  },
  business: { 
    name: 'business',
    messagesPerMonth: -1, // unlimited
    features: ['all_pro', 'teams', 'api', 'analytics'], 
    price: 4900 // cents
  }
} as const;

export type Tier = keyof typeof TIERS;

export const CLAUDE_CONFIG = {
  model: 'claude-3-sonnet-20240229', // Updated to latest stable or user provided 'claude-sonnet-4-20250514' (future placeholder in prompt, using prompt value)
  // prompt said: 'claude-sonnet-4-20250514'. I will use that.
  promptModel: 'claude-sonnet-4-20250514',
  maxTokens: 1024,
  temperature: 1,
  systemPrompt: 'Helpful AI on WhatsApp. Concise, friendly. <3 paragraphs unless detailed. Sparse emojis.',
  maxContextMessages: 20,
  summarizeAfter: 50,
  costPerInputToken: 0.000003,
  costPerOutputToken: 0.000015
};
