import { db } from '../config/database';
import { User } from '../models/types';
import { TIERS } from '../config/constants';
import { AppError } from '../utils/AppError';
import { logger } from '../utils/logger';

export class UserService {
  async getOrCreateUser(phoneNumber: string, whatsappName: string): Promise<User> {
    const result = await db.query(
      'SELECT * FROM users WHERE phone_number = $1',
      [phoneNumber]
    );

    if (result.rows.length > 0) {
      // Update name if changed
      if (result.rows[0].whatsapp_name !== whatsappName) {
         await db.query(
          'UPDATE users SET whatsapp_name = $1, updated_at = NOW() WHERE id = $2',
          [whatsappName, result.rows[0].id]
        );
      }
      return result.rows[0];
    }

    const newUser = await db.query(
      `INSERT INTO users (phone_number, whatsapp_name, subscription_tier, messages_limit)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [phoneNumber, whatsappName, 'free', TIERS.free.messagesPerMonth]
    );

    logger.info(`Created new user: ${newUser.rows[0].id}`);
    return newUser.rows[0];
  }

  async getUser(id: string): Promise<User | null> {
    const result = await db.query('SELECT * FROM users WHERE id = $1', [id]);
    return result.rows[0] || null;
  }

  async incrementUsage(userId: string): Promise<void> {
    await db.query(
      'UPDATE users SET messages_used = messages_used + 1, updated_at = NOW() WHERE id = $1',
      [userId]
    );
  }

  async checkLimit(user: User): Promise<boolean> {
    if (user.subscription_tier === 'business') return true; // Unlimited
    return user.messages_used < user.messages_limit;
  }
  
  async resetUsage(userId: string): Promise<void> {
      await db.query(
          'UPDATE users SET messages_used = 0, updated_at = NOW() WHERE id = $1',
          [userId]
      );
  }
}

export const userService = new UserService();
