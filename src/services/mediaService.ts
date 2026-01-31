import axios from 'axios';
import { env } from '../config/env';
import { logger } from '../utils/logger';
import { AppError } from '../utils/AppError';

class MediaService {
  private baseUrl = `https://graph.facebook.com/${env.WHATSAPP_API_VERSION}`;
  private headers = {
    Authorization: `Bearer ${env.WHATSAPP_TOKEN}`,
  };

  async fetchMedia(mediaId: string): Promise<{ buffer: Buffer; mime: string }> {
    try {
      const meta = await axios.get(`${this.baseUrl}/${mediaId}`, { headers: this.headers });
      const url = meta.data.url;
      const mime = meta.data.mime_type;
      const fileResp = await axios.get(url, { headers: this.headers, responseType: 'arraybuffer' });
      return { buffer: Buffer.from(fileResp.data), mime };
    } catch (error: any) {
      logger.error('Failed to fetch media', { error: error.response?.data || error.message });
      throw new AppError('Failed to fetch media', 500);
    }
  }
}

export const mediaService = new MediaService();
