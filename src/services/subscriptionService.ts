import Stripe from 'stripe';
import { env } from '../config/env';
import { db } from '../config/database';
import { logger } from '../utils/logger';
import { TIERS } from '../config/constants';

const stripe = new Stripe(env.STRIPE_SECRET_KEY, {
  apiVersion: '2025-01-27.acacia' as any, // Latest api version or safe default
});

export class SubscriptionService {
  
  async handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
    const userId = session.client_reference_id || session.metadata?.user_id;
    if (!userId) {
      logger.error('No user_id found in checkout session', { sessionId: session.id });
      return;
    }

    const subscriptionId = session.subscription as string;
    const customerId = session.customer as string;

    // Retrieve subscription to get status and plan
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    
    // Determine tier based on product ID or price ID (simplified logic here)
    // In real app, map priceId to Tier
    // For now, let's assume metadata on price or product tells us the tier, or we default to 'pro'
    const tier = 'pro'; 

    await this.updateUserSubscription(userId, tier, subscriptionId, customerId, 'active');
  }

  async handleSubscriptionUpdated(subscription: Stripe.Subscription) {
    // Find user by stripe_subscription_id
    const user = await this.getUserBySubscriptionId(subscription.id);
    if (!user) return;

    const status = subscription.status;
    // Map status to our needs
    if (status === 'active' || status === 'trialing') {
        // ensure tier is correct
    } else if (status === 'past_due' || status === 'canceled' || status === 'unpaid') {
        // downgrade or suspend
        await this.updateUserSubscription(user.id, 'free', subscription.id, subscription.customer as string, status);
    }
  }

  async handleSubscriptionDeleted(subscription: Stripe.Subscription) {
    const user = await this.getUserBySubscriptionId(subscription.id);
    if (!user) return;
    
    await this.updateUserSubscription(user.id, 'free', null, null, 'canceled');
  }

  private async getUserBySubscriptionId(subscriptionId: string) {
    const res = await db.query(
        'SELECT user_id FROM subscriptions WHERE stripe_subscription_id = $1',
        [subscriptionId]
    );
    if (res.rows.length === 0) return null;
    return { id: res.rows[0].user_id };
  }

  private async updateUserSubscription(
    userId: string, 
    tier: string, 
    subscriptionId: string | null, 
    customerId: string | null,
    status: string
  ) {
    const client = await db.getClient();
    try {
      await client.query('BEGIN');

      // Update User Table
      const limit = tier === 'free' ? TIERS.free.messagesPerMonth : 
                   tier === 'pro' ? TIERS.pro.messagesPerMonth : -1;
      
      await client.query(
        'UPDATE users SET subscription_tier = $1, messages_limit = $2, updated_at = NOW() WHERE id = $3',
        [tier, limit, userId]
      );

      // Upsert Subscription Table
      await client.query(
        `INSERT INTO subscriptions (user_id, stripe_subscription_id, stripe_customer_id, tier, status, updated_at)
         VALUES ($1, $2, $3, $4, $5, NOW())
         ON CONFLICT (user_id) DO UPDATE 
         SET stripe_subscription_id = $2, stripe_customer_id = $3, tier = $4, status = $5, updated_at = NOW()`,
        [userId, subscriptionId, customerId, tier, status]
      );

      await client.query('COMMIT');
      logger.info(`Updated subscription for user ${userId} to ${tier} (${status})`);
    } catch (e) {
      await client.query('ROLLBACK');
      logger.error('Failed to update user subscription', e);
      throw e;
    } finally {
      client.release();
    }
  }
}

export const subscriptionService = new SubscriptionService();
export const stripeClient = stripe;
