import axios from 'axios';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { AppError } from '../utils/AppError';

class WhatsAppService {
  private baseUrl = `https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${env.WHATSAPP_PHONE_ID}`;
  private headers = {
    Authorization: `Bearer ${env.WHATSAPP_TOKEN}`,
    'Content-Type': 'application/json',
  };

  async sendText(to: string, body: string): Promise<string> {
    if (env.SIMULATION) {
      logger.info(`[SIMULATION] Sending WhatsApp to ${to}: ${body}`);
      return 'mock-msg-id';
    }
    try {
      const response = await axios.post(
        `${this.baseUrl}/messages`,
        {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to,
          type: 'text',
          text: { preview_url: false, body },
        },
        { headers: this.headers }
      );
      return response.data.messages[0].id;
    } catch (error: any) {
      logger.error('Error sending WhatsApp message', { error: error.response?.data || error.message });
      throw new AppError('Failed to send WhatsApp message', 500);
    }
  }

  async markAsRead(messageId: string): Promise<void> {
    if (env.SIMULATION) {
      logger.info(`[SIMULATION] Mark message ${messageId} as read`);
      return;
    }
    try {
      await axios.post(
        `${this.baseUrl}/messages`,
        {
          messaging_product: 'whatsapp',
          status: 'read',
          message_id: messageId,
        },
        { headers: this.headers }
      );
    } catch (error: any) {
      logger.warn('Failed to mark message as read', { error: error.response?.data || error.message });
      // Don't throw, just log
    }
  }
}

export const whatsappService = new WhatsAppService();
