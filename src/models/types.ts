export interface User {
  id: string;
  phone_number: string;
  whatsapp_name: string | null;
  subscription_tier: 'free' | 'pro' | 'business';
  messages_used: number;
  messages_limit: number;
  is_active: boolean;
  metadata: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

export interface Conversation {
  id: string;
  user_id: string;
  messages: any[]; // We'll store message IDs or lightweight objects if needed, but we have a separate messages table now
  context_summary: string | null;
  total_tokens: number;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export interface Message {
  id: string;
  conversation_id: string;
  user_id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  tokens_used: number;
  metadata: Record<string, any>;
  created_at: Date;
}
