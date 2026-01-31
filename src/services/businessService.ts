import { db } from '../config/database';

export class BusinessService {
  async getByPhoneNumberId(phoneNumberId: string): Promise<any | null> {
    const res = await db.query('SELECT * FROM businesses WHERE phone_number_id = $1', [phoneNumberId]);
    return res.rows[0] || null;
  }
}

export const businessService = new BusinessService();
