import { db } from '../config/database';
import { Conversation, Message } from '../models/types';
import { logger } from '../utils/logger';

export class ConversationService {
  async getActiveConversation(userId: string): Promise<Conversation> {
    const result = await db.query(
      'SELECT * FROM conversations WHERE user_id = $1 AND is_active = true ORDER BY created_at DESC LIMIT 1',
      [userId]
    );

    if (result.rows.length > 0) {
      return result.rows[0];
    }

    const newConv = await db.query(
      'INSERT INTO conversations (user_id) VALUES ($1) RETURNING *',
      [userId]
    );
    return newConv.rows[0];
  }

  async addMessage(
    conversationId: string,
    userId: string,
    role: 'user' | 'assistant' | 'system',
    content: string,
    tokens: number = 0
  ): Promise<Message> {
    const result = await db.query(
      `INSERT INTO messages (conversation_id, user_id, role, content, tokens_used)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [conversationId, userId, role, content, tokens]
    );
    
    // Update conversation totals
    await db.query(
        'UPDATE conversations SET total_tokens = total_tokens + $1, updated_at = NOW() WHERE id = $2',
        [tokens, conversationId]
    );

    return result.rows[0];
  }

  async getContext(conversationId: string, limit: number = 20): Promise<Message[]> {
    const result = await db.query(
      `SELECT * FROM messages 
       WHERE conversation_id = $1 
       ORDER BY created_at DESC 
       LIMIT $2`,
      [conversationId, limit]
    );
    // Return in chronological order
    return result.rows.reverse();
  }
}

export const conversationService = new ConversationService();
