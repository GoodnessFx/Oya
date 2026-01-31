import { db } from '../config/database';

export const leadService = {
  async create(input: { business_id?: string; name: string; phone: string; intent?: string; notes?: string; source?: string }) {
    const res = await db.query(
      'INSERT INTO leads (business_id, name, phone, intent, notes, source) VALUES ($1,$2,$3,$4,$5,COALESCE($6,\'whatsapp\')) RETURNING id',
      [input.business_id || null, input.name, input.phone, input.intent || null, input.notes || null, input.source]
    );
    return res.rows[0].id as string;
  }
};
