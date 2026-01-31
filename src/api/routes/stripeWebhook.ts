import express, { Router, Request, Response } from 'express';
import { env } from '../../config/env';
import { logger } from '../../utils/logger';
import { stripeClient, subscriptionService } from '../../services/subscriptionService';
import Stripe from 'stripe';

const router = Router();

router.post('/', express.raw({ type: 'application/json' }), async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature'];

  let event: Stripe.Event;

  try {
    event = stripeClient.webhooks.constructEvent(
      req.body,
      sig as string,
      env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err: any) {
    logger.error(`Webhook signature verification failed: ${err.message}`);
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await subscriptionService.handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;
      case 'customer.subscription.updated':
        await subscriptionService.handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;
      case 'customer.subscription.deleted':
        await subscriptionService.handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;
      default:
        // logger.info(`Unhandled event type ${event.type}`);
    }
    res.json({ received: true });
  } catch (err) {
    logger.error('Error handling stripe webhook', err);
    res.status(500).send('Server Error');
  }
});

export const stripeWebhookRouter = router;
